
import express from "express";

import {
    stockIn,
    stockOut,
    getAllInventory,
    getInventoryByProduct
} from "../controllers/inventoryController.js";
import { getConfirmedOrders } from "../controllers/inventoryController.js";


const router = express.Router();
router.get("/confirmed-orders", getConfirmedOrders);

// STOCK IN
router.post("/stock-in", stockIn);

// STOCK OUT
router.post("/stock-out", stockOut);

// GET ALL INVENTORY RECORDS
router.get("/", getAllInventory);

// GET INVENTORY BY PRODUCT
router.get("/product/:productId", getInventoryByProduct);

export default router;
