import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken'
import { pool } from "../config/database.js";
import { env } from "../config/env.js";
import { getSQL } from "../db/sql-loader.js";

export const librarianLogin = async (username: string, password: string) => {
    const [rows]: any = await pool.execute(
        getSQL("librarian/get-librarian-by-username.sql"), [username]
    );

    if (rows.length === 0) {
        throw new Error("INVALID CREDENTIALS");
    }

    const librarian = rows[0];

    const librarian_match = await bcrypt.compare(password, librarian.Password);

    if (!librarian_match) {
        throw new Error("INVLAID CREDENTIALS")
    }

    const token = jwt.sign(
        { librarianID: librarian.librarianID, username: librarian.Username},
        env.jwtSecret,
        { expiresIn: "8h"}
    );

    return {
        token,
        librarian: {
            librarianID: librarian.librarianID,
            fullName: librarian.fullName,
            username: librarian.Username
        }
    }
}