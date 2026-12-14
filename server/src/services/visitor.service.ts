// import { pool } from "../config/database.js";
// import { getSQL } from "../db/sql-loader.js";

// const SORT_OPTIONS: Record<string, string> = {
//     timein: "v.Timein ASC",
//     program: "p.ProgramName ASC, s.year_and_section ASC, v.Timein ASC",
//     name: "s.LastName ASC, s.FirstName ASC",
// };

// const toVisit = (row: any) => ({ ...row, isInside: !!row.isInside });

// const assertFutureTime = async (timeOut: string) => {
//     const [rows]: any = await pool.execute(getSQL("visitors/is-future-time.sql"), [timeOut]);

//     if (!rows[0].valid) {
//         throw new Error("INVALID_TIME");
//     }
// };

// export const getVisitById = async (visitId: number) => {
//     const [rows]: any = await pool.execute(getSQL("visitors/get-visit-by-id.sql"), [visitId]);

//     if (rows.length === 0) {
//         throw new Error("NOT_FOUND");
//     }

//     return toVisit(rows[0]);
// };

// export const getVisits = async (filters: {
//     date: string;
//     programId: number;
//     status: string;
//     search: string;
//     sort: string;
// }) => {
//     const order = SORT_OPTIONS[filters.sort] || SORT_OPTIONS.timein;
//     const sql = getSQL("visitors/get-visitor-logs.sql").replace("__ORDER__", order);
//     const like = `%${filters.search}%`;

//     const [rows]: any = await pool.execute(sql, [
//         filters.date,
//         filters.programId, filters.programId,
//         filters.search, like, like,
//         filters.status, filters.status,
//     ]);

//     return rows.map(toVisit);
// };

// export const checkIn = async (studentNumber: string, timeOut: string) => {
//     const [students]: any = await pool.execute(
//         getSQL("students/get-student-by-number.sql"),
//         [studentNumber]
//     );

//     if (students.length === 0) {
//         throw new Error("STUDENT_NOT_FOUND");
//     }

//     const studentID = students[0].studentID;

//     await assertFutureTime(timeOut);

//     const [open]: any = await pool.execute(getSQL("visitors/get-open-visit.sql"), [studentID]);

//     if (open.length > 0) {
//         throw new Error("ALREADY_INSIDE");
//     }

//     const [result]: any = await pool.execute(getSQL("visitors/create-visitor.sql"), [
//         studentID,
//         timeOut,
//     ]);

//     return getVisitById(result.insertId);
// };

// export const registerAndCheckIn = async (
//     student: {
//         studentNumber: string;
//         firstName: string;
//         middleName: string | null;
//         lastName: string;
//         programId: number;
//         yearSection: string;
//     },
//     timeOut: string
// ) => {
//     await assertFutureTime(timeOut);

//     const conn = await pool.getConnection();
//     let visitId: number;

//     try {
//         await conn.beginTransaction();

//         const [studentResult]: any = await conn.execute(getSQL("students/create-student.sql"), [
//             student.studentNumber,
//             student.firstName,
//             student.middleName,
//             student.lastName,
//             student.programId,
//             student.yearSection,
//         ]);

//         const [visitResult]: any = await conn.execute(getSQL("visitors/create-visitor.sql"), [
//             studentResult.insertId,
//             timeOut,
//         ]);

//         visitId = visitResult.insertId;

//         await conn.commit();

//     } catch (err) {
//         await conn.rollback();
//         throw err;
//     } finally {
//         conn.release();
//     }

//     return getVisitById(visitId);
// };


// export const checkOut = async (visitId: number) => {
//     const visit = await getVisitById(visitId);

//     if (visit.actualTimeout !== null) {
//         throw new Error("ALREADY_LEFT");
//     }

//     const [result]: any = await pool.execute(
//         getSQL("visitors/update-visit-timeout.sql"),
//         [visitId]
//     );

//     if (result.affectedRows === 0) {
//         throw new Error("ALREADY_LEFT");
//     }

//     return getVisitById(visitId);
// };





import { pool } from "../config/database.js";
import { getSQL } from "../db/sql-loader.js";

const SORT_OPTIONS: Record<string, string> = {
    timein: "v.Timein ASC",
    program: "p.ProgramName ASC, s.year_and_section ASC, v.Timein ASC",
    name: "s.LastName ASC, s.FirstName ASC",
};

export const getVisitById = async (visitId: number) => {
    const [rows]: any = await pool.execute(getSQL("visitors/get-visit-by-id.sql"), [visitId]);

    if (rows.length === 0) {
        throw new Error("NOT_FOUND");
    }

    return rows[0];
};

export const getVisits = async (filters: {
    date: string;
    programId: number;
    search: string;
    sort: string;
}) => {
    const order = SORT_OPTIONS[filters.sort] || SORT_OPTIONS.timein;
    const sql = getSQL("visitors/get-visitor-logs.sql").replace("__ORDER__", order);
    const like = `%${filters.search}%`;

    const [rows]: any = await pool.execute(sql, [
        filters.date,
        filters.programId, filters.programId,
        filters.search, like, like,
    ]);

    return rows;
};

export const checkIn = async (studentNumber: string) => {
    const [students]: any = await pool.execute(
        getSQL("students/get-student-by-number.sql"),
        [studentNumber]
    );

    if (students.length === 0) {
        throw new Error("STUDENT_NOT_FOUND");
    }

    const studentID = students[0].studentID;

    const [open]: any = await pool.execute(getSQL("visitors/get-open-visit.sql"), [studentID]);

    if (open.length > 0) {
        throw new Error("ALREADY_INSIDE");
    }

    const [result]: any = await pool.execute(getSQL("visitors/create-visitor.sql"), [studentID]);

    return getVisitById(result.insertId);
};

export const registerAndCheckIn = async (
    student: {
        studentNumber: string;
        firstName: string;
        middleName: string | null;
        lastName: string;
        programId: number;
        yearSection: string;
    }
) => {
    const conn = await pool.getConnection();
    let visitId: number;

    try {
        await conn.beginTransaction();

        const [studentResult]: any = await conn.execute(getSQL("students/create-student.sql"), [
            student.studentNumber,
            student.firstName,
            student.middleName,
            student.lastName,
            student.programId,
            student.yearSection,
        ]);

        const [visitResult]: any = await conn.execute(getSQL("visitors/create-visitor.sql"), [
            studentResult.insertId,
        ]);

        visitId = visitResult.insertId;

        await conn.commit();

    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }

    return getVisitById(visitId);
};