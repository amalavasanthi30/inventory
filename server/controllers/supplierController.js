
import Supplier from "../models/Supplier.js";

// CREATE SUPPLIER
export const createSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.create(req.body);

        res.status(201).json({
            message: "Supplier created successfully",
            supplier
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET ALL SUPPLIERS
export const getAllSuppliers = async (req, res) => {
    try {
        const suppliers = await Supplier.find();

        res.status(200).json({
            message: "Suppliers fetched successfully",
            suppliers
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET SUPPLIER BY ID
export const getSupplierById = async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.status(200).json({
            supplier
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE SUPPLIER
export const updateSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!supplier) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.status(200).json({
            message: "Supplier updated successfully",
            supplier
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE SUPPLIER
export const deleteSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findByIdAndDelete(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.status(200).json({
            message: "Supplier deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
