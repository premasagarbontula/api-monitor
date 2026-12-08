import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";

const app = express();

// Security headers
app.use(helmet());

// Enable cross-origin requests
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }),
);

// Parse incoming JSON
app.use(express.json());

// Health check endpoint
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "APIWatch backend is running",
    timestamp: new Date().toISOString(),
  });
});

export default app;
