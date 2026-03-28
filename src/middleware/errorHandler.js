/**
 * Centralized Error Handling Middleware
 * 
 * WHY centralized? Instead of try/catch in every route, all errors
 * bubble here. This guarantees:
 * 1. Consistent error response format across ALL endpoints
 * 2. No internal details leak to clients (no stack traces in prod)
 * 3. All errors are logged with correlation context
 * 4. Mongoose-specific errors get proper HTTP status codes
 */
const logger = require('../config/logger');
const { config } = require('../config/index');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Default values
  let statusCode = err.statusCode || 500;
  let errorCode = err.errorCode || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected error occurred';
  let details = err.details || undefined;

  // Mongoose validation error → 400
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
      value: e.value,
    }));
  }

  // Mongoose duplicate key error → 409
  if (err.code === 11000) {
    statusCode = 409;
    errorCode = 'DUPLICATE_KEY';
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists`;
  }

  // Mongoose cast error (invalid ObjectId, etc.) → 400
  if (err.name === 'CastError') {
    statusCode = 400;
    errorCode = 'INVALID_ID';
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Log the error — always log full details server-side
  const logPayload = {
    errorCode,
    statusCode,
    path: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userId: req.userId?.toString(),
  };

  if (statusCode >= 500) {
    // Server errors get full stack trace in logs
    logger.error(message, { ...logPayload, stack: err.stack });
  } else {
    // Client errors get message only (less noise)
    logger.warn(message, logPayload);
  }

  // Build response — NEVER expose stack traces to clients
  const response = {
    success: false,
    error: {
      code: errorCode,
      message: config.server.isProduction && statusCode >= 500
        ? 'An unexpected error occurred'
        : message,
    },
  };

  if (details) {
    response.error.details = details;
  }

  // Include stack trace only in development for debugging
  if (!config.server.isProduction && err.stack) {
    response.error.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

module.exports = { errorHandler };
