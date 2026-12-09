import { Request, Response } from "express";
import * as authService from "../services/auth.service.js";

export const login = async (req: Request, res: Response) => {
    try {
        const { username, password, librarianId } = req.body ?? {};
        const id = Number(librarianId);

        if (!username || !password || !Number.isInteger(id)) {
            return res.status(400).json({
                message: "Enter your username, password and a numeric librarian ID."
            });
        }

        const result = await authService.login(String(username), String(password), id);

        res.status(200).json(result);

    } catch (err: any) {
        if (err.message === "INVALID_CREDENTIALS") {
            return res.status(401).json({
                message: "Invalid username, password or librarian ID."
            });
        }

        console.error(err);
        res.status(500).json({ message: "Something went wrong. Please try again." });
    }
};