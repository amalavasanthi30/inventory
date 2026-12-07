
import Customer from "../models/Customer.js";

// CUSTOMER REGISTRATION
export const registerCustomer = async (req, res) => {
    try {
        const { name, email, phone, address, password } = req.body;

        const existingCustomer = await Customer.findOne({ email });

        if (existingCustomer) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const customer = await Customer.create({
            name,
            email,
            phone,
            address,
            password
        });

        res.status(201).json({
            message: "Customer registered successfully",
            customer: {
                _id: customer._id,
                name: customer.name,
                email: customer.email,
                phone: customer.phone,
                address: customer.address
            }
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET ALL CUSTOMERS
export const getAllCustomers = async (req, res) => {
    try {
        const customers = await Customer.find().select("-password");

        res.status(200).json({
            message: "Customers fetched successfully",
            customers
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET CUSTOMER BY ID
export const getCustomerById = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id)
            .select("-password");

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            customer
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE CUSTOMER
export const updateCustomer = async (req, res) => {
    try {
        const { password, ...updateData } = req.body;

        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).select("-password");

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer updated successfully",
            customer
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE CUSTOMER
export const deleteCustomer = async (req, res) => {
    try {
        const customer = await Customer.findByIdAndDelete(req.params.id);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
