// import mysql from "mysql2/promise";
// import { env } from "./env.js";

// export const pool = mysql.createPool({
//     host: env.db.host,
//     port: env.db.port,
//     user: env.db.user,
//     password: env.db.password,
//     database: env.db.name,
//     waitForConnections: true,
//     connectionLimit: 10,
//     dateStrings: true,
// });

// export const testConnection = async (): Promise<void> => {
//     const conn = await pool.getConnection();
//     await conn.ping();
//     conn.release();
//     console.log("MySQL connected");
// };



import mysql from "mysql2/promise";
import { env } from "./env.js";

export const pool = mysql.createPool({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.name,
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,
    ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2" } : undefined,
});

pool.on("connection", (conn) => {
    conn.query("SET time_zone = '+08:00'");
});

export const testConnection = async (): Promise<void> => {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log("MySQL connected");
};