// import { Request, Response } from "express";
// import * as visitorService from "../services/visitor.service.js";

// const TIME_FORMAT = /^\d{2}:\d{2}(:\d{2})?$/;
// const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

// const serverError = (res: Response, err: any) => {
//     console.error(err);
//     res.status(500).json({ message: "Something went wrong. Please try again." });
// };

// export const getVisits = async (req: Request, res: Response) => {
//     try {
//         const date = String(req.query.date || "");
//         const status = String(req.query.status || "");

//         if (date && !DATE_FORMAT.test(date)) {
//             return res.status(400).json({ message: "Date must be YYYY-MM-DD." });
//         }

//         if (status && status !== "Inside" && status !== "Left") {
//             return res.status(400).json({ message: "Status must be Inside or Left." });
//         }

//         const visits = await visitorService.getVisits({
//             date,
//             programId: Number(req.query.programId) || 0,
//             status,
//             search: String(req.query.search || "").trim(),
//             sort: String(req.query.sort || "timein"),
//         });

//         res.status(200).json(visits);

//     } catch (err: any) {
//         serverError(res, err);
//     }
// };

// export const checkInStudent = async (req: Request, res: Response) => {
//     try {
//         const studentId = String(req.body?.studentId || "").trim();
//         const timeOut = String(req.body?.timeOut || "");

//         if (!studentId || !TIME_FORMAT.test(timeOut)) {
//             return res.status(400).json({ message: "Student ID and leave time are required." });
//         }

//         res.status(201).json(await visitorService.checkIn(studentId, timeOut));

//     } catch (err: any) {
//         if (err.message === "STUDENT_NOT_FOUND") {
//             return res.status(404).json({ message: "Student not found." });
//         }

//         if (err.message === "INVALID_TIME") {
//             return res.status(400).json({ message: "Leave time must be later than the current time." });
//         }

//         if (err.message === "ALREADY_INSIDE") {
//             return res.status(409).json({ message: "This student is already checked in." });
//         }

//         serverError(res, err);
//     }
// };

// export const registerAndCheckIn = async (req: Request, res: Response) => {
//     try {
//         const b = req.body ?? {};

//         const studentNumber = String(b.studentId || "").trim();
//         const firstName = String(b.firstName || "").trim();
//         const lastName = String(b.lastName || "").trim();
//         const yearSection = String(b.yearSection || "").trim();
//         const programId = Number(b.programId);
//         const timeOut = String(b.timeOut || "");

//         if (!studentNumber || studentNumber.length > 30) {
//             return res.status(400).json({ message: "Enter a valid student ID." });
//         }

//         if (!firstName || !lastName) {
//             return res.status(400).json({ message: "First and last name are required." });
//         }

//         if (!programId) {
//             return res.status(400).json({ message: "Select a program." });
//         }

//         if (!yearSection || yearSection.length > 10) {
//             return res.status(400).json({ message: "Enter the year and section." });
//         }

//         if (!TIME_FORMAT.test(timeOut)) {
//             return res.status(400).json({ message: "Leave time is required." });
//         }

//         const visit = await visitorService.registerAndCheckIn(
//             {
//                 studentNumber,
//                 firstName,
//                 middleName: String(b.middleName || "").trim() || null,
//                 lastName,
//                 programId,
//                 yearSection,
//             },
//             timeOut
//         );

//         res.status(201).json(visit);

//     } catch (err: any) {
//         if (err.message === "INVALID_TIME") {
//             return res.status(400).json({ message: "Leave time must be later than the current time." });
//         }

//         if (err.code === "ER_DUP_ENTRY") {
//             return res.status(409).json({ message: "This student ID is already registered." });
//         }

//         if (err.code === "ER_NO_REFERENCED_ROW_2") {
//             return res.status(400).json({ message: "Invalid program." });
//         }

//         serverError(res, err);
//     }
// };

// export const checkOutVisit = async (req: Request, res: Response) => {
//     try {
//         const id = Number(req.params.id);

//         if (!id) {
//             return res.status(400).json({ message: "Invalid visit ID." });
//         }

//         res.status(200).json(await visitorService.checkOut(id));

//     } catch (err: any) {
//         if (err.message === "NOT_FOUND") {
//             return res.status(404).json({ message: "Visit not found." });
//         }

//         if (err.message === "ALREADY_LEFT") {
//             return res.status(409).json({ message: "This student has already left." });
//         }

//         serverError(res, err);
//     }
// };



import { Request, Response } from "express";
import * as visitorService from "../services/visitor.service.js";

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

const serverError = (res: Response, err: any) => {
    console.error(err);
    res.status(500).json({ message: "Something went wrong. Please try again." });
};

export const getVisits = async (req: Request, res: Response) => {
    try {
        const date = String(req.query.date || "");

        if (date && !DATE_FORMAT.test(date)) {
            return res.status(400).json({ message: "Date must be YYYY-MM-DD." });
        }

        const visits = await visitorService.getVisits({
            date,
            programId: Number(req.query.programId) || 0,
            search: String(req.query.search || "").trim(),
            sort: String(req.query.sort || "timein"),
        });

        res.status(200).json(visits);

    } catch (err: any) {
        serverError(res, err);
    }
};

export const checkInStudent = async (req: Request, res: Response) => {
    try {
        const studentId = String(req.body?.studentId || "").trim();

        if (!studentId) {
            return res.status(400).json({ message: "Student ID is required." });
        }

        res.status(201).json(await visitorService.checkIn(studentId));

    } catch (err: any) {
        if (err.message === "STUDENT_NOT_FOUND") {
            return res.status(404).json({ message: "Student not found." });
        }

        if (err.message === "ALREADY_INSIDE") {
            return res.status(409).json({ message: "This student already checked in today." });
        }

        serverError(res, err);
    }
};

export const registerAndCheckIn = async (req: Request, res: Response) => {
    try {
        const b = req.body ?? {};

        const studentNumber = String(b.studentId || "").trim();
        const firstName = String(b.firstName || "").trim();
        const lastName = String(b.lastName || "").trim();
        const yearSection = String(b.yearSection || "").trim();
        const programId = Number(b.programId);

        if (!studentNumber || studentNumber.length > 30) {
            return res.status(400).json({ message: "Enter a valid student ID." });
        }

        if (!firstName || !lastName) {
            return res.status(400).json({ message: "First and last name are required." });
        }

        if (!programId) {
            return res.status(400).json({ message: "Select a program." });
        }

        if (!yearSection || yearSection.length > 10) {
            return res.status(400).json({ message: "Enter the year and section." });
        }

        const visit = await visitorService.registerAndCheckIn({
            studentNumber,
            firstName,
            middleName: String(b.middleName || "").trim() || null,
            lastName,
            programId,
            yearSection,
        });

        res.status(201).json(visit);

    } catch (err: any) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "This student ID is already registered." });
        }

        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({ message: "Invalid program." });
        }

        serverError(res, err);
    }
};