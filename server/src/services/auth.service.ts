import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/database.js";
import { env } from "../config/env.js";
import { getSQL } from "../db/sql-loader.js";

export const login = async (username: string, password: string, librarianId: number) => {
    const [rows]: any = await pool.execute(
        getSQL("librarian/get-librarian-by-username.sql"),
        [username]
    );

    const librarian = rows[0];

    //check all three, and fail with the same error whichever one is wrong
    const passwordOk = librarian
        ? await bcrypt.compare(password, librarian.Password)
        : false;

    if (!librarian || !passwordOk || librarian.librarianID !== librarianId) {
        throw new Error("INVALID_CREDENTIALS");
    }

    const token = jwt.sign(
        { librarianID: librarian.librarianID, username: librarian.Username },
        env.jwtSecret,
        { expiresIn: "8h" }
    );

    const { exp } = jwt.decode(token) as { exp: number };

    return {
        token,
        fullName: librarian.Fullname,
        expiresAt: new Date(exp * 1000).toISOString()
    };
};