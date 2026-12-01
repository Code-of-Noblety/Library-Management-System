import { Request,Response, NextFunction } from "express";
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;

    console.log("Authorization:", header ? "Present" : "Missing");
    console.log("Header value starts with Bearer:", header?.startsWith("Bearer "));

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(400).json({
        message: "Not logged in",
        success: false
        });
    }

    try {
        
        const payload = jwt.verify(header.slice(7), env.jwtSecret) as {
            librarianID: number;
            username: string;
        }

        req.librarian = payload;
        next();

    } catch {
        return res.status(400).json({
            message: "Session expired. Please sign in again.",
            success: false
        });
    }
}