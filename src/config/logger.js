/**
 * Structured Logger (Winston)
 * 
 * WHY Winston over console.log? Structured JSON logging enables:
 * 1. Log aggregation tools (Datadog, Loki) can parse fields
 * 2. Log levels filter noise in production (no debug in prod)
 * 3. Timestamps for incident investigation
 * 4. File transport for persistence
 */
const winston = require('winston');
const path = require('path');

// Custom format for development: human-readable with colors
const devFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `${timestamp} [${level}]: ${message}${metaStr}`;
  })
);

// Production format: JSON for machine parsing
const prodFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const isProduction = process.env.NODE_ENV === 'production';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
  format: isProduction ? prodFormat : devFormat,
  defaultMeta: { service: 'marketiq-backend' },
  transports: [
    new winston.transports.Console(),
    // File transport for persistent logging
    new winston.transports.File({
      filename: path.join(__dirname, '..', '..', 'logs', 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB per file
      maxFiles: 3,
    }),
    new winston.transports.File({
      filename: path.join(__dirname, '..', '..', 'logs', 'combined.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ],
});

module.exports = logger;
