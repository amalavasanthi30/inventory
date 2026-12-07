
import express from "express";

import {
    createAdmin,
    getAllAdmins,
    getAdminById,
    updateAdmin,
    deleteAdmin
} from "../controllers/userController.js";

const router = express.Router();

// CREATE ADMIN
router.post("/", createAdmin);

// GET ALL ADMINS
router.get("/", getAllAdmins);

// GET ADMIN BY ID
router.get("/:id", getAdminById);

// UPDATE ADMIN
router.put("/:id", updateAdmin);

// DELETE ADMIN
router.delete("/:id", deleteAdmin);

export default router;
