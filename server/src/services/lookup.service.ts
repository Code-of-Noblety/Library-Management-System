import { pool } from "../config/database.js";
import { getSQL } from "../db/sql-loader.js";

export const getPrograms = async () => {
    const sql_command = getSQL("programs/get-all-programs.sql");

    const [rows] = await pool.execute(sql_command);

    return rows;
};

export const getProgramById = async (id: number) => {
    const sql_command = getSQL("programs/get-program-by-id.sql");

    const [rows]: any = await pool.execute(sql_command, [id]);

    if (rows.length === 0) {
        throw new Error("NOT_FOUND");
    }

    return rows[0];
};

export const getGenres = async () => {
    const [rows] = await pool.execute(getSQL("genres/get-all-genres.sql"));
    return rows;
};

export const getPublishers = async () => {
    const [rows] = await pool.execute(getSQL("publishers/get-all-publishers.sql"));
    return rows;
};