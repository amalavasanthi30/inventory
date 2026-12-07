
import User from "../models/User.js";

// CREATE ADMIN
export const createAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const admin = await User.create({
            name,
            email,
            password,
            role: "Admin"
        });

        res.status(201).json({
            message: "Admin created successfully",
            admin: {
                _id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET ALL ADMINS
export const getAllAdmins = async (req, res) => {
    try {
        const admins = await User.find().select("-password");

        res.status(200).json({
            message: "Admins fetched successfully",
            admins
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET ADMIN BY ID
export const getAdminById = async (req, res) => {
    try {
        const admin = await User.findById(req.params.id)
            .select("-password");

        if (!admin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }

        res.status(200).json({
            admin
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE ADMIN
export const updateAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const admin = await User.findById(req.params.id);

        if (!admin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }

        if (name !== undefined) admin.name = name;
        if (email !== undefined) admin.email = email;
        if (password) admin.password = password;

        await admin.save();

        res.status(200).json({
            message: "Admin updated successfully",
            admin: {
                _id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE ADMIN
export const deleteAdmin = async (req, res) => {
    try {
        const admin = await User.findByIdAndDelete(req.params.id);

        if (!admin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }

        res.status(200).json({
            message: "Admin deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
