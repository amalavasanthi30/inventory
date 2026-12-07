
import express from "express";

import {
    createOrder,
    getAllOrders,
    getMyOrders,
    getOrderById,
    updateOrderStatus,
    deleteOrder
} from "../controllers/orderController.js";
import { adminOnly, customerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// CREATE ORDER (customer places own order; admin can also create)
router.post("/", createOrder);

// CUSTOMER: MY ORDERS (must be before "/:id")
router.get("/my", customerOnly, getMyOrders);

// GET ALL ORDERS
router.get("/", adminOnly, getAllOrders);

// GET ORDER BY ID
router.get("/:id", adminOnly, getOrderById);

// UPDATE ORDER STATUS
router.patch("/:id", adminOnly, updateOrderStatus);

// DELETE ORDER
router.delete("/:id", adminOnly, deleteOrder);

export default router;
