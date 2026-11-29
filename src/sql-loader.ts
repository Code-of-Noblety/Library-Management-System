import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const cache: Record<string, string> = {};

export const getSQL = (fileName: string): string => {
    if (cache[fileName]) {
        return cache[fileName];
    }

    const filePath = path.join(__dirname, "db", fileName);
    const sql = fs.readFileSync(filePath, "utf-8");

    cache[fileName] = sql;

    return sql;
};
