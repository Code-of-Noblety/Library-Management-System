import { Request, Response } from "express";
import * as studentService from "../services/student.service.js";

export const searchStudents = async (req: Request, res: Response) => {
    try {
        const search = String(req.query.search || "").trim();

        res.status(200).json(await studentService.searchStudents(search));

    } catch (err: any) {
        console.error(err);
        res.status(500).json({ message: "Something went wrong. Please try again." });
    }
};