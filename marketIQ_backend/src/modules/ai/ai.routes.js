const express = require('express');
const router = express.Router();
const aiController = require('./ai.controller');
const { validate } = require('../../middleware/validator');
const { aiLimiter } = require('../../middleware/rateLimiter');
const { productIdSchema, businessReportSchema, recommendationsQuerySchema } = require('./ai.validator');

// Apply AI-specific rate limiting to ALL AI routes
router.use(aiLimiter);

router.post('/demand-prediction', validate(productIdSchema), aiController.demandPrediction);
router.post('/price-recommendation', validate(productIdSchema), aiController.priceRecommendation);
router.post('/bulk-purchase', aiController.bulkPurchase);
router.post('/business-report', validate(businessReportSchema), aiController.businessReport);
router.get('/recommendations', validate(recommendationsQuerySchema, 'query'), aiController.getRecommendations);

module.exports = router;
