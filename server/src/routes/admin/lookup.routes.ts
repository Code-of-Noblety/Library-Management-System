import { Router } from "express";
import { createLookup } from "../../controllers/lookup.controller.js";

const router = Router();

router.post("/lookups/programs", createLookup("programs"));
router.post("/lookups/genres", createLookup("genres"));
router.post("/lookups/publishers", createLookup("publishers"));

export default router;