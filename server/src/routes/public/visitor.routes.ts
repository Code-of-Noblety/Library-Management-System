import { Router } from "express";
import { searchStudent } from "../../controllers/student.controller.js";
import { checkInStudent, registerStudent } from "../../controllers/visitor.controller.js";

const router = Router();

router.get("/kiosk/students", searchStudent);
router.post("/kiosk/check-in", checkInStudent);
router.post("/kiosk/register", registerStudent);

export default router;