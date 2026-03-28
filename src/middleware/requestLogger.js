/**
 * Request Logger Middleware
 * 
 * Uses Morgan for HTTP request logging, piped through Winston
 * for consistent log formatting across the application.
 */
const morgan = require('morgan');
const logger = require('../config/logger');

// Create a stream object for Morgan to pipe through Winston
const stream = {
  write: (message) => {
    // Morgan adds a newline; trim it for clean logs
    logger.http(message.trim());
  },
};

// Use 'combined' format in production for full access logs,
// 'dev' format in development for human-readable output
const requestLogger = morgan(
  process.env.NODE_ENV === 'production' ? 'combined' : 'dev',
  { stream }
);

module.exports = { requestLogger };
