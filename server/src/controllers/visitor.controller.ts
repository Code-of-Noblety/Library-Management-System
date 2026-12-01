import { Request, Response } from "express";
import * as visitorService from "../services/visitor.service.js";

const TIME_FORMAT = /^\d{2}:\d{2}(:\d{2})?$/;

export const checkInStudent = async (req: Request, res: Response) => {
    try {
        const { studentNumber, expectedTimeout } = req.body;

        if (!studentNumber || !TIME_FORMAT.test(expectedTimeout)) {
            return res.status(400).json({
                message: "Student ID and leave time are required",
                success: false
            });
        }

        const visit = await visitorService.checkIn(studentNumber, expectedTimeout);

        res.status(201).json({
            message: "Checked in!",
            success: true,
            data: visit
        });

    } catch (err: any) {
        if (err.message === "NOT_FOUND") {
            return res.status(404).json({
                message: "Student not registered. Use 'First time here'.",
                success: false
            });
        }

        if (err.message === "ALREADY_INSIDE") {
            return res.status(409).json({
                message: "You are already checked in",
                success: false
            });
        }

        res.status(500).json({ message: err.message, success: false });
    }
};

export const registerStudent = async (req: Request, res: Response) => {
    try {
        const {
            studentNumber, firstName, middleName, lastName,
            programID, yearAndSection, expectedTimeout
        } = req.body;

        if (!studentNumber || !firstName || !lastName || !programID ||
            !yearAndSection || !TIME_FORMAT.test(expectedTimeout)) {
            return res.status(400).json({
                message: "Please fill in all required fields",
                success: false
            });
        }

        const visit = await visitorService.registerAndCheckIn(
            { studentNumber, firstName, middleName, lastName, programID: Number(programID), yearAndSection },
            expectedTimeout
        );

        res.status(201).json({
            message: "Registered and checked in!",
            success: true,
            data: visit
        });

    } catch (err: any) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "This Student ID is already registered. Use 'I'm registered'.",
                success: false
            });
        }

        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                message: "Invalid program",
                success: false
            });
        }

        res.status(500).json({ message: err.message, success: false });
    }
};

export const checkOutVisit = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!id) {
            return res.status(400).json({ message: "Invalid ID", success: false });
        }

        await visitorService.checkOut(id);

        res.status(200).json({ message: "Checked out!", success: true });

    } catch (err: any) {
        if (err.message === "NOT_FOUND") {
            return res.status(404).json({
                message: "Visit not found or already checked out",
                success: false
            });
        }

        res.status(500).json({ message: err.message, success: false });
    }
};