import { pool } from "../config/database.js";
import { getSQL } from "../db/sql-loader.js";

export const checkIn = async (studentNumber: string, expectedTimeout: string) => {
    const [students]: any = await pool.execute(
        getSQL("students/get-student-by-number.sql"),
        [studentNumber]
    );

    if (students.length === 0) {
        throw new Error("NOT_FOUND");
    }

    const studentID = students[0].studentID;

    const [open]: any = await pool.execute(
        getSQL("visitors/get-open-visit.sql"),
        [studentID]
    );

    if (open.length > 0) {
        throw new Error("ALREADY_INSIDE");
    }

    const [result]: any = await pool.execute(
        getSQL("visitors/create-visitor.sql"),
        [studentID, expectedTimeout]
    );

    return { visitID: result.insertId, studentID };
};

export const registerAndCheckIn = async (
    student: {
        studentNumber: string;
        firstName: string;
        middleName?: string;
        lastName: string;
        programID: number;
        yearAndSection: string;
    },
    expectedTimeout: string
) => {
    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [studentResult]: any = await conn.execute(
            getSQL("students/create-student.sql"),
            [
                student.studentNumber,
                student.firstName,
                student.middleName || null,
                student.lastName,
                student.programID,
                student.yearAndSection
            ]
        );

        const [visitResult]: any = await conn.execute(
            getSQL("visitors/create-visitor.sql"),
            [studentResult.insertId, expectedTimeout]
        );

        await conn.commit();

        return { visitID: visitResult.insertId, studentID: studentResult.insertId };

    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
};

export const checkOut = async (visitID: number) => {
    const [result]: any = await pool.execute(
        getSQL("visitors/update-visit-timeout.sql"),
        [visitID]
    );

    if (result.affectedRows === 0) {
        throw new Error("NOT_FOUND");
    }
};