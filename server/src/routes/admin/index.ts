import { Router } from "express";
import visitRoutes from "./visit.routes.js";
import bookRoutes from "./book.routes.js";

const router = Router();

router.use(visitRoutes);
router.use(bookRoutes);

export default router;