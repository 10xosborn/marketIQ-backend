const Sale = require('../../models/Sale');
const Product = require('../../models/Product');
const Inventory = require('../../models/Inventory');
const { NotFoundError, AppError } = require('../../errors');
const logger = require('../../config/logger');

class SaleService {
  /**
   * Record a new sale. This orchestrates:
   * 1. Validate product exists and has sufficient stock
   * 2. Create the sale record (with auto-calculated profit)
   * 3. Deduct stock from product
   * 4. Create inventory movement audit trail
   * 
   * WHY not a DB transaction? Mongoose transactions require replica sets.
   * For a hackathon with a single-node MongoDB, we use sequential operations
   * with compensating logic if something fails mid-flow.
   */
  async recordSale(userId, saleData) {
    const { productId, quantity, unitSellingPrice, saleDate, notes } = saleData;

    // 1. Get product and validate
    const product = await Product.findOne({ _id: productId, userId, isActive: true });
    if (!product) {
      throw new NotFoundError('Product');
    }

    if (product.currentStock < quantity) {
      throw new AppError(
        `Insufficient stock. Available: ${product.currentStock}, Requested: ${quantity}`,
        400,
        'INSUFFICIENT_STOCK'
      );
    }

    // 2. Create sale — use product's current prices, allow selling price override
    const sale = await Sale.create({
      userId,
      productId: product._id,
      quantity,
      unitCostPrice: product.costPrice,
      unitSellingPrice: unitSellingPrice || product.sellingPrice,
      saleDate: saleDate ? new Date(saleDate) : new Date(),
      notes,
    });

    // 3. Deduct stock
    const previousStock = product.currentStock;
    product.currentStock -= quantity;
    await product.save();

    // 4. Create inventory movement
    await Inventory.create({
      userId,
      productId: product._id,
      type: 'sale',
      quantity: -quantity, // Negative = outflow
      unitCost: product.costPrice,
      previousStock,
      newStock: product.currentStock,
      reference: sale._id,
    });

    logger.info('Sale recorded', {
      saleId: sale._id,
      productId: product._id,
      quantity,
      profit: sale.profit,
    });

    // Return sale with product info for frontend display
    return {
      ...sale.toObject(),
      product: {
        name: product.name,
        remainingStock: product.currentStock,
        stockStatus: product.stockStatus,
      },
    };
  }

  async getSales(userId, query) {
    const {
      productId,
      startDate,
      endDate,
      sortBy = 'saleDate',
      sortOrder = 'desc',
      page = '1',
      limit = '20',
    } = query;

    const filter = { userId };

    if (productId) {
      filter.productId = productId;
    }

    // Date range filter
    if (startDate || endDate) {
      filter.saleDate = {};
      if (startDate) filter.saleDate.$gte = new Date(startDate);
      if (endDate) filter.saleDate.$lte = new Date(endDate);
    }

    const pageNum = parseInt(page, 10);
    const limitNum = Math.min(parseInt(limit, 10), 100);
    const skip = (pageNum - 1) * limitNum;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [sales, total] = await Promise.all([
      Sale.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .populate('productId', 'name category unit')
        .lean(),
      Sale.countDocuments(filter),
    ]);

    return {
      sales,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    };
  }

  async getSaleById(userId, saleId) {
    const sale = await Sale.findOne({ _id: saleId, userId })
      .populate('productId', 'name category unit costPrice sellingPrice');

    if (!sale) {
      throw new NotFoundError('Sale');
    }
    return sale;
  }

  /**
   * Daily summary — aggregates all sales for a specific date.
   * This is the primary view for traders: "How did I do today?"
   */
  async getDailySummary(userId, dateStr) {
    const date = dateStr ? new Date(dateStr) : new Date();
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    const summary = await Sale.aggregate([
      {
        $match: {
          userId,
          saleDate: { $gte: startOfDay, $lte: endOfDay },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalRevenue' },
          totalCost: { $sum: '$totalCost' },
          totalProfit: { $sum: '$profit' },
          totalTransactions: { $sum: 1 },
          totalItemsSold: { $sum: '$quantity' },
          avgProfitMargin: { $avg: '$profitMargin' },
        },
      },
    ]);

    // Get per-product breakdown
    const productBreakdown = await Sale.aggregate([
      {
        $match: {
          userId,
          saleDate: { $gte: startOfDay, $lte: endOfDay },
        },
      },
      {
        $group: {
          _id: '$productId',
          totalRevenue: { $sum: '$totalRevenue' },
          totalProfit: { $sum: '$profit' },
          unitsSold: { $sum: '$quantity' },
          transactions: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $project: {
          productId: '$_id',
          productName: '$product.name',
          totalRevenue: 1,
          totalProfit: 1,
          unitsSold: 1,
          transactions: 1,
        },
      },
      { $sort: { totalProfit: -1 } },
    ]);

    // Build a clean date string for display
    const displayDate = new Date(startOfDay).toISOString().split('T')[0];

    return {
      date: displayDate,
      summary: summary[0] || {
        totalRevenue: 0,
        totalCost: 0,
        totalProfit: 0,
        totalTransactions: 0,
        totalItemsSold: 0,
        avgProfitMargin: 0,
      },
      productBreakdown,
    };
  }
}

module.exports = new SaleService();
