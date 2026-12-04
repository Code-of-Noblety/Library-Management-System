import { Request, Response } from "express";
import * as lookupService from "../services/lookup.service.js";

export const getPrograms = async (req: Request, res: Response) => {
    try {
        const programs = await lookupService.getPrograms();

        res.status(200).json({
            message: "Programs fetched successfully!",
            success: true,
            data: programs
        });

    } catch (err: any) {
        res.status(500).json({
            message: err.message,
            success: false
        });
    }
};

export const getProgramById = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!id) {
            return res.status(400).json({
                message: "Invalid ID",
                success: false
            });
        }

        const program = await lookupService.getProgramById(id);

        res.status(200).json({
            message: "Program fetched successfully!",
            success: true,
            data: program
        });

    } catch (err: any) {
        if (err.message === "NOT_FOUND") {
            return res.status(404).json({
                message: "Program not found",
                success: false
            });
        }

        res.status(500).json({
            message: err.message,
            success: false
        });
    }
};

export const getGenres = async (req: Request, res: Response) => {
    try {
        const genres = await lookupService.getGenres();

        res.status(200).json({
            message: "Genres fetched successfully!",
            success: true,
            data: genres
        });

    } catch (err: any) {
        res.status(500).json({ message: err.message, success: false });
    }
};

export const getPublishers = async (req: Request, res: Response) => {
    try {
        const publishers = await lookupService.getPublishers();

        res.status(200).json({
            message: "Publishers fetched successfully!",
            success: true,
            data: publishers
        });

    } catch (err: any) {
        res.status(500).json({ message: err.message, success: false });
    }
};