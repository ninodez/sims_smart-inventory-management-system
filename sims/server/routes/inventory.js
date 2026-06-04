const express = require("express");
const Inventory = require("../models/Inventory");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth);

// GET /api/inventory
router.get("/", async (req, res) => {
  try {
    const items = await Inventory.find({ owner: req.userId }).sort({ createdAt: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Could not load inventory." });
  }
});

// POST /api/inventory
router.post("/", async (req, res) => {
  try {
    const { name, quantity, expiryDate, supplier, description, category } = req.body;
    if (!name || quantity == null || !expiryDate) {
      return res.status(400).json({ error: "Name, quantity and expiry date are required." });
    }
    const item = await Inventory.create({
      owner: req.userId,
      name: name.trim(),
      quantity: Number(quantity),
      expiryDate,
      supplier: supplier || "",
      description: description || "",
      category: category || "General",
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: "Could not add product." });
  }
});

// PUT /api/inventory/:id
router.put("/:id", async (req, res) => {
  try {
    const update = {};
    ["name", "quantity", "expiryDate", "supplier", "description", "category"].forEach((f) => {
      if (req.body[f] !== undefined) update[f] = req.body[f];
    });
    if (update.quantity !== undefined) update.quantity = Number(update.quantity);

    const item = await Inventory.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      update,
      { new: true }
    );
    if (!item) return res.status(404).json({ error: "Product not found." });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "Could not update product." });
  }
});

// DELETE /api/inventory/:id
router.delete("/:id", async (req, res) => {
  try {
    const item = await Inventory.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!item) return res.status(404).json({ error: "Product not found." });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Could not delete product." });
  }
});

module.exports = router;
