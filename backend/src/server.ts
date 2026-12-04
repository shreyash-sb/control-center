import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "./config/db";

// Routes
import authRoutes from "./routes/auth";
import projectRoutes from "./routes/projects";
import statsRoutes from "./routes/stats";
import activityRoutes from "./routes/activity";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

const defaultAllowedOrigins = [
  "https://control-center-khaki-six.vercel.app",
];

const envOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",")
      .map((o) => o.trim().replace(/\/+$/, ""))
      .filter(Boolean)
  : [];

const allowedOrigins = Array.from(new Set([...defaultAllowedOrigins, ...envOrigins]));

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin ? origin.replace(/\/+$/, "") : "";
      if (
        !origin ||
        allowedOrigins.includes(normalizedOrigin) ||
        normalizedOrigin.includes("localhost") ||
        normalizedOrigin.includes("127.0.0.1") ||
        /^https:\/\/control-center[a-z0-9-]*\.vercel\.app$/i.test(normalizedOrigin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS policy"));
    },
    credentials: true,
  })
);
app.use(express.json());

function formatUptime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const hrs = Math.floor(mins / 60);
  if (hrs > 0) return `${hrs}h ${mins % 60}m`;
  if (mins > 0) return `${mins}m ${Math.floor(seconds % 60)}s`;
  return `${Math.floor(seconds)}s`;
}

// Root API status endpoint (minimal JSON like standard production APIs)
app.get("/", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.json({
    service: "Project Control Center API",
    status: dbReady ? "ok" : "degraded",
    database: dbReady ? "connected" : "disconnected",
    uptime: formatUptime(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// API health endpoint
app.get(["/api/health", "/health"], (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.json({
    status: "ok",
    service: "Project Control Center API",
    database: dbReady ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

// Register feature routes (mounted with and without /api prefix for deployment resilience)
app.use(["/api/auth", "/auth"], authRoutes);
app.use(["/api/projects", "/projects"], projectRoutes);
app.use(["/api/stats", "/stats"], statsRoutes);
app.use(["/api/activity", "/activity"], activityRoutes);

// Friendly 404 for unknown endpoints
app.use((_req, res) => {
  res.status(404).json({ error: "That endpoint was not found." });
});

// Error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Something went wrong on the server. Please try again.",
  });
});

async function startServer() {
  await connectDB();
  app.listen(port, () => {
    console.log(`🚀 Project Control Center Backend running at http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal startup error:", err);
  process.exit(1);
});
