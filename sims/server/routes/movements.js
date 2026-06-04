const express = require("express");
const Inventory = require("../models/Inventory");
const Movement = require("../models/Movement");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth);

// GET /api/movements/recent?limit=5
router.get("/recent", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const movements = await Movement.find({ owner: req.userId })
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json(movements);
  } catch (err) {
    res.status(500).json({ error: "Could not load recent movements." });
  }
});

// GET /api/movements/stats
router.get("/stats", async (req, res) => {
  try {
    const movements = await Movement.find({ owner: req.userId });
    const stockIn = movements
      .filter((m) => m.type === "Stock In")
      .reduce((sum, m) => sum + m.quantity, 0);
    const stockOut = movements
      .filter((m) => m.type === "Stock Out")
      .reduce((sum, m) => sum + m.quantity, 0);
    res.json({ total: movements.length, stockIn, stockOut, movements });
  } catch (err) {
    res.status(500).json({ error: "Could not load stats." });
  }
});

// GET /api/movements
router.get("/", async (req, res) => {
  try {
    const movements = await Movement.find({ owner: req.userId }).sort({ createdAt: -1 });
    res.json(movements);
  } catch (err) {
    res.status(500).json({ error: "Could not load movements." });
  }
});

// POST /api/movements  -> records a Stock In/Out and adjusts inventory
router.post("/", async (req, res) => {
  try {
    const { productId, type, quantity, date, notes } = req.body;
    const qty = parseInt(quantity);

    if (!productId || !type || !qty || qty < 1) {
      return res.status(400).json({ error: "Please fill out all required fields." });
    }
    if (type !== "Stock In" && type !== "Stock Out") {
      return res.status(400).json({ error: "Invalid action type." });
    }

    const product = await Inventory.findOne({ _id: productId, owner: req.userId });
    if (!product) return res.status(404).json({ error: "Selected product not found." });

    if (type === "Stock Out") {
      if (product.quantity < qty) {
        return res.status(400).json({ error: `Insufficient stock! Only ${product.quantity} remaining.` });
      }
      product.quantity -= qty;
    } else {
      product.quantity += qty;
    }
    await product.save();

    const movement = await Movement.create({
      owner: req.userId,
      productId: product._id,
      productName: product.name,
      type,
      quantity: qty,
      date: date || new Date().toISOString().split("T")[0],
      notes: notes || "",
    });

    res.status(201).json({ movement, product });
  } catch (err) {
    res.status(500).json({ error: "Could not record movement." });
  }
});

module.exports = router;
