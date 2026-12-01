import { Router } from "express";
import { checkOutVisit } from "../../controllers/visitor.controller.js";

const router = Router();

router.patch("/visits/:id/check-out", checkOutVisit);

export default router;