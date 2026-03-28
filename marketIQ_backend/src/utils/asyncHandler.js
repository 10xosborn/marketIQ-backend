/**
 * Async Handler — Eliminates try/catch in every route handler.
 * 
 * WHY? Express doesn't catch async errors by default. Without this wrapper,
 * an unhandled promise rejection in a route handler would crash the server
 * instead of flowing to our centralized error handler.
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { asyncHandler };
