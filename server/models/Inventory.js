
import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    supplier: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Supplier",
        default: null
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        default: null
    },
    orderItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "OrderItem",
        default: null
    },
    movementType: {
        type: String,
        enum: ["IN", "OUT"],
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    notes: {
        type: String,
        default: ""
    },
    movementDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const Inventory = mongoose.model("Inventory", inventorySchema);

export default Inventory;
