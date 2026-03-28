const Product = require('../../models/Product');
const Inventory = require('../../models/Inventory');
const Sale = require('../../models/Sale');
const { NotFoundError } = require('../../errors');
const { calculateSalesVelocity, estimateDaysUntilStockout, getRestockUrgency } = require('../../utils/calculations');
const logger = require('../../config/logger');

class InventoryService {
  /**
   * Record a restock — trader bought new inventory from supplier.
   * Updates product stock and creates audit trail.
   */
  async recordRestock(userId, restockData) {
    const { productId, quantity, unitCost, notes } = restockData;

    const product = await Product.findOne({ _id: productId, userId, isActive: true });
    if (!product) {
      throw new NotFoundError('Product');
    }

    const previousStock = product.currentStock;

    // Update stock
    product.currentStock += quantity;
    // Optionally update cost price if restocking at a new price
    if (unitCost > 0) {
      product.costPrice = unitCost;
    }
    await product.save();

    // Create inventory record
    const movement = await Inventory.create({
      userId,
      productId: product._id,
      type: 'restock',
      quantity,
      unitCost,
      previousStock,
      newStock: product.currentStock,
      notes,
    });

    logger.info('Restock recorded', {
      productId: product._id,
      quantity,
      newStock: product.currentStock,
    });

    return {
      movement,
      product: {
        _id: product._id,
        name: product.name,
        previousStock,
        currentStock: product.currentStock,
        costPrice: product.costPrice,
      },
    };
  }

  async getMovements(userId, query) {
    const {
      productId,
      type,
      startDate,
      endDate,
      page = '1',
      limit = '20',
    } = query;

    const filter = { userId };
    if (productId) filter.productId = productId;
    if (type) filter.type = type;

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const pageNum = parseInt(page, 10);
    const limitNum = Math.min(parseInt(limit, 10), 100);
    const skip = (pageNum - 1) * limitNum;

    const [movements, total] = await Promise.all([
      Inventory.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('productId', 'name unit')
        .lean(),
      Inventory.countDocuments(filter),
    ]);

    return {
      movements,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    };
  }

  /**
   * Generate restock alerts based on:
   * 1. Products below reorder level (simple threshold)
   * 2. Sales velocity (how fast it's selling → when it'll run out)
   */
  async getRestockAlerts(userId) {
    // Get all active products  
    const products = await Product.find({ userId, isActive: true }).lean();

    const alerts = [];
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    for (const product of products) {
      // Get last 30 days of sales for this product
      const salesData = await Sale.aggregate([
        {
          $match: {
            productId: product._id,
            saleDate: { $gte: thirtyDaysAgo },
          },
        },
        {
          $group: {
            _id: null,
            totalQuantity: { $sum: '$quantity' },
            salesCount: { $sum: 1 },
          },
        },
      ]);

      const totalSold = salesData[0]?.totalQuantity || 0;
      const velocity = calculateSalesVelocity(totalSold, 30);
      const daysUntilStockout = estimateDaysUntilStockout(product.currentStock, velocity);
      const urgency = getRestockUrgency(daysUntilStockout, product.reorderLevel, product.currentStock);

      // Only include products that need attention
      if (urgency !== 'low') {
        alerts.push({
          productId: product._id,
          productName: product.name,
          currentStock: product.currentStock,
          reorderLevel: product.reorderLevel,
          dailySalesVelocity: velocity,
          daysUntilStockout,
          urgency,
          suggestedRestockQuantity: Math.max(
            // Restock enough for 14 days of sales or up to reorder level
            Math.ceil(velocity * 14) - product.currentStock,
            product.reorderLevel * 2 - product.currentStock,
            0
          ),
        });
      }
    }

    // Sort by urgency: critical > high > medium
    const urgencyOrder = { critical: 0, high: 1, medium: 2 };
    alerts.sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency]);

    return alerts;
  }
}

module.exports = new InventoryService();
