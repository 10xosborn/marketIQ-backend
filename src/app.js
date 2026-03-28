const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const { config } = require('./config/index');
const { requestLogger } = require('./middleware/requestLogger');
const { authMiddleware } = require('./middleware/auth');
const { generalLimiter } = require('./middleware/rateLimiter');
const { errorHandler } = require('./middleware/errorHandler');

// Route imports
const userRoutes = require('./modules/users/user.routes');
const productRoutes = require('./modules/products/product.routes');
const saleRoutes = require('./modules/sales/sale.routes');
const inventoryRoutes = require('./modules/inventory/inventory.routes');
const analyticsRoutes = require('./modules/analytics/analytics.routes');
const aiRoutes = require('./modules/ai/ai.routes');

const app = express();

// ── 1. Security Headers ────────────────────────────────────
app.use(helmet());

// ── 2. CORS ────────────────────────────────────────────────
app.use(cors({
  origin: config.cors.origin,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400, // Cache preflight for 24h
}));

// ── 3. Compression ─────────────────────────────────────────
app.use(compression());

// ── 4. Rate Limiting ────────────────────────────────────────
app.use('/api/', generalLimiter);

// ── 5. Body Parsing ────────────────────────────────────────
app.use(express.json({ limit: '10kb' })); // Limit body size to prevent abuse
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ── 6. Input Sanitization (NoSQL Injection Prevention) ──────
app.use(mongoSanitize());

// ── 7. HTTP Parameter Pollution Protection ──────────────────
app.use(hpp());

// ── 8. Request Logging ──────────────────────────────────────
app.use(requestLogger);

// ── Health Check (no auth required) ──────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MarketIQ API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    ai: {
      available: config.ai.isAvailable,
      model: config.ai.isAvailable ? config.ai.model : 'not_configured',
    },
  });
});

// ── API Info ──────────────────────────────────────────────────
app.get('/api/v1', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to MarketIQ API',
    version: '1.0.0',
    description: 'Micro-Business Intelligence Platform for Ghana\'s informal traders',
    endpoints: {
      health: 'GET /health',
      users: '/api/v1/users',
      products: '/api/v1/products',
      sales: '/api/v1/sales',
      inventory: '/api/v1/inventory',
      analytics: '/api/v1/analytics',
      ai: '/api/v1/ai',
    },
  });
});

// ── 9. Authentication ────────────────────────────────────────
// Apply auth to all /api routes
app.use('/api/v1', authMiddleware);

// ── 10. Routes ────────────────────────────────────────────────
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/sales', saleRoutes);
app.use('/api/v1/inventory', inventoryRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/ai', aiRoutes);

// ── 11. 404 Handler ──────────────────────────────────────────
app.all('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Cannot ${req.method} ${req.originalUrl}`,
    },
  });
});

// ── 12. Error Handler (MUST be last) ─────────────────────────
app.use(errorHandler);

module.exports = app;
