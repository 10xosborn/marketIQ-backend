/**
 * Configuration Module — Single source of truth for all env vars.
 * 
 * WHY validate on startup? We fail fast if a required config is missing,
 * rather than discovering it at runtime when a user hits an endpoint.
 * This is critical for hackathon demos — no surprises during judging.
 */
const dotenv = require('dotenv');
const path = require('path');

// Load .env from project root
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const config = {
  server: {
    port: parseInt(process.env.PORT, 10) || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    isProduction: process.env.NODE_ENV === 'production',
  },
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/marketiq',
  },
  ai: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    model: process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-20241022',
    // WHY separate availability check? We want MarketIQ to work even without
    // an API key — the basic profit/loss features are still valuable.
    isAvailable: Boolean(process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'sk-ant-your-api-key-here'),
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
    aiWindowMs: parseInt(process.env.AI_RATE_LIMIT_WINDOW_MS, 10) || 60 * 60 * 1000, // 1 hour
    aiMax: parseInt(process.env.AI_RATE_LIMIT_MAX, 10) || 10,
  },
  cors: {
    // Support comma-separated origins (e.g. "http://localhost:3000,http://localhost:3001")
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
      : ['http://localhost:3000'],
  },
  logging: {
    level: process.env.LOG_LEVEL || 'debug',
  },
};

/**
 * Validate critical configuration on startup.
 * Non-critical configs (like AI key) log warnings instead of throwing.
 */
function validateConfig() {
  const errors = [];
  const warnings = [];

  if (!config.database.uri) {
    errors.push('MONGODB_URI is required');
  }

  if (!config.ai.isAvailable) {
    warnings.push(
      'ANTHROPIC_API_KEY is not set or is placeholder. AI features will use fallback calculations.'
    );
  }

  if (config.server.isProduction && !config.ai.apiKey) {
    warnings.push('Running in production without ANTHROPIC_API_KEY');
  }

  return { errors, warnings };
}

module.exports = { config, validateConfig };
