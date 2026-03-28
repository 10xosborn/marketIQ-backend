const express = require('express');
const router = express.Router();
const productController = require('./product.controller');
const { validate } = require('../../middleware/validator');
const { createProductSchema, updateProductSchema, productQuerySchema } = require('./product.validator');

router.post('/', validate(createProductSchema), productController.create);
router.get('/', validate(productQuerySchema, 'query'), productController.getAll);
router.get('/:id', productController.getById);
router.put('/:id', validate(updateProductSchema), productController.update);
router.delete('/:id', productController.delete);

module.exports = router;
