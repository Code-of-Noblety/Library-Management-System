import { Request, Response } from "express";
import * as bookService from "../services/book.service.js";

const serverError = (res: Response, err: any) => {
    console.error(err);
    res.status(500).json({ message: "Something went wrong. Please try again." });
};

//used by both GET /api/catalog (public) and GET /api/books (admin)
export const getBooks = async (req: Request, res: Response) => {
    try {
        const search = String(req.query.search || "").trim();
        const genreId = Number(req.query.genreId) || 0;
        const availableOnly = req.query.availableOnly === "true";
        const sort = String(req.query.sort || "title");

        const books = await bookService.getBooks(search, genreId, availableOnly, sort);

        res.status(200).json(books);

    } catch (err: any) {
        serverError(res, err);
    }
};

export const getBookById = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!id) {
            return res.status(400).json({ message: "Invalid book ID." });
        }

        res.status(200).json(await bookService.getBookById(id));

    } catch (err: any) {
        if (err.message === "NOT_FOUND") {
            return res.status(404).json({ message: "Book not found." });
        }

        serverError(res, err);
    }
};

export const createBook = async (req: Request, res: Response) => {
    try {
        const b = req.body ?? {};

        const title = String(b.title || "").trim();
        const isbn = String(b.isbn || "").trim();
        const publicationYear = Number(b.publicationYear);
        const publisherId = Number(b.publisherId);
        const genreId = Number(b.genreId);
        const copyCount = Number(b.copyCount ?? 1);

        const authors = Array.isArray(b.authors)
            ? b.authors.map((a: any) => ({
                firstName: String(a?.firstName || "").trim(),
                middleName: String(a?.middleName || "").trim() || null,
                lastName: String(a?.lastName || "").trim(),
            }))
            : [];

        if (!title || !isbn) {
            return res.status(400).json({ message: "Title and ISBN are required." });
        }

        if (!(publicationYear >= 1000 && publicationYear <= 2100)) {
            return res.status(400).json({ message: "Enter a valid publication year." });
        }

        if (!publisherId || !genreId) {
            return res.status(400).json({ message: "Select a publisher and a genre." });
        }

        if (authors.length === 0 || authors.some((a: any) => !a.firstName || !a.lastName)) {
            return res.status(400).json({ message: "Each author needs a first and last name." });
        }

        if (!Number.isInteger(copyCount) || copyCount < 1 || copyCount > 50) {
            return res.status(400).json({ message: "Copies must be between 1 and 50." });
        }

        const book = await bookService.createBook({
            title,
            isbn,
            publicationYear,
            edition: String(b.edition || "").trim() || null,
            coverImageUrl: String(b.coverImageUrl || "").trim() || null,
            publisherId,
            genreId,
            authors,
            copyCount,
        });

        res.status(201).json(book);

    } catch (err: any) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "A book with this ISBN already exists." });
        }

        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({ message: "Invalid publisher or genre." });
        }

        serverError(res, err);
    }
};

export const getBookCopies = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!id) {
            return res.status(400).json({ message: "Invalid book ID." });
        }

        res.status(200).json(await bookService.getCopies(id));

    } catch (err: any) {
        if (err.message === "NOT_FOUND") {
            return res.status(404).json({ message: "Book not found." });
        }

        serverError(res, err);
    }
};

export const addBookCopy = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!id) {
            return res.status(400).json({ message: "Invalid book ID." });
        }

        res.status(201).json(await bookService.addCopy(id));

    } catch (err: any) {
        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(404).json({ message: "Book not found." });
        }

        serverError(res, err);
    }
};