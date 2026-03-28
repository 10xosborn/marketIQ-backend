const { asyncHandler } = require('../../utils/asyncHandler');
const { ApiResponse } = require('../../utils/apiResponse');
const aiService = require('./ai.service');

const aiController = {
  /**
   * POST /api/v1/ai/demand-prediction
   * Get AI-powered demand forecast for a specific product.
   */
  demandPrediction: asyncHandler(async (req, res) => {
    const { productId } = req.body;
    const prediction = await aiService.getDemandPrediction(req.userId, productId);
    ApiResponse.success(res, prediction, 'Demand prediction generated');
  }),

  /**
   * POST /api/v1/ai/price-recommendation
   * Get optimal pricing suggestion for a product.
   */
  priceRecommendation: asyncHandler(async (req, res) => {
    const { productId } = req.body;
    const recommendation = await aiService.getPriceRecommendation(req.userId, productId);
    ApiResponse.success(res, recommendation, 'Price recommendation generated');
  }),

  /**
   * POST /api/v1/ai/bulk-purchase
   * Get bulk purchase opportunities across all products.
   */
  bulkPurchase: asyncHandler(async (req, res) => {
    const recommendation = await aiService.getBulkPurchaseRecommendation(req.userId);
    ApiResponse.success(res, recommendation, 'Bulk purchase recommendations generated');
  }),

  /**
   * POST /api/v1/ai/business-report
   * Generate a comprehensive business credibility report.
   */
  businessReport: asyncHandler(async (req, res) => {
    const { periodDays } = req.body;
    const report = await aiService.generateBusinessReport(req.userId, periodDays);
    ApiResponse.created(res, report, 'Business credibility report generated');
  }),

  /**
   * GET /api/v1/ai/recommendations
   * List past AI recommendations.
   */
  getRecommendations: asyncHandler(async (req, res) => {
    const recommendations = await aiService.getRecommendations(req.userId, req.query);
    ApiResponse.success(res, recommendations, 'Recommendations retrieved');
  }),
};

module.exports = aiController;
