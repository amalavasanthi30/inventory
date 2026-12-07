import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Customer from "../models/Customer.js";

// LOGIN (same page for admin and customer)
// Looks for an admin first, then a customer, with the same email + password.
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const cleanEmail = email.toLowerCase().trim();

        let account = await User.findOne({ email: cleanEmail });
        let role = "Admin";

        if (!account) {
            account = await Customer.findOne({ email: cleanEmail });
            role = "Customer";
        }

        // Same message for wrong email and wrong password (do not reveal which one is wrong)
        const isMatch = account ? await bcrypt.compare(password, account.password) : false;

        if (!isMatch) {
            return res.status(401).json({
                message: "Unauthorized: Invalid email or password"
            });
        }

        // No expiry (as requested for this project)
        const token = jwt.sign(
            { id: account._id, role },
            process.env.JWT_SECRET
        );

        const profile = {
            _id: account._id,
            name: account.name,
            email: account.email,
            role
        };

        if (role === "Customer") {
            profile.phone = account.phone;
            profile.address = account.address;
        }

        res.status(200).json({
            message: "Login successful",
            token,
            role,
            user: profile,
            admin: profile   // kept so older code that reads `admin` still works
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
