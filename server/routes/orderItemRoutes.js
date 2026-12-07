
import express from "express";

import {
    getAllOrderItems,
    getOrderItemsByOrderId,
    getOrderItemById,
    updateOrderItemStatus
} from "../controllers/orderItemController.js";

const router = express.Router();

// GET ALL ORDER ITEMS
router.get("/", getAllOrderItems);

// GET ORDER ITEMS BY ORDER ID
router.get("/order/:orderId", getOrderItemsByOrderId);

// GET ORDER ITEM BY ID
router.get("/:id", getOrderItemById);

// UPDATE ORDER ITEM STATUS
router.patch("/:id/status", updateOrderItemStatus);

export default router;
