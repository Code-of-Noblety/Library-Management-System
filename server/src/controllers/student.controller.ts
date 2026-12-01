import { Request, Response } from "express";
import * as studentService from "../services/student.service.js";

export const searchStudent = async (req: Request, res: Response) => {
    try {
        const q = String(req.query.q || "").trim();

        if (q.length < 2) {
            return res.status(200).json({ message: "OK", success: true, data: [] });
        }

        const students = await studentService.searchStudents(q);

        res.status(200).json({
            message: "Students fetched successfully!",
            success: true,
            data: students
        });

    } catch (err: any) {
        res.status(500).json({ message: err.message, success: false });
    }
};