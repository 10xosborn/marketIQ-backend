/**
 * Custom Error Classes
 * 
 * WHY custom errors instead of generic Error? Each error type maps to a
 * specific HTTP status code and error format, so our centralized error
 * handler can produce consistent, informative API responses without
 * leaking internal details (stack traces, DB errors, etc.).
 */

class AppError extends Error {
  constructor(message, statusCode, errorCode = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true; // Distinguishes expected errors from bugs

    Error.captureStackTrace(this, this.constructor);
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

class ValidationError extends AppError {
  constructor(message = 'Validation failed', details = []) {
    super(message, 400, 'VALIDATION_ERROR');
    this.details = details; // Array of field-level validation errors
  }
}

class AIServiceError extends AppError {
  constructor(message = 'AI service temporarily unavailable') {
    super(message, 503, 'AI_SERVICE_UNAVAILABLE');
  }
}

class RateLimitError extends AppError {
  constructor(message = 'Too many requests. Please try again later.') {
    super(message, 429, 'RATE_LIMIT_EXCEEDED');
  }
}

class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, 409, 'CONFLICT');
  }
}

module.exports = {
  AppError,
  NotFoundError,
  ValidationError,
  AIServiceError,
  RateLimitError,
  ConflictError,
};
