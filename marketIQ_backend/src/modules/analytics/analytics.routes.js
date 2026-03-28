const express = require('express');
const router = express.Router();
const analyticsController = require('./analytics.controller');
const { validate } = require('../../middleware/validator');
const {
  dashboardQuerySchema,
  profitLossQuerySchema,
  trendsQuerySchema,
  topProductsQuerySchema,
} = require('./analytics.validator');

router.get('/dashboard', validate(dashboardQuerySchema, 'query'), analyticsController.dashboard);
router.get('/profit-loss', validate(profitLossQuerySchema, 'query'), analyticsController.profitLoss);
router.get('/trends', validate(trendsQuerySchema, 'query'), analyticsController.trends);
router.get('/top-products', validate(topProductsQuerySchema, 'query'), analyticsController.topProducts);

module.exports = router;
