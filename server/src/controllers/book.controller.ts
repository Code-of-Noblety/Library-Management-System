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