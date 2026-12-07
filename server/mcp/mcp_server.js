import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import dns from "node:dns";

import Product from "../models/Product.js";
import Customer from "../models/Customer.js";
import Order from "../models/Order.js";
import OrderItem from "../models/OrderItem.js";
import Inventory from "../models/Inventory.js";


// Same DNS fix as server.js (needed for the mongodb+srv:// Atlas URL)
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// quiet: true -> dotenv must not print to stdout, because stdout is the MCP channel
dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)), quiet: true });
await mongoose.connect(process.env.MONGO_URI);

// Same rule your email job and /low-stock route already use
const LOW_STOCK_LIMIT = 10;
const DEFAULT_HIGH_STOCK = 100;

const asText = (data) => ({
  content: [{ type: "text", text: JSON.stringify(data) }],
});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const dateFilter = (from, to) => {
  if (!from && !to) return {};
  const range = {};
  if (from) range.$gte = new Date(from);
  if (to) range.$lte = new Date(to);
  return { orderDate: range };
};

const server = new McpServer({ name: "mcp_server", version: "1.0.0" });

// ---------- STOCK ----------
server.tool(
  "get_stock_summary",
  "Overall inventory summary: total products, total units in stock, total stock value, out-of-stock count, low-stock count",
  {},
  async () => {
    const [s] = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalUnits: { $sum: "$quantity" },
          totalStockValue: { $sum: { $multiply: ["$price", "$quantity"] } },
          outOfStock: { $sum: { $cond: [{ $eq: ["$quantity", 0] }, 1, 0] } },
          lowStock: { $sum: { $cond: [{ $lt: ["$quantity", LOW_STOCK_LIMIT] }, 1, 0] } },
        },
      },
      { $project: { _id: 0 } },
    ]);
    return asText({ ...(s || {}), lowStockRule: `quantity < ${LOW_STOCK_LIMIT}` });
  }
);

server.tool(
  "get_low_stock_products",
  `Products with low stock (quantity below ${LOW_STOCK_LIMIT}), lowest first`,
  {},
  async () => {
    const items = await Product.find({ quantity: { $lt: LOW_STOCK_LIMIT } })
      .select("name productCode category price quantity")
      .sort({ quantity: 1 })
      .limit(50)
      .lean();
    return asText({ count: items.length, products: items });
  }
);

server.tool(
  "get_high_stock_products",
  "Products with high stock (quantity at or above minQuantity), highest first",
  { minQuantity: z.number().optional().describe(`Default ${DEFAULT_HIGH_STOCK}`) },
  async ({ minQuantity }) => {
    const min = minQuantity ?? DEFAULT_HIGH_STOCK;
    const items = await Product.find({ quantity: { $gte: min } })
      .select("name productCode category price quantity")
      .sort({ quantity: -1 })
      .limit(50)
      .lean();
    return asText({ minQuantity: min, count: items.length, products: items });
  }
);

server.tool(
  "search_products",
  "Find products by name, product code or category and show price and available quantity",
  { query: z.string().describe("Part of product name, code or category") },
  async ({ query }) => {
    const rx = new RegExp(escapeRegex(query), "i");
    const items = await Product.find({
      $or: [{ name: rx }, { productCode: rx }, { category: rx }],
    })
      .select("name productCode category price quantity description")
      .limit(20)
      .lean();
    return asText({ count: items.length, products: items });
  }
);

// ---------- CUSTOMERS ----------
// password is NEVER selected, so Gemini can never see it
server.tool(
  "search_customers",
  "Find customers by name, email or phone",
  { query: z.string() },
  async ({ query }) => {
    const rx = new RegExp(escapeRegex(query), "i");
    const items = await Customer.find({ $or: [{ name: rx }, { email: rx }, { phone: rx }] })
      .select("name email phone address createdAt")
      .limit(10)
      .lean();
    return asText({ count: items.length, customers: items });
  }
);

server.tool(
  "get_customer_orders",
  "Orders placed by one customer. Give the customer's name, email or phone",
  { customer: z.string().describe("Customer name, email or phone") },
  async ({ customer }) => {
    const rx = new RegExp(escapeRegex(customer), "i");
    const found = await Customer.find({ $or: [{ name: rx }, { email: rx }, { phone: rx }] })
      .select("name email")
      .limit(5)
      .lean();
    if (!found.length) return asText({ message: "No customer found" });

    const orders = await Order.find({ customer: { $in: found.map((c) => c._id) } })
      .populate("customer", "name email")
      .sort({ orderDate: -1 })
      .limit(20)
      .lean();
    return asText({ customersMatched: found, orders });
  }
);

// ---------- ORDERS ----------
server.tool(
  "get_orders_summary",
  "Count and total amount of orders grouped by status (Pending, Confirmed, Rejected, Delivered), optional date range",
  {
    from: z.string().optional().describe("ISO date, e.g. 2026-12-01"),
    to: z.string().optional().describe("ISO date, e.g. 2026-12-31"),
  },
  async ({ from, to }) => {
    const byStatus = await Order.aggregate([
      { $match: dateFilter(from, to) },
      { $group: { _id: "$status", count: { $sum: 1 }, totalAmount: { $sum: "$totalAmount" } } },
      { $project: { _id: 0, status: "$_id", count: 1, totalAmount: 1 } },
    ]);
    const totalOrders = byStatus.reduce((n, r) => n + r.count, 0);
    return asText({ totalOrders, byStatus });
  }
);

server.tool(
  "get_recent_orders",
  "Latest orders with customer name, amount and status. Optionally filter by status",
  {
    status: z.enum(["Pending", "Confirmed", "Rejected", "Delivered"]).optional(),
    limit: z.number().optional().describe("Default 10, max 30"),
  },
  async ({ status, limit }) => {
    const items = await Order.find(status ? { status } : {})
      .populate("customer", "name email")
      .sort({ orderDate: -1 })
      .limit(Math.min(limit ?? 10, 30))
      .lean();
    return asText({ count: items.length, orders: items });
  }
);

server.tool(
  "get_top_selling_products",
  "Products ordered the most, by total quantity in order items",
  { limit: z.number().optional().describe("Default 5") },
  async ({ limit }) => {
    const items = await OrderItem.aggregate([
      {
        $group: {
          _id: "$product",
          productName: { $first: "$productName" },
          totalQuantity: { $sum: "$quantity" },
          totalRevenue: { $sum: "$subtotal" },
        },
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: limit ?? 5 },
      { $project: { _id: 0, productName: 1, totalQuantity: 1, totalRevenue: 1 } },
    ]);
    return asText(items);
  }
);

// ---------- STOCK MOVEMENTS ----------
server.tool(
  "get_stock_movements",
  "Recent stock IN (received) and OUT (dispatched) movements, optionally only IN or OUT",
  {
    movementType: z.enum(["IN", "OUT"]).optional(),
    limit: z.number().optional().describe("Default 10, max 30"),
  },
  async ({ movementType, limit }) => {
    const items = await Inventory.find(movementType ? { movementType } : {})
      .populate("product", "name productCode")
      .sort({ movementDate: -1 })
      .limit(Math.min(limit ?? 10, 30))
      .lean();
    return asText({ count: items.length, movements: items });
  }
);

await server.connect(new StdioServerTransport());
console.error("mcp_server running");