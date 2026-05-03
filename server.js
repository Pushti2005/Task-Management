/**
 * server.js
 *
 * Application entry point.
 *
 * Key Decisions:
 *  - dotenv is loaded at the very top so env vars are available everywhere.
 *  - DB connection is awaited before app.listen() — this guarantees the
 *    server only accepts traffic once MongoDB is ready.
 *  - Error middleware is registered LAST (after all routes) because Express
 *    matches middleware in registration order.
 */

const express = require("express");
const dotenv = require("dotenv");

// Load environment variables from .env file BEFORE any other imports
// that might depend on them (e.g., connectDB reads MONGO_URI).
dotenv.config();

const connectDB = require("./config/db");
const taskRoutes = require("./routes/taskRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// ── App Initialisation ────────────────────────────────────────────────────────
const app = express();

// ── Built-in Middleware ───────────────────────────────────────────────────────
// Parse incoming JSON request bodies (replaces body-parser in Express 4.16+)
app.use(express.json());

// Parse URL-encoded form data (e.g., from HTML forms)
app.use(express.urlencoded({ extended: false }));

// ── Health Check ──────────────────────────────────────────────────────────────
// Simple endpoint to verify the server is running without touching the DB.
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "📝 Todo API is running",
    version: "1.0.0",
    endpoints: {
      tasks: "/api/tasks",
    },
  });
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use("/api/tasks", taskRoutes);

// ── Error Handling Middleware ─────────────────────────────────────────────────
// IMPORTANT: These must be registered AFTER all routes.
app.use(notFound);     // Handles 404s for unmatched routes
app.use(errorHandler); // Handles all thrown errors

// ── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Connect to MongoDB first, then start listening
  await connectDB();

  app.listen(PORT, () => {
    console.log(
      `🚀 Server running in ${process.env.NODE_ENV} mode on http://localhost:${PORT}`
    );
  });
};

startServer();

// Export app for testing (supertest needs the app instance, not the server)
module.exports = app;
