import { Router } from "express";
import lookUpRoutes from './public/lookup.routes.js'
import visitorRoutes from "./public/visitor.routes.js";
import bookRoutes from "./public/book.routes.js";
import authRoutes from "./public/auth.routes.js"
import visitRoutes from "./admin/visit.routes.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

//public
router.use(lookUpRoutes);
router.use(bookRoutes);
router.use(visitorRoutes);
router.use(authRoutes);

//admin
router.use("/admin", authMiddleware, visitRoutes)

export default router;