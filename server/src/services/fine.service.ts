import { pool } from "../config/database.js";
import { getSQL } from "../db/sql-loader.js";
import { suggestFines } from "../utils/fine-calculator.js";

const toFine = (row: any) => ({ ...row, amount: Number(row.amount) });

export const getFines = async (status: string) => {
    const [rows]: any = await pool.execute(getSQL("fines/get-fines.sql"), [status, status]);

    return rows.map(toFine);
};

export const getFineById = async (id: number) => {
    const [rows]: any = await pool.execute(getSQL("fines/get-fine-by-id.sql"), [id]);

    if (rows.length === 0) {
        throw new Error("NOT_FOUND");
    }

    return toFine(rows[0]);
};

export const getPrefill = async (transactionId: number) => {
    const [rows]: any = await pool.execute(getSQL("fines/get-fine-prefill.sql"), [transactionId]);

    if (rows.length === 0) {
        throw new Error("NOT_FOUND");
    }

    const row = rows[0];

    return {
        ...row,
        hasFine: !!row.hasFine,
        suggested: suggestFines(row.daysLate),
    };
};

export const createFine = async (transactionId: number, reason: string, amount: number) => {
    const conn = await pool.getConnection();
    let fineId: number;

    try {
        await conn.beginTransaction();

        const [rows]: any = await conn.execute(
            getSQL("borrowing/get-transaction-for-update.sql"),
            [transactionId]
        );

        if (rows.length === 0) {
            throw new Error("NOT_FOUND");
        }

        const transaction = rows[0];

        const [result]: any = await conn.execute(getSQL("fines/create-fine.sql"), [
            transactionId,
            amount,
            reason,
        ]);

        fineId = result.insertId;

        if (reason === "Lost") {
            await conn.execute(getSQL("borrowing/update-transaction-status.sql"), ["Lost", transactionId]);
            await conn.execute(getSQL("books/update-copy-status.sql"), ["Lost", transaction.copyID]);
        }

        if (reason === "Damaged" && transaction.Status === "Returned") {
            await conn.execute(getSQL("books/update-copy-status.sql"), ["Damaged", transaction.copyID]);
        }

        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }

    return getFineById(fineId);
};

export const payFine = async (id: number) => {
    const fine = await getFineById(id);

    if (fine.paymentStatus === "Paid") {
        throw new Error("ALREADY_PAID");
    }

    await pool.execute(getSQL("fines/update-fine-status.sql"), [id]);

    return getFineById(id);
};