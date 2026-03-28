const { asyncHandler } = require('../../utils/asyncHandler');
const { ApiResponse } = require('../../utils/apiResponse');
const saleService = require('./sale.service');

const saleController = {
  record: asyncHandler(async (req, res) => {
    const sale = await saleService.recordSale(req.userId, req.body);
    ApiResponse.created(res, sale, 'Sale recorded successfully');
  }),

  getAll: asyncHandler(async (req, res) => {
    const { sales, pagination } = await saleService.getSales(req.userId, req.query);
    ApiResponse.paginated(res, sales, pagination, 'Sales retrieved');
  }),

  getById: asyncHandler(async (req, res) => {
    const sale = await saleService.getSaleById(req.userId, req.params.id);
    ApiResponse.success(res, sale, 'Sale retrieved');
  }),

  dailySummary: asyncHandler(async (req, res) => {
    const summary = await saleService.getDailySummary(req.userId, req.query.date);
    ApiResponse.success(res, summary, 'Daily summary retrieved');
  }),
};

module.exports = saleController;
