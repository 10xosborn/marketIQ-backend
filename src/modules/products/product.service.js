const Product = require('../../models/Product');
const { NotFoundError, ConflictError } = require('../../errors');
const logger = require('../../config/logger');

class ProductService {
  async createProduct(userId, productData) {
    // Check for duplicate product name for this user
    const existing = await Product.findOne({
      userId,
      name: productData.name,
      isActive: true,
    });

    if (existing) {
      throw new ConflictError(`Product "${productData.name}" already exists`);
    }

    const product = await Product.create({ userId, ...productData });
    logger.info('Product created', { productId: product._id, name: product.name });
    return product;
  }

  async getProducts(userId, query) {
    const {
      category,
      isActive = 'true',
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = '1',
      limit = '20',
    } = query;

    const filter = { userId, isActive: isActive === 'true' };

    if (category) {
      filter.category = category;
    }

    if (search) {
      // Case-insensitive search on product name
      filter.name = { $regex: search, $options: 'i' };
    }

    const pageNum = parseInt(page, 10);
    const limitNum = Math.min(parseInt(limit, 10), 100); // Cap at 100
    const skip = (pageNum - 1) * limitNum;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sort).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(filter),
    ]);

    return {
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    };
  }

  async getProductById(userId, productId) {
    const product = await Product.findOne({ _id: productId, userId });
    if (!product) {
      throw new NotFoundError('Product');
    }
    return product;
  }

  async updateProduct(userId, productId, updateData) {
    // If renaming, check for conflicts
    if (updateData.name) {
      const existing = await Product.findOne({
        userId,
        name: updateData.name,
        _id: { $ne: productId },
        isActive: true,
      });
      if (existing) {
        throw new ConflictError(`Product "${updateData.name}" already exists`);
      }
    }

    const product = await Product.findOneAndUpdate(
      { _id: productId, userId },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!product) {
      throw new NotFoundError('Product');
    }

    logger.info('Product updated', { productId: product._id });
    return product;
  }

  async deleteProduct(userId, productId) {
    // Soft delete — preserve historical data integrity
    const product = await Product.findOneAndUpdate(
      { _id: productId, userId },
      { $set: { isActive: false } },
      { new: true }
    );

    if (!product) {
      throw new NotFoundError('Product');
    }

    logger.info('Product soft-deleted', { productId: product._id });
    return product;
  }

  /**
   * Get products that need restocking based on reorder level
   */
  async getLowStockProducts(userId) {
    return Product.find({
      userId,
      isActive: true,
      $expr: { $lte: ['$currentStock', '$reorderLevel'] },
    }).lean();
  }
}

module.exports = new ProductService();
