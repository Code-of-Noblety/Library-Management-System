import dotenv from "dotenv";

dotenv.config();

const required = ["DB_HOST", "DB_USER", "DB_NAME", "JWT_SECRET"] as const;

for (const key of required) {
    if (!process.env[key]) {
        throw new Error(`Missing environment variable: ${key}`);
    }
}

export const env = {
    port: Number(process.env.PORT) || 3000,
    clientUrls: (process.env.CLIENT_URL || "http://localhost:5500")
    .split(",")
    .map((u) => u.trim()),
    db: {
        host: process.env.DB_HOST!,
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER!,
        password: process.env.DB_PASSWORD || "",
        name: process.env.DB_NAME!,
    },
    jwtSecret: process.env.JWT_SECRET!,
};