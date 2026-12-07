
import express from "express";

import {
    createSupplier,
    getAllSuppliers,
    getSupplierById,
    updateSupplier,
    deleteSupplier
} from "../controllers/supplierController.js";

const router = express.Router();

// CREATE SUPPLIER
router.post("/", createSupplier);

// GET ALL SUPPLIERS
router.get("/", getAllSuppliers);

// GET SUPPLIER BY ID
router.get("/:id", getSupplierById);

// UPDATE SUPPLIER
router.put("/:id", updateSupplier);

// DELETE SUPPLIER
router.delete("/:id", deleteSupplier);

export default router;
