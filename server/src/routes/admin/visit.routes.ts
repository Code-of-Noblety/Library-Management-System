import { Router } from "express";
import {
     getVisits, checkInStudent, registerAndCheckIn //, checkOutVisit
} from "../../controllers/visitor.controller.js";

const router = Router();

router.get("/visits", getVisits);
router.post("/visits/check-in", checkInStudent);
router.post("/visits/register-and-check-in", registerAndCheckIn);
// router.post("/visits/:id/check-out", checkOutVisit);

export default router;