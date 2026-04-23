const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("node:path");

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, "../.env") });

const { connectDB } = require("./configure/db");

const app = express();

console.log("🚀 Starting server...");
console.log("📝 Env loaded - DB_USER:", process.env.DB_USER, "PORT:", process.env.PORT);

app.use(cors());
app.use(express.json());

// 🔥 Log every incoming request
app.use((req, res, next) => {
  console.log(`📩 ${req.method} ${req.url}`);
  next();
});

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/buses", require("./routes/busRoutes"));
app.use("/api/book", require("./routes/bookingRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

const PORT = process.env.PORT || 5000;

// 🔥 Start server properly
const startServer = async () => {
  try {
    console.log("🔌 Connecting to DB...");
    await connectDB();
    console.log("✅ DB Connected");

    app.listen(PORT, () => {
      console.log(`🔥 Server running on http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("❌ Server failed to start:", error);
    process.exit(1);
  }
};

startServer();