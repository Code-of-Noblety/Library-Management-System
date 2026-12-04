import { Router } from "express";
import { getBooks, createBook, getBookCopies, addBookCopy } from "../../controllers/book.controller.js";

const router = Router();

router.get("/books", getBooks);
router.post("/books", createBook);
router.get("/books/:id/copies", getBookCopies);
router.post("/books/:id/copies", addBookCopy);

export default router;