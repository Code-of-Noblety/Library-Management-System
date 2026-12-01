import { Request, Response } from "express";
import * as authService from "../services/auth.service.js";

export const login = async (req: Request, res: Response) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: "Username and password are required",
                success: false,
            });
        }

        const credentials_result = await authService.librarianLogin(username, password);

        res.status(200).json({
            message: "Login successful!",
            success: true,
            data: credentials_result
        });


    } catch (err : any) {
        if (err.message === "INVALID CREDENTIALS") {
            return res.status(400).json({
                message: "Invalid username or password"
            });
        }
        
        res.status(500).json({ message: err.message, success: false });
    };
}