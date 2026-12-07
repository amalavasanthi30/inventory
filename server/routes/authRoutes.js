import express from "express";
import { login } from "../controllers/authController.js";
import { registerCustomer } from "../controllers/customerController.js";

const router = express.Router();

// LOGIN (admin or customer)
router.post("/login", login);

// CUSTOMER REGISTRATION (public)
router.post("/register", registerCustomer);

export default router;
