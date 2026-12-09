import { pool } from "../config/database.js";
import { getSQL } from "../db/sql-loader.js";

export const getLookups = async () => {
    const [[programs], [genres], [publishers]]: any = await Promise.all([
        pool.execute(getSQL("programs/get-all-programs.sql")),
        pool.execute(getSQL("genres/get-all-genres.sql")),
        pool.execute(getSQL("publishers/get-all-publishers.sql")),
    ]);

    return { programs, genres, publishers };
};

const CREATE_SQL = {
    programs: "programs/create-program.sql",
    genres: "genres/create-genre.sql",
    publishers: "publishers/create-publisher.sql",
} as const;

export type LookupKind = keyof typeof CREATE_SQL;

export const createLookup = async (kind: LookupKind, name: string) => {
    const [result]: any = await pool.execute(getSQL(CREATE_SQL[kind]), [name]);

    return { id: result.insertId, name };
};