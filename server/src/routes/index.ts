import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import authRoutes from "./public/auth.routes.js";
import lookupPublicRoutes from "./public/lookup.routes.js";
import catalogRoutes from "./public/catalog.routes.js";
import lookupAdminRoutes from "./admin/lookup.routes.js";
import bookRoutes from "./admin/book.routes.js";
import visitRoutes from "./admin/visit.routes.js";
import studentRoutes from "./admin/student.routes.js";
import borrowingRoutes from "./admin/borrowing.routes.js";
import fineRoutes from "./admin/fine.routes.js";
import reportRoutes from "./admin/report.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

//public
router.use(authRoutes);
router.use(lookupPublicRoutes);
router.use(catalogRoutes);

router.use(authMiddleware);
router.use(lookupAdminRoutes);
router.use(bookRoutes);
router.use(visitRoutes);
router.use(studentRoutes);
router.use(borrowingRoutes);
router.use(fineRoutes);
router.use(reportRoutes);

export default router;