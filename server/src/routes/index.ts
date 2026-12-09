import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import authRoutes from "./public/auth.routes.js";
import lookupPublicRoutes from "./public/lookup.routes.js";
import lookupAdminRoutes from "./admin/lookup.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

//public: login, lookups (GET), catalog (added in step 3)
router.use(authRoutes);
router.use(lookupPublicRoutes);

//requires a valid token
router.use(authMiddleware);
router.use(lookupAdminRoutes);

export default router;