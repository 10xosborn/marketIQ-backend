const Sale = require('../../models/Sale');
const Product = require('../../models/Product');
const mongoose = require('mongoose');

class AnalyticsService {
  /**
   * Dashboard summary — the "at a glance" view.
   * Shows key metrics for the selected period vs. the previous period
   * to display growth/decline arrows.
   */
  async getDashboard(userId, query) {
    const { period = '30d' } = query;

    const periodDays = this._parsePeriodDays(period);
    const now = new Date();
    const currentStart = new Date(now);
    currentStart.setDate(currentStart.getDate() - periodDays);
    const previousStart = new Date(currentStart);
    previousStart.setDate(previousStart.getDate() - periodDays);

    // Run current and previous period aggregations in parallel
    const [currentMetrics, previousMetrics, productStats] = await Promise.all([
      this._getPeriodMetrics(userId, currentStart, now),
      this._getPeriodMetrics(userId, previousStart, currentStart),
      this._getProductStats(userId),
    ]);

    // Calculate growth percentages
    const revenueGrowth = this._calcGrowth(
      currentMetrics.totalRevenue,
      previousMetrics.totalRevenue
    );
    const profitGrowth = this._calcGrowth(
      currentMetrics.totalProfit,
      previousMetrics.totalProfit
    );

    return {
      period,
      current: currentMetrics,
      growth: {
        revenue: revenueGrowth,
        profit: profitGrowth,
      },
      products: productStats,
    };
  }

