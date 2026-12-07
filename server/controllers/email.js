
import Product from "../models/Product.js";
import nodemailer from "nodemailer";

// EMAIL SENDING FUNCTION
export const sendLowStockEmailNotification = async () => {

    const products = await Product.find({
        quantity: { $lt: 10 }
    }).sort({ quantity: 1 });

    if (products.length === 0) {
        return {
            sent: false,
            message: "No low stock products found."
        };
    }

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const productDetails = products.map((product, index) => `
        ${index + 1}. Product Name: ${product.name}
        Product Code: ${product.productCode}
        Category: ${product.category}
        Price: ${product.price}
        Available Quantity: ${product.quantity}
        Stock Status: LOW STOCK
    `).join("\n");

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: process.env.ADMIN_EMAIL,
        subject: "Inventory Management - Low Stock Alert",
        text: `
Hello Admin,

Low stock products found:

${productDetails}

Minimum Stock Threshold: 10
Total Low Stock Products: ${products.length}

Please arrange stock replenishment.

Regards,
Inventory Management System
        `
    });

    return {
        sent: true,
        totalLowStockProducts: products.length
    };
};

// MANUAL API CONTROLLER
export const sendLowStockEmail = async (req, res) => {
    try {
        const result = await sendLowStockEmailNotification();

        return res.status(200).json({
            success: true,
            message: result.sent
                ? "Low stock email sent successfully."
                : result.message,
            ...result
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
