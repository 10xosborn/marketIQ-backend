const { asyncHandler } = require('../../utils/asyncHandler');
const { ApiResponse } = require('../../utils/apiResponse');
const productService = require('./product.service');

const productController = {
  create: asyncHandler(async (req, res) => {
    const product = await productService.createProduct(req.userId, req.body);
    ApiResponse.created(res, product, 'Product added successfully');
  }),

  getAll: asyncHandler(async (req, res) => {
    const { products, pagination } = await productService.getProducts(req.userId, req.query);
    ApiResponse.paginated(res, products, pagination, 'Products retrieved');
  }),

  getById: asyncHandler(async (req, res) => {
    const product = await productService.getProductById(req.userId, req.params.id);
    ApiResponse.success(res, product, 'Product retrieved');
  }),

  update: asyncHandler(async (req, res) => {
    const product = await productService.updateProduct(req.userId, req.params.id, req.body);
    ApiResponse.success(res, product, 'Product updated successfully');
  }),

  delete: asyncHandler(async (req, res) => {
    await productService.deleteProduct(req.userId, req.params.id);
    ApiResponse.success(res, null, 'Product removed successfully');
  }),
};

module.exports = productController;
