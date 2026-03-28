const { asyncHandler } = require('../../utils/asyncHandler');
const { ApiResponse } = require('../../utils/apiResponse');
const analyticsService = require('./analytics.service');

const analyticsController = {
  dashboard: asyncHandler(async (req, res) => {
    const dashboard = await analyticsService.getDashboard(req.userId, req.query);
    ApiResponse.success(res, dashboard, 'Dashboard data retrieved');
  }),

  profitLoss: asyncHandler(async (req, res) => {
    const data = await analyticsService.getProfitLoss(req.userId, req.query);
    ApiResponse.success(res, data, 'Profit/loss data retrieved');
  }),

  trends: asyncHandler(async (req, res) => {
    const data = await analyticsService.getTrends(req.userId, req.query);
    ApiResponse.success(res, data, 'Trend data retrieved');
  }),

  topProducts: asyncHandler(async (req, res) => {
    const data = await analyticsService.getTopProducts(req.userId, req.query);
    ApiResponse.success(res, data, 'Top products retrieved');
  }),
};

module.exports = analyticsController;
