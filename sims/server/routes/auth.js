const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

function signToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function isStrongPassword(password) {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  );
}

// POST /api/auth/signup
router.post("/signup", async (req, res) => {
  try {
    const username = (req.body.username || "").trim();
    const password = req.body.password || "";

    if (!username || !password) {
      return res.status(400).json({ error: "Please fill in both username and password." });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        error:
          "Password must be at least 8 characters and include uppercase, lowercase, and a special character.",
      });
    }

    const exists = await User.findOne({ username: new RegExp(`^${username}$`, "i") });
    if (exists) {
      return res.status(409).json({ error: "Username already taken." });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hash });

    res.status(201).json({ token: signToken(user), username: user.username });
  } catch (err) {
    res.status(500).json({ error: "Server error during signup." });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const username = (req.body.username || "").trim();
    const password = req.body.password || "";

    const user = await User.findOne({ username: new RegExp(`^${username}$`, "i") });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    res.json({ token: signToken(user), username: user.username });
  } catch (err) {
    res.status(500).json({ error: "Server error during login." });
  }
});

// PUT /api/auth/profile  (update username and/or password)
router.put("/profile", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    const username = (req.body.username || "").trim();
    const password = req.body.password || "";

    if (username && username.toLowerCase() !== user.username.toLowerCase()) {
      const exists = await User.findOne({ username: new RegExp(`^${username}$`, "i") });
      if (exists) return res.status(409).json({ error: "Username already taken." });
      user.username = username;
    }

    if (password) {
      if (!isStrongPassword(password)) {
        return res.status(400).json({
          error:
            "Password must be at least 8 characters and include uppercase, lowercase, and a special character.",
        });
      }
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();
    res.json({ username: user.username });
  } catch (err) {
    res.status(500).json({ error: "Server error updating profile." });
  }
});

module.exports = router;
