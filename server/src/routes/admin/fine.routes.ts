import { Router } from "express";
import {
    getFines, getFinePrefill, createFine, payFine
} from "../../controllers/fine.controller.js";

const router = Router();

router.get("/fines", getFines);
router.get("/fines/prefill/:transactionId", getFinePrefill);
router.post("/fines", createFine);
router.post("/fines/:id/pay", payFine);

export default router;