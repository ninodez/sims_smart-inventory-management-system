const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes("<username>")) {
    console.error(
      "\n[SIMS] MONGODB_URI is not set. Open the .env file and paste your\n" +
        "       MongoDB Atlas connection string. See README.md for help.\n"
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("[SIMS] Connected to MongoDB Atlas.");
  } catch (err) {
    console.error("[SIMS] Could not connect to MongoDB Atlas:");
    console.error("       " + err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
