import { Router } from "express";
import { getPrograms, getProgramById } from "../../controllers/lookup.controller.js";
const router = Router();

router.get("/programs", getPrograms);
router.get("/programs/:id", getProgramById);


export default router;