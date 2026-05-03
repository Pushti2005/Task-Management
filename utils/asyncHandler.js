/**
 * utils/asyncHandler.js
 *
 * A higher-order function (HOF) that wraps async route handlers
 * to automatically catch any rejected Promise and forward it to
 * Express's next(err) error-handling pipeline.
 *
 * Key Decision: Without this wrapper, an unhandled async error would
 * silently hang the request. This replaces repetitive try/catch blocks
 * in every controller, keeping controllers clean and DRY.
 *
 * Usage:
 *   router.get('/tasks', asyncHandler(async (req, res) => { ... }))
 */

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
