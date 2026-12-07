
import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema({
    supplierName: {
        type: String,
        required: true,
        trim: true
    },
    contactPerson: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

const Supplier = mongoose.model("Supplier", supplierSchema);

export default Supplier;
