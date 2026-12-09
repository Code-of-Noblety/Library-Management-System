import { Router } from "express";
import { getBooks } from "../../controllers/book.controller.js";

const router = Router();

router.get("/catalog", getBooks);

export default router;