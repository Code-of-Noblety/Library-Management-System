import { pool } from "../config/database.js";
import { getSQL } from "../db/sql-loader.js";

export const getDashboard = async () => {
    const [rows]: any = await pool.execute(getSQL("reports/dashboard-stats.sql"));
    const r = rows[0];

    return {
        // insideNow: Number(r.insideNow),
        uniqueVisitorsToday: Number(r.uniqueVisitorsToday),
        activeBorrows: Number(r.activeBorrows),
        overdueBooks: Number(r.overdueBooks),
        unpaidFinesTotal: Number(r.unpaidFinesTotal),
    };
};