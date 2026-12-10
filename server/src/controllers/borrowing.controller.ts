import { Request, Response } from "express";
import * as borrowingService from "../services/borrowing.service.js";

const STATUSES = ["", "Borrowed", "Overdue", "Returned", "Lost"];

const serverError = (res: Response, err: any) => {
    console.error(err);
    res.status(500).json({ message: "Something went wrong. Please try again." });
};

export const getBorrowings = async (req: Request, res: Response) => {
    try {
        const status = String(req.query.status || "");

        if (!STATUSES.includes(status)) {
            return res.status(400).json({ message: "Invalid status filter." });
        }

        const rows = await borrowingService.getBorrowings(
            status,
            String(req.query.search || "").trim(),
            String(req.query.sort || "newest")
        );

        res.status(200).json(rows);

    } catch (err: any) {
        serverError(res, err);
    }
};

export const borrowBook = async (req: Request, res: Response) => {
    try {
        const studentId = String(req.body?.studentId || "").trim();
        const copyId = Number(req.body?.copyId);

        if (!studentId || !Number.isInteger(copyId) || copyId < 1) {
            return res.status(400).json({ message: "Student and book copy are required." });
        }

        res.status(201).json(await borrowingService.borrowBook(studentId, copyId));

    } catch (err: any) {
        if (err.message === "STUDENT_NOT_FOUND") {
            return res.status(404).json({ message: "Student not found." });
        }

        if (err.message === "COPY_NOT_FOUND") {
            return res.status(404).json({ message: "Book copy not found." });
        }

        if (err.message === "COPY_UNAVAILABLE") {
            return res.status(409).json({ message: "This copy is not available." });
        }

        serverError(res, err);
    }
};

export const returnBook = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!id) {
            return res.status(400).json({ message: "Invalid transaction ID." });
        }

        res.status(200).json(await borrowingService.returnBook(id));

    } catch (err: any) {
        if (err.message === "NOT_FOUND") {
            return res.status(404).json({ message: "Transaction not found." });
        }

        if (err.message === "NOT_BORROWED") {
            return res.status(409).json({ message: "This book is not currently borrowed." });
        }

        serverError(res, err);
    }
};