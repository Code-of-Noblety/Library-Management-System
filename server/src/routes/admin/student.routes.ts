import { Router } from "express";
import { searchStudents } from "../../controllers/student.controller.js";

const router = Router();

router.get("/students", searchStudents);

export default router;