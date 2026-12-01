import type { ErrorRequestHandler, RequestHandler } from "express";
import { ApiError } from "../utils/api-error.js";

export const notFound: RequestHandler = (req, res) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({ message: err.message });
    }

    //MySQL errors
    if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ message: "Record already exists" });
    }
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(409).json({ message: "Cannot delete: record is in use" });
    }

    console.error(err);
    res.status(500).json({ message: "Internal server error" });
};