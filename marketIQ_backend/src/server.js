/**
 * Server Entry Point
 * 
 * Responsibilities:
 * 1. Validate configuration on startup
 * 2. Connect to MongoDB
 * 3. Start HTTP server
 * 4. Handle graceful shutdown (SIGTERM, SIGINT)
 * 
 * WHY graceful shutdown? Without it, a deployment restart could kill
 * in-flight requests and leave database connections orphaned.
 */
const app = require('./app');
const { config, validateConfig } = require('./config/index');
const { connectDatabase, disconnectDatabase } = require('./config/database');
const logger = require('./config/logger');
const aiCache = require('./modules/ai/ai.cache');

async function startServer() {
  // ── Step 1: Validate Configuration ─────────────────────────
  const { errors, warnings } = validateConfig();

  if (errors.length > 0) {
    errors.forEach((err) => logger.error(`Config Error: ${err}`));
    process.exit(1);
  }

  warnings.forEach((warn) => logger.warn(`Config Warning: ${warn}`));

  // ── Step 2: Connect to MongoDB ─────────────────────────────
  try {
    await connectDatabase();
  } catch (error) {
    logger.error('Failed to connect to MongoDB. Exiting.', { error: error.message });
    process.exit(1);
  }

  // ── Step 3: Start HTTP Server ──────────────────────────────
  const server = app.listen(config.server.port, () => {
    logger.info(`
╔══════════════════════════════════════════════════════╗
║         MarketIQ Backend Server Started              ║
╠══════════════════════════════════════════════════════╣
║  Port:        ${String(config.server.port).padEnd(38)}║
║  Environment: ${config.server.nodeEnv.padEnd(38)}║
║  AI Status:   ${(config.ai.isAvailable ? 'Claude AI Connected' : 'AI Fallback Mode').padEnd(38)}║
║  API URL:     http://localhost:${config.server.port}/api/v1${' '.repeat(14)}║
╚══════════════════════════════════════════════════════╝
    `);
  });

  // ── Step 4: Graceful Shutdown 
  const shutdown = async (signal) => {
    logger.info(`${signal} received. Starting graceful shutdown...`);

    // Stop accepting new connections
    server.close(async () => {
      logger.info('HTTP server closed');

      try {
        // Drain database connections
        await disconnectDatabase();
        // Clear AI cache
        aiCache.destroy();

        logger.info('Graceful shutdown complete');
        process.exit(0);
      } catch (error) {
        logger.error('Error during shutdown', { error: error.message });
        process.exit(1);
      }
    });

    // Force exit if graceful shutdown takes too long (10s timeout)
    setTimeout(() => {
      logger.error('Forceful shutdown: timeout exceeded');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Handle uncaught exceptions — log and exit
  process.on('uncaughtException', (error) => {
    logger.error('UNCAUGHT EXCEPTION', { error: error.message, stack: error.stack });
    process.exit(1);
  });

  process.on('unhandledRejection', (reason) => {
    logger.error('UNHANDLED REJECTION', { reason: reason?.message || reason });
    process.exit(1);
  });
}

startServer();
