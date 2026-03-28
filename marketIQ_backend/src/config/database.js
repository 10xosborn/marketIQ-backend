/**
 * Database Connection Module
 * 
 * WHY retry logic? MongoDB Atlas connections can be flaky during cold starts
 * or network transitions. For a hackathon demo, we can't afford to fail on
 * first attempt — retries give us resilience without added complexity.
 */
const mongoose = require('mongoose');
const { config } = require('./index');
const logger = require('./logger');

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

async function connectDatabase(retryCount = 0) {
  try {
    const conn = await mongoose.connect(config.database.uri, {
      // Mongoose 8 has sensible defaults; these are explicit for documentation
      maxPoolSize: 10, // Connection pooling — sufficient for hackathon scale
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    logger.info(`MongoDB connected: ${conn.connection.host}`, {
      database: conn.connection.name,
      readyState: conn.connection.readyState,
    });

    // Handle connection events for observability
    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error', { error: err.message });
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected. Attempting reconnection...');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected successfully');
    });

    return conn;
  } catch (error) {
    if (retryCount < MAX_RETRIES) {
      logger.warn(
        `MongoDB connection failed. Retrying (${retryCount + 1}/${MAX_RETRIES})...`,
        { error: error.message }
      );
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      return connectDatabase(retryCount + 1);
    }

    logger.error('MongoDB connection failed after maximum retries', {
      error: error.message,
      maxRetries: MAX_RETRIES,
    });
    throw error;
  }
}

/**
 * Graceful disconnect — called during server shutdown to drain connections
 * cleanly rather than leaving orphaned connections on the server.
 */
async function disconnectDatabase() {
  try {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed gracefully');
  } catch (error) {
    logger.error('Error closing MongoDB connection', { error: error.message });
    throw error;
  }
}

module.exports = { connectDatabase, disconnectDatabase };
