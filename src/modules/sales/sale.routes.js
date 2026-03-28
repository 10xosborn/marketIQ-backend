const express = require('express');
const router = express.Router();
const saleController = require('./sale.controller');
const { validate } = require('../../middleware/validator');
const { recordSaleSchema, saleQuerySchema, dailySummaryQuerySchema } = require('./sale.validator');

router.post('/', validate(recordSaleSchema), saleController.record);
router.get('/daily-summary', validate(dailySummaryQuerySchema, 'query'), saleController.dailySummary);
router.get('/', validate(saleQuerySchema, 'query'), saleController.getAll);
router.get('/:id', saleController.getById);

module.exports = router;
