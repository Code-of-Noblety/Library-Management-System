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

// Turns "Thomas H. Cormen, Charles Leiserson" into name parts
const parseAuthors = (input: string) => {
    const names = input
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean);

    if (names.length === 0) {
        throw new Error("INVALID_AUTHORS");
    }

    return names.map((full) => {
        const words = full.split(/\s+/);

        if (words.length < 2) {
            throw new Error("INVALID_AUTHORS");
        }

        return {
            firstName: words[0],
            middleName: words.length > 2 ? words.slice(1, -1).join(" ") : null,
            lastName: words[words.length - 1],
        };
    });
};

export const createBook = async (book: {
    title: string;
    authors: string;
    publisherID: number;
    genreID: number;
    edition: string | null;
    publicationYear: number;
    isbn: string;
    numberOfCopies: number;
    coverImageUrl: string | null;
}) => {
    const authors = parseAuthors(book.authors);

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [bookResult]: any = await conn.execute(getSQL("books/create-book.sql"), [
            book.title,
            book.isbn,
            book.publicationYear,
            book.edition,
            book.coverImageUrl,
            book.publisherID,
            book.genreID,
        ]);

        const bookID = bookResult.insertId;
        const linked = new Set<number>();

        for (const a of authors) {
            const [found]: any = await conn.execute(getSQL("authors/find-author.sql"), [
                a.firstName,
                a.lastName,
                a.middleName,
            ]);

            let authorID: number;

            if (found.length > 0) {
                authorID = found[0].authorID;
            } else {
                const [created]: any = await conn.execute(getSQL("authors/create-author.sql"), [
                    a.firstName,
                    a.middleName,
                    a.lastName,
                ]);
                authorID = created.insertId;
            }

            if (!linked.has(authorID)) {
                linked.add(authorID);
                await conn.execute(getSQL("books/add-book-author.sql"), [bookID, authorID]);
            }
        }

        for (let i = 0; i < book.numberOfCopies; i++) {
            await conn.execute(getSQL("books/create-copy.sql"), [bookID]);
        }

        await conn.commit();

        return { bookID };

    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
};

export const getCopies = async (bookID: number) => {
    const [rows] = await pool.execute(getSQL("books/get-copies-by-book.sql"), [bookID]);
    return rows;
};

export const addCopy = async (bookID: number) => {
    const [result]: any = await pool.execute(getSQL("books/create-copy.sql"), [bookID]);
    return { copyID: result.insertId };
};