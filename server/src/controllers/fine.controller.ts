import { Request, Response } from "express";
import * as fineService from "../services/fine.service.js";

const REASONS = ["Overdue", "Lost", "Damaged"];

const serverError = (res: Response, err: any) => {
    console.error(err);
    res.status(500).json({ message: "Something went wrong. Please try again." });
};

export const getFines = async (req: Request, res: Response) => {
    try {
        const status = String(req.query.status || "");

        if (status && status !== "Unpaid" && status !== "Paid") {
            return res.status(400).json({ message: "Status must be Unpaid or Paid." });
        }

        res.status(200).json(await fineService.getFines(status));

    } catch (err: any) {
        serverError(res, err);
    }
};

export const getFinePrefill = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.transactionId);

        if (!id) {
            return res.status(400).json({ message: "Invalid transaction ID." });
        }

        res.status(200).json(await fineService.getPrefill(id));

    } catch (err: any) {
        if (err.message === "NOT_FOUND") {
            return res.status(404).json({ message: "Transaction not found." });
        }

        serverError(res, err);
    }
};

export const createFine = async (req: Request, res: Response) => {
    try {
        const transactionId = Number(req.body?.transactionId);
        const reason = String(req.body?.reason || "");
        const amount = Math.round(Number(req.body?.amount) * 100) / 100;

        if (!Number.isInteger(transactionId) || transactionId < 1) {
            return res.status(400).json({ message: "Transaction is required." });
        }

        if (!REASONS.includes(reason)) {
            return res.status(400).json({ message: "Reason must be Overdue, Lost or Damaged." });
        }

        if (!(amount > 0) || amount > 100000) {
            return res.status(400).json({ message: "Amount must be greater than zero." });
        }

        res.status(201).json(await fineService.createFine(transactionId, reason, amount));

    } catch (err: any) {
        if (err.message === "NOT_FOUND") {
            return res.status(404).json({ message: "Transaction not found." });
        }

        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "This transaction already has a fine." });
        }

        serverError(res, err);
    }
};

export const payFine = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!id) {
            return res.status(400).json({ message: "Invalid fine ID." });
        }

        res.status(200).json(await fineService.payFine(id));

    } catch (err: any) {
        if (err.message === "NOT_FOUND") {
            return res.status(404).json({ message: "Fine not found." });
        }

        if (err.message === "ALREADY_PAID") {
            return res.status(409).json({ message: "This fine is already paid." });
        }

        serverError(res, err);
    }
};