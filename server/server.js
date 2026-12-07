import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import dns from "node:dns";

// IMPORT ROUTES
import productRoutes from "./routes/productRoutes.js";
import { startLowStockJob } from "./job/lowStockJob.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import orderItemRoutes from "./routes/orderItemRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { protect, adminOnly, adminOrReadOnly } from "./middleware/authMiddleware.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);
dotenv.config();

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// PUBLIC ROUTES
app.use("/api/auth", authRoutes);

// PROTECTED ROUTES (token required)
// Customers can read products and place / view their own orders. Everything else is admin only.
app.use("/api/products", protect, adminOrReadOnly, productRoutes);
app.use("/api/orders", protect, orderRoutes);            // role checks are inside orderRoutes
app.use("/api/suppliers", protect, adminOnly, supplierRoutes);
app.use("/api/customers", protect, adminOnly, customerRoutes);
app.use("/api/users", protect, adminOnly, userRoutes);
app.use("/api/order-items", protect, adminOnly, orderItemRoutes);
app.use("/api/inventory", protect, adminOnly, inventoryRoutes);
app.use("/api/ai", protect, adminOnly, aiRoutes);

// HOME ROUTE
app.get("/", (req, res) => {
    res.status(200).send("Welcome to Inventory App Backend");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    startLowStockJob();
    app.listen(PORT, () => {
        console.log(`Inventory App running at http://localhost:${PORT}`);
    });
};

startServer();