import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import connectDB from "./db.js";
import User from "./models/User.js";
import Vlog from "./models/Vlog.js";
import authRoutes from "./routes/authRoutes.js";
import vlogRoutes from "./routes/vlogRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/vlogs", vlogRoutes);

app.get("/api/health", async function handleHealthCheck(req, res) {
  try {
    const isConnected = mongoose.connection.readyState === 1;

    if (!isConnected) {
      return res.status(503).json({
        status: "error",
        database: "disconnected",
      });
    }

    const [usersCount, vlogsCount] = await Promise.all([
      User.countDocuments(),
      Vlog.countDocuments(),
    ]);

    return res.status(200).json({
      status: "ok",
      database: "connected",
      counts: {
        users: usersCount,
        vlogs: vlogsCount,
      },
    });
  } catch (error) {
    console.error("Health check error:", error.message);
    return res.status(500).json({
      status: "error",
      message: "Could not query database health",
    });
  }
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, function onListen() {
      console.log(`Vlog IT BackEnd listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start BackEnd:", error.message);
    process.exit(1);
  }
}

startServer();
