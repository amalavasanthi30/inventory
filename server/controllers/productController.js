
import Product from "../models/Product.js";

// CREATE PRODUCT
export const createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body);

        res.status(201).json({
            message: "Product created successfully",
            product
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET ALL PRODUCTS
export const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json({
            message: "Products fetched successfully",
            products
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET PRODUCT BY ID
export const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            product
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product updated successfully",
            product
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

//getLowStockProducts
export const getLowStockProducts = async (req, res) => {
    try {
        const products = await Product.find({
            quantity: { $lt: 10 }
        });

        if (products.length === 0) {
            return res.status(200).json({
                message: "All products have sufficient stock",
                alert: false,
                totalLowStockProducts: 0,
                products: []
            });
        }

        res.status(200).json({
            message: "Low stock alert! Some products need restocking.",
            alert: true,
            totalLowStockProducts: products.length,
            products
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

