const mongoose = require("mongoose");

const movementSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Inventory" },
    productName: { type: String, required: true },
    type: { type: String, enum: ["Stock In", "Stock Out"], required: true },
    quantity: { type: Number, required: true },
    date: { type: String, required: true },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movement", movementSchema);
