import { Router } from "express";
import {
    getBorrowings, borrowBook, returnBook
} from "../../controllers/borrowing.controller.js";

const router = Router();

router.get("/borrowing", getBorrowings);
router.post("/borrowing", borrowBook);
router.post("/borrowing/:id/return", returnBook);

export default router;