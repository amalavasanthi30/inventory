
import express from "express";

import { sendLowStockEmail } from "../controllers/email.js";

import {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    getLowStockProducts
} from "../controllers/productController.js";

const router = express.Router();

// LOW STOCK EMAIL
router.post("/low-stock-email", sendLowStockEmail);

// GET LOW STOCK PRODUCTS
router.get("/low-stock", getLowStockProducts);

// CREATE PRODUCT
router.post("/", createProduct);

// GET ALL PRODUCTS
router.get("/", getAllProducts);

// GET PRODUCT BY ID
router.get("/:id", getProductById);

// UPDATE PRODUCT
router.put("/:id", updateProduct);

// DELETE PRODUCT
router.delete("/:id", deleteProduct);

export default router;
