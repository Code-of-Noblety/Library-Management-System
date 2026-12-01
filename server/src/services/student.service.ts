import { pool } from "../config/database.js";
import { getSQL } from "../db/sql-loader.js";

export const searchStudents = async (q: string) => {
    const sql = getSQL("students/search-students.sql");
    const like = `%${q}%`;

    const [rows] = await pool.execute(sql, [like, like]);

    return rows;
};