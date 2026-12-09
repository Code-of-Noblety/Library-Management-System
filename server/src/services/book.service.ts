import { pool } from "../config/database.js";
import { getSQL } from "../db/sql-loader.js";

const SORT_OPTIONS: Record<string, string> = {
    title: "b.Title ASC",
    available: "availableCopies DESC, b.Title ASC",
    newest: "b.PublicationYear DESC, b.Title ASC",
};

//the SQL returns authors as "A||B"; the frontend wants an array
const toBook = (row: any) => ({
    ...row,
    authors: row.authors ? String(row.authors).split("||") : [],
});

export const getBooks = async (
    search: string,
    genreId: number,
    availableOnly: boolean,
    sort: string
) => {
    const order = SORT_OPTIONS[sort] || SORT_OPTIONS.title;
    const sql = getSQL("books/get-all-books.sql").replace("__ORDER__", order);
    const like = `%${search}%`;

    const [rows]: any = await pool.execute(sql, [
        search, like, like,
        genreId, genreId,
        availableOnly ? 1 : 0
    ]);

    return rows.map(toBook);
};

export const getBookById = async (id: number) => {
    const [rows]: any = await pool.execute(getSQL("books/get-book-by-id.sql"), [id]);

    if (rows.length === 0) {
        throw new Error("NOT_FOUND");
    }

    return toBook(rows[0]);
};

export const createBook = async (book: {
    title: string;
    isbn: string;
    publicationYear: number;
    edition: string | null;
    coverImageUrl: string | null;
    publisherId: number;
    genreId: number;
    authors: { firstName: string; middleName: string | null; lastName: string }[];
    copyCount: number;
}) => {
    const conn = await pool.getConnection();
    let bookId: number;

    try {
        await conn.beginTransaction();

        const [bookResult]: any = await conn.execute(getSQL("books/create-book.sql"), [
            book.title,
            book.isbn,
            book.publicationYear,
            book.edition,
            book.coverImageUrl,
            book.publisherId,
            book.genreId,
        ]);

        bookId = bookResult.insertId;
        const linked = new Set<number>();

        for (const a of book.authors) {
            const [found]: any = await conn.execute(getSQL("authors/find-author.sql"), [
                a.firstName,
                a.lastName,
                a.middleName,
            ]);

            let authorId: number;

            if (found.length > 0) {
                authorId = found[0].authorID;
            } else {
                const [created]: any = await conn.execute(getSQL("authors/create-author.sql"), [
                    a.firstName,
                    a.middleName,
                    a.lastName,
                ]);
                authorId = created.insertId;
            }

            if (!linked.has(authorId)) {
                linked.add(authorId);
                await conn.execute(getSQL("books/add-book-author.sql"), [bookId, authorId]);
            }
        }

        for (let i = 0; i < book.copyCount; i++) {
            await conn.execute(getSQL("books/create-copy.sql"), [bookId]);
        }

        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }

    //read after the commit, so the response has the final counts
    return getBookById(bookId);
};

export const getCopies = async (bookId: number) => {
    await getBookById(bookId); //throws NOT_FOUND for an unknown book

    const [rows] = await pool.execute(getSQL("books/get-copies-by-book.sql"), [bookId]);

    return rows;
};

export const addCopy = async (bookId: number) => {
    const [result]: any = await pool.execute(getSQL("books/create-copy.sql"), [bookId]);

    return { copyId: result.insertId, bookId, status: "Available" };
};