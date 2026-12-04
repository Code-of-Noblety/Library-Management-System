import { Request, Response } from "express";
import * as bookService from "../services/book.service.js";

export const getBooks = async (req: Request, res: Response) => {
    try {
        const search = String(req.query.search || "").trim();
        const genreID = Number(req.query.genreID) || 0;
        const availableOnly = req.query.availableOnly === "true";
        const sort = String(req.query.sort || "title_asc");

        const books = await bookService.getBooks(search, genreID, availableOnly, sort);

        res.status(200).json({
            message: "Books fetched successfully!",
            success: true,
            data: books
        });

    } catch (err: any) {
        res.status(500).json({ message: err.message, success: false });
    }
};

export const getBookById = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!id) {
            return res.status(400).json({ message: "Invalid ID", success: false });
        }

        const book = await bookService.getBookById(id);

        res.status(200).json({
            message: "Book fetched successfully!",
            success: true,
            data: book
        });

    } catch (err: any) {
        if (err.message === "NOT_FOUND") {
            return res.status(404).json({ message: "Book not found", success: false });
        }

        res.status(500).json({ message: err.message, success: false });
    }
};

export const createBook = async (req: Request, res: Response) => {
    try {
        const {
            title, authors, publisherID, genreID, edition,
            publicationYear, isbn, numberOfCopies, coverImageUrl
        } = req.body ?? {};

        const copies = Number(numberOfCopies ?? 1);

        if (!title?.trim() || !authors?.trim() || !isbn?.trim() ||
            !Number(publisherID) || !Number(genreID) || !Number(publicationYear)) {
            return res.status(400).json({
                message: "Please fill in all required fields",
                success: false
            });
        }

        if (!Number.isInteger(copies) || copies < 1 || copies > 50) {
            return res.status(400).json({
                message: "Number of copies must be between 1 and 50",
                success: false
            });
        }

        const result = await bookService.createBook({
            title: title.trim(),
            authors,
            publisherID: Number(publisherID),
            genreID: Number(genreID),
            edition: edition?.trim() || null,
            publicationYear: Number(publicationYear),
            isbn: isbn.trim(),
            numberOfCopies: copies,
            coverImageUrl: coverImageUrl?.trim() || null
        });

        res.status(201).json({
            message: "Book added successfully!",
            success: true,
            data: result
        });

    } catch (err: any) {
        if (err.message === "INVALID_AUTHORS") {
            return res.status(400).json({
                message: "Each author needs a first and last name, separated by commas",
                success: false
            });
        }

        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "A book with this ISBN already exists",
                success: false
            });
        }

        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                message: "Invalid publisher or genre",
                success: false
            });
        }

        res.status(500).json({ message: err.message, success: false });
    }
};

export const getBookCopies = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!id) {
            return res.status(400).json({ message: "Invalid ID", success: false });
        }

        const copies = await bookService.getCopies(id);

        res.status(200).json({
            message: "Copies fetched successfully!",
            success: true,
            data: copies
        });

    } catch (err: any) {
        res.status(500).json({ message: err.message, success: false });
    }
};

export const addBookCopy = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!id) {
            return res.status(400).json({ message: "Invalid ID", success: false });
        }

        const copy = await bookService.addCopy(id);

        res.status(201).json({
            message: "Copy added!",
            success: true,
            data: copy
        });

    } catch (err: any) {
        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(404).json({ message: "Book not found", success: false });
        }

        res.status(500).json({ message: err.message, success: false });
    }
};