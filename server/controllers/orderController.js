
import mongoose from "mongoose";
import Order from "../models/Order.js";
import OrderItem from "../models/OrderItem.js";
import Customer from "../models/Customer.js";
import Product from "../models/Product.js";

// NEXT ORDER NUMBER  ->  ORD-0001, ORD-0002 ...
const nextOrderNumber = async () => {
    const last = await Order.findOne().sort({ createdAt: -1 }).select("orderNumber");
    const n = last ? parseInt(String(last.orderNumber).replace(/\D/g, ""), 10) || 0 : 0;
    return `ORD-${String(n + 1).padStart(4, "0")}`;
};

// CREATE ORDER
export const createOrder = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const isCustomer = req.role === "Customer";
        const customerId = isCustomer ? req.user._id : req.body.customerId;
        const { items } = req.body;
        const orderNumber = req.body.orderNumber || (await nextOrderNumber());

        if (
            !orderNumber ||
            !customerId ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message: "Order number, customer and order items are required"
            });
        }

        session.startTransaction();

        const customer = await Customer.findById(customerId).session(session);

        if (!customer) {
            throw new Error("Customer not found");
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const product = await Product.findById(item.productId).session(session);

            if (!product) {
                throw new Error("Product not found: " + item.productId);
            }

            if (!Number.isInteger(item.quantity) || item.quantity < 1) {
                throw new Error("Product quantity must be at least 1");
            }

            if (isCustomer && product.quantity < item.quantity) {
                throw new Error(`Only ${product.quantity} left for ${product.name}`);
            }

            const subtotal = product.price * item.quantity;
            totalAmount += subtotal;

            orderItems.push({
                product: product._id,
                productName: product.name,
                quantity: item.quantity,
                price: product.price,
                subtotal
            });
        }

        const [order] = await Order.create([{
            orderNumber,
            customer: customerId,
            totalAmount,
            status: "Pending"
        }], { session });

        const savedItems = await OrderItem.create(
            orderItems.map(item => ({
                ...item,
                order: order._id
            })),
            {
                session,
                ordered: true
            }
        );

        await session.commitTransaction();

        res.status(201).json({
            message: "Order created successfully",
            order,
            orderItems: savedItems
        });

    } catch (error) {
        if (session.inTransaction()) await session.abortTransaction();

        res.status(400).json({
            message: error.message
        });
    } finally {
        session.endSession();
    }
};

// GET ALL ORDERS
export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("customer", "name email phone");

        res.status(200).json({
            message: "Orders fetched successfully",
            orders
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET ORDER BY ID
export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate("customer", "name email phone");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        const orderItems = await OrderItem.find({
            order: order._id
        }).populate("product", "name productCode price quantity");

        res.status(200).json({
            order,
            orderItems
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE ORDER STATUS
export const updateOrderStatus = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { status } = req.body;

        if (!["Confirmed", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Confirmed or Rejected"
            });
        }

        session.startTransaction();

        const order = await Order.findById(req.params.id).session(session);

        if (!order) {
            throw new Error("Order not found");
        }

        if (order.status !== "Pending") {
            throw new Error("Only pending orders can be updated");
        }

        const orderItems = await OrderItem.find({
            order: order._id
        }).session(session);

        if (orderItems.length === 0) {
            throw new Error("No order items found");
        }

        order.status = status;
        await order.save({ session });

        await OrderItem.updateMany(
            { order: order._id },
            { $set: { status } },
            { session }
        );

        await session.commitTransaction();

        res.status(200).json({
            message: `Order ${status.toLowerCase()} successfully`,
            order
        });

    } catch (error) {
        if (session.inTransaction()) await session.abortTransaction();

        res.status(400).json({
            message: error.message
        });
    } finally {
        session.endSession();
    }
};

// DELETE ORDER
export const deleteOrder = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        const order = await Order.findById(req.params.id).session(session);

        if (!order) {
            throw new Error("Order not found");
        }

        await OrderItem.deleteMany(
            { order: order._id },
            { session }
        );

        await Order.findByIdAndDelete(
            order._id,
            { session }
        );

        await session.commitTransaction();

        res.status(200).json({
            message: "Order and its items deleted successfully"
        });

    } catch (error) {
        if (session.inTransaction()) await session.abortTransaction();

        res.status(400).json({
            message: error.message
        });
    } finally {
        session.endSession();
    }
};


// CUSTOMER: GET MY ORDERS (with their items), latest first
export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ customer: req.user._id })
            .sort({ orderDate: -1 })
            .lean();

        const items = await OrderItem.find({
            order: { $in: orders.map((o) => o._id) }
        }).lean();

        const result = orders.map((o) => ({
            ...o,
            items: items.filter((i) => String(i.order) === String(o._id))
        }));

        res.status(200).json({
            message: "Orders fetched successfully",
            orders: result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
