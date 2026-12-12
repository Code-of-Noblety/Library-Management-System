import { Request, Response } from "express";
import * as reportService from "../services/report.service.js";

export const getDashboard = async (req: Request, res: Response) => {
    try {
        res.status(200).json(await reportService.getDashboard());

    } catch (err: any) {
        console.error(err);
        res.status(500).json({ message: "Something went wrong. Please try again." });
    }
};