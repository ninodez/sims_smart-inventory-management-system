const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/inventory", require("./routes/inventory"));
app.use("/api/movements", require("./routes/movements"));

// Serve the frontend (HTML/CSS/JS in the project root)
const ROOT = path.join(__dirname, "..");
app.use(express.static(ROOT));

// Send the login page for the root URL
app.get("/", (req, res) => res.sendFile(path.join(ROOT, "index.html")));

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[SIMS] Server running at http://localhost:${PORT}`);
  });
});
