import express from "express";
import { chatWithInventoryAI } from "../controllers/aiController.js";

const router = express.Router();

router.post("/chat", chatWithInventoryAI);

export default router;