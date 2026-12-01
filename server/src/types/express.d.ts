declare global {
    namespace Express {
        interface Request {
            librarian?: { librarianID: number; username: string };
        }
    }
}

export {};