/**
 * Rate Limiting Configuration
 * 
 * WHY two separate limiters? AI endpoints call the Claude API which costs
 * money per request. Without a separate, stricter limiter on AI routes,
 * a single user could exhaust our API budget in minutes. The general
 * limiter protects against DDoS; the AI limiter protects our wallet.
 */
const rateLimit = require('express-rate-limit');
const { config } = require('../config/index');

/**
 * General rate limiter — applied to all API routes.
 * 100 requests per 15-minute window per IP.
 */
const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please try again later.',
    },
  },
  // WHY skip successful requests in some setups? For hackathon, we count all.
  // In production, you might skip OPTIONS preflight requests.
  skip: (req) => req.method === 'OPTIONS',
});

/**
 * AI-specific rate limiter — applied only to /api/v1/ai/* routes.
 * 10 requests per hour per IP — much stricter to control Claude API costs.
 */
const aiLimiter = rateLimit({
  windowMs: config.rateLimit.aiWindowMs,
  max: config.rateLimit.aiMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'AI_RATE_LIMIT_EXCEEDED',
      message: 'AI recommendation limit reached. Please try again later. You can make 10 AI requests per hour.',
    },
  },
  keyGenerator: (req) => {
    // Rate limit by userId (dummy user) rather than IP, so the limit
    // is per-user not per-IP. Relevant when multiple users share an IP.
    return req.userId?.toString() || req.ip;
  },
});

module.exports = { generalLimiter, aiLimiter };