  /**
   * Profit/loss breakdown — granular view by time group.
   */
  async getProfitLoss(userId, query) {
    const { startDate, endDate, productId, groupBy = 'day' } = query;

    const now = new Date();
    const start = startDate ? new Date(startDate) : new Date(now.setDate(now.getDate() - 30));
    const end = endDate ? new Date(endDate) : new Date();

    const matchStage = {
      userId: new mongoose.Types.ObjectId(userId),
      saleDate: { $gte: start, $lte: end },
    };

    if (productId) {
      matchStage.productId = new mongoose.Types.ObjectId(productId);
    }

    // Build date grouping expression based on groupBy
    const dateGroup = this._getDateGroupExpression(groupBy);

    const breakdown = await Sale.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: dateGroup,
          totalRevenue: { $sum: '$totalRevenue' },
          totalCost: { $sum: '$totalCost' },
          totalProfit: { $sum: '$profit' },
          transactions: { $sum: 1 },
          itemsSold: { $sum: '$quantity' },
          avgProfitMargin: { $avg: '$profitMargin' },
        },
      },
      { $sort: { '_id': 1 } },
      {
        $project: {
          period: '$_id',
          totalRevenue: { $round: ['$totalRevenue', 2] },
          totalCost: { $round: ['$totalCost', 2] },
          totalProfit: { $round: ['$totalProfit', 2] },
          transactions: 1,
          itemsSold: 1,
          avgProfitMargin: { $round: ['$avgProfitMargin', 2] },
          _id: 0,
        },
      },
    ]);

    // Overall summary for the period
    const totals = breakdown.reduce(
      (acc, item) => ({
        totalRevenue: acc.totalRevenue + item.totalRevenue,
        totalCost: acc.totalCost + item.totalCost,
        totalProfit: acc.totalProfit + item.totalProfit,
        totalTransactions: acc.totalTransactions + item.transactions,
        totalItemsSold: acc.totalItemsSold + item.itemsSold,
      }),
      { totalRevenue: 0, totalCost: 0, totalProfit: 0, totalTransactions: 0, totalItemsSold: 0 }
    );

    return {
      period: { start: start.toISOString(), end: end.toISOString() },
      groupBy,
      totals,
      breakdown,
    };
  }

  /**
   * Revenue/profit trends over time — for charting on the dashboard.
   */
  async getTrends(userId, query) {
    const { period = '30d', metric = 'revenue' } = query;
    const periodDays = this._parsePeriodDays(period);

    const start = new Date();
    start.setDate(start.getDate() - periodDays);

    const metricField = {
      revenue: '$totalRevenue',
      profit: '$profit',
      transactions: 1,
      items_sold: '$quantity',
    };

    const pipeline = [
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          saleDate: { $gte: start },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$saleDate' },
            month: { $month: '$saleDate' },
            day: { $dayOfMonth: '$saleDate' },
          },
          value: metric === 'transactions'
            ? { $sum: 1 }
            : { $sum: metricField[metric] },
          date: { $first: '$saleDate' },
        },
      },
      { $sort: { date: 1 } },
      {
        $project: {
          date: {
            $dateToString: { format: '%Y-%m-%d', date: '$date' },
          },
          value: { $round: ['$value', 2] },
          _id: 0,
        },
      },
    ];

    const trends = await Sale.aggregate(pipeline);

    return {
      metric,
      period,
      dataPoints: trends,
    };
  }

  /**
   * Top performing products — ranked by revenue, profit, or volume.
   */
  async getTopProducts(userId, query) {
    const { period = '30d', sortBy = 'profit', limit = '10' } = query;
    const periodDays = this._parsePeriodDays(period);
    const limitNum = Math.min(parseInt(limit, 10), 50);

    const start = new Date();
    start.setDate(start.getDate() - periodDays);

    const sortField = {
      revenue: 'totalRevenue',
      profit: 'totalProfit',
      quantity: 'totalQuantity',
    };

    const topProducts = await Sale.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          saleDate: { $gte: start },
        },
      },
      {
        $group: {
          _id: '$productId',
          totalRevenue: { $sum: '$totalRevenue' },
          totalCost: { $sum: '$totalCost' },
          totalProfit: { $sum: '$profit' },
          totalQuantity: { $sum: '$quantity' },
          transactions: { $sum: 1 },
          avgProfitMargin: { $avg: '$profitMargin' },
        },
      },
      { $sort: { [sortField[sortBy]]: -1 } },
      { $limit: limitNum },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          productId: '$_id',
          productName: { $ifNull: ['$product.name', 'Deleted Product'] },
          category: '$product.category',
          totalRevenue: { $round: ['$totalRevenue', 2] },
          totalProfit: { $round: ['$totalProfit', 2] },
          totalQuantity: 1,
          transactions: 1,
          avgProfitMargin: { $round: ['$avgProfitMargin', 2] },
          currentStock: '$product.currentStock',
          _id: 0,
        },
      },
    ]);

    return {
      period,
      sortedBy: sortBy,
      products: topProducts,
    };
  }

  // ── Helper Methods ──────────────────────────────────────────

  _parsePeriodDays(period) {
    const map = { today: 1, '7d': 7, '30d': 30, '90d': 90, '180d': 180, '365d': 365 };
    return map[period] || 30;
  }

  async _getPeriodMetrics(userId, start, end) {
    const result = await Sale.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          saleDate: { $gte: start, $lte: end },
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

    return result[0] || {
      totalRevenue: 0,
      totalCost: 0,
      totalProfit: 0,
      totalTransactions: 0,
      totalItemsSold: 0,
      avgProfitMargin: 0,
    };
  }

  async _getProductStats(userId) {
    const [total, active, lowStock, outOfStock] = await Promise.all([
      Product.countDocuments({ userId }),
      Product.countDocuments({ userId, isActive: true }),
      Product.countDocuments({
        userId,
        isActive: true,
        $expr: { $and: [{ $lte: ['$currentStock', '$reorderLevel'] }, { $gt: ['$currentStock', 0] }] },
      }),
      Product.countDocuments({ userId, isActive: true, currentStock: 0 }),
    ]);

    return { total, active, lowStock, outOfStock };
  }

  _calcGrowth(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return parseFloat((((current - previous) / previous) * 100).toFixed(2));
  }

  _getDateGroupExpression(groupBy) {
    switch (groupBy) {
      case 'week':
        return { year: { $year: '$saleDate' }, week: { $week: '$saleDate' } };
      case 'month':
        return { year: { $year: '$saleDate' }, month: { $month: '$saleDate' } };
      case 'day':
      default:
        return {
          year: { $year: '$saleDate' },
          month: { $month: '$saleDate' },
          day: { $dayOfMonth: '$saleDate' },
        };
    }
  }
}

module.exports = new AnalyticsService();
