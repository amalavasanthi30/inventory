
import mongoose from "mongoose";
import OrderItem from "../models/OrderItem.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Inventory from "../models/Inventory.js";

// GET ALL ORDER ITEMS
export const getAllOrderItems = async (req, res) => {
    try {
        const orderItems = await OrderItem.find()
            .populate("order")
            .populate("product", "name productCode price");

        res.status(200).json({
            message: "Order items fetched successfully",
            orderItems
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET ORDER ITEMS BY ORDER ID
export const getOrderItemsByOrderId = async (req, res) => {
    try {
        const orderItems = await OrderItem.find({
            order: req.params.orderId
        }).populate("product", "name productCode price");

        res.status(200).json({
            message: "Order items fetched successfully",
            orderItems
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET ORDER ITEM BY ID
export const getOrderItemById = async (req, res) => {
    try {
        const orderItem = await OrderItem.findById(req.params.id)
            .populate("product", "name productCode price");

        if (!orderItem) {
            return res.status(404).json({
                message: "Order item not found"
            });
        }

        res.status(200).json({
            orderItem
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE ORDER ITEM STATUS
export const updateOrderItemStatus = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Rejected",
            "Delivered"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order item status"
            });
        }

        session.startTransaction();

        const orderItem = await OrderItem.findById(req.params.id)
            .session(session);

        if (!orderItem) {
            throw new Error("Order item not found");
        }

        // Do not process the same status again
        if (orderItem.status === status) {
            throw new Error("Order item already has this status");
        }

        // Allow only valid status changes
        const validTransitions = {
            Pending: ["Confirmed", "Rejected"],
            Confirmed: ["Delivered"],
            Rejected: [],
            Delivered: []
        };

        if (!validTransitions[orderItem.status].includes(status)) {
            throw new Error("Invalid order item status transition");
        }

        // Deduct stock when an item is confirmed
        if (status === "Confirmed") {
            const product = await Product.findById(
                orderItem.product
            ).session(session);

            if (!product) {
                throw new Error("Product not found");
            }

            if (product.quantity < orderItem.quantity) {
                throw new Error("Insufficient product stock");
            }

            product.quantity -= orderItem.quantity;
            await product.save({ session });

            // Create inventory OUT transaction
            await Inventory.create([{
                product: product._id,
                order: orderItem.order,
                orderItem: orderItem._id,
                movementType: "OUT",
                quantity: orderItem.quantity,
                notes: "Stock deducted for confirmed order"
            }], { session });
        }

        orderItem.status = status;
        await orderItem.save({ session });

        await session.commitTransaction();

        res.status(200).json({
            message: "Order item status updated successfully",
            orderItem
        });

    } catch (error) {
        await session.abortTransaction();

        res.status(400).json({
            message: error.message
        });
    } finally {
        session.endSession();
    }
};
