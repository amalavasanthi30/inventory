import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Customer from "../models/Customer.js";

// Checks the token in:  Authorization: Bearer <token>
// Works for both admins (User model) and customers (Customer model).
// After this runs:  req.user = the account,  req.role = "Admin" | "Customer"
export const protect = async (req, res, next) => {
    try {
        const header = req.headers.authorization;

        if (!header || !header.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Not authorized, token missing"
            });
        }

        const token = header.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const isCustomer = decoded.role === "Customer";
        const account = isCustomer
            ? await Customer.findById(decoded.id).select("-password")
            : await User.findById(decoded.id).select("-password");

        if (!account) {
            return res.status(401).json({
                message: "Not authorized, user not found"
            });
        }

        req.user = account;
        req.role = isCustomer ? "Customer" : "Admin";
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Not authorized, token invalid or expired"
        });
    }
};

// Only admins can pass
export const adminOnly = (req, res, next) => {
    if (req.role === "Admin") return next();
    return res.status(403).json({ message: "Admin access only" });
};

// Only customers can pass
export const customerOnly = (req, res, next) => {
    if (req.role === "Customer") return next();
    return res.status(403).json({ message: "Customer access only" });
};

// Admins can do everything; customers can only READ products (not low-stock)
export const adminOrReadOnly = (req, res, next) => {
    if (req.role === "Admin") return next();
    if (req.method === "GET" && !req.path.startsWith("/low-stock")) return next();
    return res.status(403).json({ message: "Admin access only" });
};
