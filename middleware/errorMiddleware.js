/**
 * middleware/errorMiddleware.js
 *
 * Centralised error-handling middleware for Express.
 *
 * Key Decision: Express identifies error-handling middleware by its
 * 4-argument signature (err, req, res, next). Centralising error
 * responses here means controllers never need to manually set status
 * codes or format error JSON — they just throw or call next(err).
 *
 * Two handlers are provided:
 *   1. notFound  – catches any request that falls through all routes (404)
 *   2. errorHandler – formats and returns all application errors as JSON
 */

/**
 * 404 Not Found Handler
 * Triggered when no route matches the incoming request.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error); // Forward to the main error handler below
};

/**
 * Global Error Handler
 * Handles all errors passed via next(err) or thrown in async handlers.
 */
const errorHandler = (err, req, res, next) => {
  // Mongoose sometimes throws a 200 even on errors; default to 500
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // Handle Mongoose CastError (invalid ObjectId format)
  if (err.name === "CastError" && err.kind === "ObjectId") {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID format",
    });
  }

  // Handle Mongoose ValidationError (schema-level validation failures)
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(". "),
    });
  }

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    // Show stack trace only during development to avoid leaking internals
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
