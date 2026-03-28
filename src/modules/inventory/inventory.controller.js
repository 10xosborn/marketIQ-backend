const { asyncHandler } = require('../../utils/asyncHandler');
const { ApiResponse } = require('../../utils/apiResponse');
const inventoryService = require('./inventory.service');

const inventoryController = {
  restock: asyncHandler(async (req, res) => {
    const result = await inventoryService.recordRestock(req.userId, req.body);
    ApiResponse.created(res, result, 'Restock recorded successfully');
  }),

  getMovements: asyncHandler(async (req, res) => {
    const { movements, pagination } = await inventoryService.getMovements(req.userId, req.query);
    ApiResponse.paginated(res, movements, pagination, 'Inventory movements retrieved');
  }),

  getAlerts: asyncHandler(async (req, res) => {
    const alerts = await inventoryService.getRestockAlerts(req.userId);
    ApiResponse.success(res, alerts, `${alerts.length} restock alert(s) found`);
  }),
};

module.exports = inventoryController;
