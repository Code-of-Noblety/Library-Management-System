import { pool } from "../config/database.js";
import { getSQL } from "../db/sql-loader.js";

const SORT_OPTIONS: Record<string, string> = {
    newest: "x.transactionId DESC",
    due: "x.dueDate ASC, x.transactionId ASC",
    student: "x.studentName ASC, x.transactionId ASC",
};

// MySQL gives hasFine as 1/0; the frontend wants true/false
const toBorrow = (row: any) => ({ ...row, hasFine: !!row.hasFine });

export const getBorrowingById = async (id: number) => {
    const [rows]: any = await pool.execute(getSQL("borrowing/get-borrowing-by-id.sql"), [id]);

    if (rows.length === 0) {
        throw new Error("NOT_FOUND");
    }

    return toBorrow(rows[0]);
};

export const getBorrowings = async (status: string, search: string, sort: string) => {
    const order = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;
    const sql = getSQL("borrowing/get-borrowing-records.sql").replace("__ORDER__", order);
    const like = `%${search}%`;

    const [rows]: any = await pool.execute(sql, [status, status, search, like, like, like]);

    return rows.map(toBorrow);
};

export const borrowBook = async (studentNumber: string, copyId: number) => {
    const conn = await pool.getConnection();
    let transactionId: number;

    try {
        await conn.beginTransaction();

        const [students]: any = await conn.execute(
            getSQL("students/get-student-by-number.sql"),
            [studentNumber]
        );

        if (students.length === 0) {
            throw new Error("STUDENT_NOT_FOUND");
        }

        const [copies]: any = await conn.execute(getSQL("books/get-copy-for-update.sql"), [copyId]);

        if (copies.length === 0) {
            throw new Error("COPY_NOT_FOUND");
        }

        if (copies[0].Status !== "Available") {
            throw new Error("COPY_UNAVAILABLE");
        }

        await conn.execute(getSQL("books/update-copy-status.sql"), ["Borrowed", copyId]);

        const [result]: any = await conn.execute(getSQL("borrowing/create-borrowing.sql"), [
            copyId,
            students[0].studentID,
        ]);

        transactionId = result.insertId;

        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }

    return getBorrowingById(transactionId);
};

export const returnBook = async (transactionId: number) => {
    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [rows]: any = await conn.execute(
            getSQL("borrowing/get-transaction-for-update.sql"),
            [transactionId]
        );

        if (rows.length === 0) {
            throw new Error("NOT_FOUND");
        }

        if (rows[0].Status !== "Borrowed") {
            throw new Error("NOT_BORROWED");
        }

        await conn.execute(getSQL("borrowing/update-return.sql"), [transactionId]);
        await conn.execute(getSQL("books/update-copy-status.sql"), ["Available", rows[0].copyID]);

        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }

    return getBorrowingById(transactionId);
};