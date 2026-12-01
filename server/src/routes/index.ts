import { Router } from "express";
import lookUpRoutes from './public/lookup.routes.js'
import visitorRoutes from "./public/visitor.routes.js";
import visitRoutes from "./admin/visit.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

router.use(lookUpRoutes);
router.use(visitorRoutes);
router.use(visitRoutes);

export default router;