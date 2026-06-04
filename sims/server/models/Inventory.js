const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    expiryDate: { type: String, required: true },
    supplier: { type: String, default: "" },
    description: { type: String, default: "" },
    category: { type: String, default: "General" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Inventory", inventorySchema);
