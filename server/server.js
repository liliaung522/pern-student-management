
import "dotenv/config";
import express from "express";
import cors from "cors";
import studentsRouter from "./routes/students.js";
import { pool } from "./db/pool.js";

const app = express();

// ========================================
// CONFIGURATION
// ========================================

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

// Configure allowed frontend origins.
// CLIENT_URL supports multiple comma-separated URLs.
const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

console.log("Starting PERN Student Management API...");
console.log("Environment:", NODE_ENV);
console.log("Allowed frontend origins:", allowedOrigins);

// ========================================
// CORS CONFIGURATION
// ========================================

const corsOptions = {
  origin(origin, callback) {
    // Allow requests without an Origin header (Postman, curl).
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/$/, "");

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    console.warn("Blocked CORS request from:", origin);

    return callback(
      new Error(`CORS blocked this origin: ${origin}`)
    );
  },

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  allowedHeaders: ["Content-Type", "Authorization"],

  credentials: false,

  optionsSuccessStatus: 204,
};

// Apply CORS before routes.
app.use(cors(corsOptions));

// Explicitly handle preflight requests.
app.options(/.*/, cors(corsOptions));

// ========================================
// BODY PARSING
// ========================================

app.use(express.json({ limit: "10kb" }));

app.use(express.urlencoded({
  extended: true,
  limit: "10kb",
}));

// ========================================
// REQUEST LOGGER
// ========================================

app.use((req, res, next) => {
  console.log(
    `${new Date().toISOString()} ${req.method} ${req.originalUrl}`
  );

  next();
});

// ========================================
// ROOT ROUTE
// ========================================

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "PERN Student Management API is running.",
    environment: NODE_ENV,
    endpoints: {
      health: "/api/health",
      students: "/api/students",
    },
  });
});

// ========================================
// HEALTH CHECK
// ========================================

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");

    return res.status(200).json({
      success: true,
      status: "healthy",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    return res.status(503).json({
      success: false,
      status: "unhealthy",
      database: "disconnected",
      message: "Database connection failed.",
    });
  }
});

// ========================================
// STUDENTS API ROUTES
// ========================================

app.use("/api/students", studentsRouter);

// ========================================
// 404 NOT FOUND HANDLER
// ========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
    path: req.originalUrl,
    method: req.method,
  });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((error, _req, res, _next) => {
  console.error("API ERROR:", {
    message: error.message,
    stack: NODE_ENV === "development" ? error.stack : undefined,
  });

  // Handle malformed JSON.
  if (
    error instanceof SyntaxError &&
    error.status === 400 &&
    "body" in error
  ) {
    return res.status(400).json({
      success: false,
      error: "Invalid JSON request body.",
    });
  }

  // Handle CORS errors separately.
  if (error.message?.startsWith("CORS blocked")) {
    return res.status(403).json({
      success: false,
      error: "Origin not allowed by CORS policy.",
    });
  }

  return res.status(500).json({
    success: false,
    error: "An unexpected server error occurred.",
    ...(NODE_ENV === "development" && {
      details: error.message,
    }),
  });
});

// ========================================
// START SERVER
// ========================================

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log("------------------------------------");
  console.log(`API server running on port ${PORT}`);
  console.log(`Environment: ${NODE_ENV}`);
  console.log(`Health check: /api/health`);
  console.log("------------------------------------");
});

// ========================================
// GRACEFUL SHUTDOWN
// ========================================

const shutdown = (signal) => {
  console.log(`${signal} received. Shutting down...`);

  server.close(async () => {
    try {
      await pool.end();
      console.log("PostgreSQL pool closed.");
      process.exit(0);
    } catch (error) {
      console.error("Error closing PostgreSQL pool:", error);
      process.exit(1);
    }
  });

  setTimeout(() => {
    console.error("Forced shutdown after timeout.");
    process.exit(1);
  }, 10000).unref();
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
