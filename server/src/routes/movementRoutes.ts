import { Router } from "express";
import { createEntry, createExit } from "../controllers/movementController";

const router = Router();

router.post("/in", createEntry);
router.post("/out", createExit);

export default router;
