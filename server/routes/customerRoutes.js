
import express from "express";

import {
    registerCustomer,
    getAllCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer
} from "../controllers/customerController.js";

const router = express.Router();

// CUSTOMER REGISTRATION
router.post("/register", registerCustomer);

// GET ALL CUSTOMERS
router.get("/", getAllCustomers);

// GET CUSTOMER BY ID
router.get("/:id", getCustomerById);

// UPDATE CUSTOMER
router.put("/:id", updateCustomer);

// DELETE CUSTOMER
router.delete("/:id", deleteCustomer);

export default router;
