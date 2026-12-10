import { pool } from "../config/database.js";
import { getSQL } from "../db/sql-loader.js";

export const searchStudents = async (search: string) => {
    const like = `%${search}%`;

    const [rows] = await pool.execute(getSQL("students/search-students.sql"), [like, like]);

    return rows;
};