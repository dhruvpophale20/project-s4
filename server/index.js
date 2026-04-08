import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import rateLimit from "express-rate-limit";
import connectDB, { closeDB } from "./db.js";
import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";

// Load env vars
dotenv.config();

// Connect to MongoDB before starting Server
await connectDB();

const app = express();

// ─── Middleware ────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Rate Limiting: 100 requests per 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api", limiter);

// ─── Routes ────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api", eventRoutes);
app.use("/api", classRoutes);
app.use("/api", departmentRoutes);

// ─── Health Check ──────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Classroom Event Tracker API 🚀" });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────
app.use((req, res) => {
  console.log(`404: ${req.method} ${req.url}`);
  res.status(404).json({ error: "Route not found on server" });
});

// ─── Start Server ──────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🌐 Server running at http://localhost:${PORT}`);
});

/**
 * Handle OS signals to stop the server and close the database connection gracefully.
 */
const handleShutdown = async (signal) => {
  console.log(`📡 ${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    console.log("🛑 Server closed.");
    await closeDB();
    process.exit(0);
  });
};

process.on("SIGINT", () => handleShutdown("SIGINT"));
process.on("SIGTERM", () => handleShutdown("SIGTERM"));
