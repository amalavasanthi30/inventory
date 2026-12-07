
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer",
        required: true
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
   status: {
    type: String,
    enum: [
        "Pending",
        "Confirmed",
        "Rejected",
        "Delivered"
    ],
    default: "Pending"
},
    orderDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
