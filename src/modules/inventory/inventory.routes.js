const express = require('express');
const router = express.Router();
const inventoryController = require('./inventory.controller');
const { validate } = require('../../middleware/validator');
const { restockSchema, movementQuerySchema } = require('./inventory.validator');

router.post('/restock', validate(restockSchema), inventoryController.restock);
router.get('/movements', validate(movementQuerySchema, 'query'), inventoryController.getMovements);
router.get('/alerts', inventoryController.getAlerts);

module.exports = router;
