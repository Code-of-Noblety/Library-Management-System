import { Router } from "express";
import { getPrograms, getProgramById, getGenres } from "../../controllers/lookup.controller.js";

const router = Router();

router.get("/genres", getGenres);
router.get("/programs", getPrograms);
router.get("/programs/:id", getProgramById);


export default router;