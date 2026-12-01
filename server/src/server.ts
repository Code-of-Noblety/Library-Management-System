import app from "./app.js";
import { env } from "./config/env.js";
import { testConnection } from "./config/database.js";

const start = async () => {
    try {
        await testConnection();
        app.listen(env.port, () => {
            console.log(`Server is listening on port ${env.port}`);
        });
    } catch (err) {
        console.error("Failed to start server:", err);
        process.exit(1);
    }
};

start();