import { pool } from "../config/database.js";
import { getSQL } from "../db/sql-loader.js";

const SORT_OPTIONS: Record<string, string> = {
    title_asc: "b.Title ASC",
    title_desc: "b.Title DESC",
    newest: "b.PublicationYear DESC, b.Title ASC",
    most_available: "AvailableCopies DESC, b.Title ASC",
};

export const getBooks = async (search: string, genreID: number, availableOnly: boolean, sort: string) => {
    const order_sort_option = SORT_OPTIONS[sort] || SORT_OPTIONS.title_asc;

    const sql = getSQL("books/get-all-books.sql").replace("__ORDER__", order_sort_option);
    const like = `%${search}%`;

    const [rows]: any = await pool.execute(sql, [
        search, like, like,
        genreID, genreID,
        availableOnly ? 1 : 0
    ]);

    return rows;
};

export const getBookById = async (id: number) => {
    const [rows]: any = await pool.execute(getSQL("books/get-book-by-id.sql"), [id]);

    if (rows.length === 0) {
        throw new Error("NOT_FOUND");
    }

    return rows[0];
};