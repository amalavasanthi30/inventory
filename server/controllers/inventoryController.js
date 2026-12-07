
import mongoose from "mongoose";
import Inventory from "../models/Inventory.js";
import Product from "../models/Product.js";
import Supplier from "../models/Supplier.js";
import Order from "../models/Order.js";
import OrderItem from "../models/OrderItem.js";

// STOCK IN
export const stockIn = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { productId, supplierId, quantity, notes } = req.body;

        if (
            !mongoose.isValidObjectId(productId) ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                message: "Valid product ID and quantity are required"
            });
        }

        session.startTransaction();

        const product = await Product.findById(productId).session(session);

        if (!product) {
            throw new Error("Product not found");
        }

        if (supplierId) {
            const supplier = await Supplier.findById(supplierId).session(session);

            if (!supplier) {
                throw new Error("Supplier not found");
            }
        }

        product.quantity += quantity;
        await product.save({ session });

        const [inventory] = await Inventory.create([{
            product: productId,
            supplier: supplierId || null,
            movementType: "IN",
            quantity,
            notes
        }], { session });

        await session.commitTransaction();

        return res.status(201).json({
            message: "Stock added successfully",
            product,
            inventory
        });

    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }

        return res.status(400).json({
            message: error.message
        });

    } finally {
        session.endSession();
    }
};


// STOCK OUT - AGAINST CONFIRMED ORDER
export const stockOut = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { orderId, orderItemId, quantity, notes } = req.body;

        if (
            !mongoose.isValidObjectId(orderId) ||
            !mongoose.isValidObjectId(orderItemId) ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                message: "Valid order ID, order item ID and quantity are required"
            });
        }

        session.startTransaction();

        // 1. Find and validate order
        const order = await Order.findById(orderId).session(session);

        if (!order) {
            throw new Error("Order not found");
        }

        if (order.status !== "Confirmed") {
            throw new Error("Only confirmed orders can be processed for Stock OUT");
        }

        // 2. Find order item
        const orderItem = await OrderItem.findOne({
            _id: orderItemId,
            order: orderId
        }).session(session);

        if (!orderItem) {
            throw new Error("Order item not found in this order");
        }

        // 3. Validate quantity
        if (quantity !== orderItem.quantity) {
            throw new Error(
                `Stock OUT quantity must match the ordered quantity: ${orderItem.quantity}`
            );
        }

        // 4. Prevent duplicate Stock OUT
        const existingStockOut = await Inventory.findOne({
            orderItem: orderItemId,
            movementType: "OUT"
        }).session(session);

        if (existingStockOut) {
            throw new Error("Stock OUT already completed for this order item");
        }

        // 5. Find product
        const product = await Product.findById(orderItem.product).session(session);

        if (!product) {
            throw new Error("Product not found");
        }

        // 6. Check available stock
        if (product.quantity < quantity) {
            throw new Error("Insufficient stock available");
        }

        // 7. Deduct stock
        product.quantity -= quantity;
        await product.save({ session });

        // 8. Create Inventory OUT record
        const [inventory] = await Inventory.create([{
            product: product._id,
            order: order._id,
            orderItem: orderItem._id,
            movementType: "OUT",
            quantity,
            notes
        }], { session });

        await session.commitTransaction();

        return res.status(201).json({
            message: "Stock OUT completed successfully",
            product,
            inventory
        });

    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }

        return res.status(400).json({
            message: error.message
        });

    } finally {
        session.endSession();
    }
};


// GET ALL INVENTORY TRANSACTIONS
export const getAllInventory = async (req, res) => {
    try {
        const inventory = await Inventory.find()
            .populate("product", "name productCode quantity")
            .populate("supplier", "supplierName")
            .populate("order", "orderNumber")
            .populate("orderItem");

        return res.status(200).json({
            message: "Inventory transactions fetched successfully",
            inventory
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// GET INVENTORY BY PRODUCT
export const getInventoryByProduct = async (req, res) => {
    try {
        const inventory = await Inventory.find({
            product: req.params.productId
        })
            .populate("product", "name productCode quantity")
            .populate("supplier", "supplierName")
            .populate("order", "orderNumber")
            .populate("orderItem");

        return res.status(200).json({
            message: "Product inventory history fetched successfully",
            inventory
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// GET CONFIRMED ORDERS FOR STOCK OUT
export const getConfirmedOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            status: "Confirmed"
        })
            .populate("customer", "name email phone address")
            .sort({ orderDate: -1 });

        const confirmedOrders = [];

        for (const order of orders) {
            const orderItems = await OrderItem.find({
                order: order._id
            }).populate("product", "name productCode price quantity");

            const pendingItems = [];

            for (const item of orderItems) {
                const stockOutExists = await Inventory.findOne({
                    orderItem: item._id,
                    movementType: "OUT"
                });

                if (!stockOutExists && item.product) {
                    pendingItems.push({
                        _id: item._id,
                        product: item.product,
                        productName: item.productName,
                        requestedQuantity: item.quantity,
                        availableQuantity: item.product.quantity,
                        price: item.price,
                        subtotal: item.subtotal
                    });
                }
            }

            if (pendingItems.length > 0) {
                confirmedOrders.push({
                    orderId: order._id,
                    orderNumber: order.orderNumber,
                    customer: order.customer,
                    totalAmount: order.totalAmount,
                    orderDate: order.orderDate,
                    items: pendingItems
                });
            }
        }

        return res.status(200).json({
            message: "Confirmed orders fetched successfully",
            orders: confirmedOrders
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
