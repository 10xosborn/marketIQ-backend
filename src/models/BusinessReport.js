/**
 * Business Report Model — "Business Credibility Report"
 * 
 * Aggregated business health report combining hard metrics (revenue,
 * profit, margins) with AI-generated insights. The loan readiness
 * score is the standout feature — it gives traders a concrete number
 * they can show to microfinance lenders.
 */
const mongoose = require('mongoose');

const businessReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    reportPeriod: {
      start: { type: Date, required: true },
      end: { type: Date, required: true },
    },
    // Hard metrics — calculated from actual sales data
    metrics: {
      totalRevenue: { type: Number, default: 0 },
      totalCost: { type: Number, default: 0 },
      grossProfit: { type: Number, default: 0 },
      profitMargin: { type: Number, default: 0 },
      totalTransactions: { type: Number, default: 0 },
      averageDailyRevenue: { type: Number, default: 0 },
      averageTransactionValue: { type: Number, default: 0 },
      revenueGrowth: { type: Number, default: null }, // % vs previous period
    },
    // Product performance rankings
    topProducts: [{
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      name: String,
      totalRevenue: Number,
      totalProfit: Number,
      unitsSold: Number,
    }],
    slowMovingProducts: [{
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      name: String,
      currentStock: Number,
      daysSinceLastSale: Number,
    }],
    // AI-generated narrative insights
    aiInsights: {
      type: String,
      default: '',
    },
    // Loan readiness metrics
    loanReadinessScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    loanReadinessFactors: [{
      factor: String,
      score: Number, // 0-100
      description: String,
    }],
    // Source tracking
    source: {
      type: String,
      enum: ['claude', 'fallback'],
      default: 'fallback',
    },
  },
  {
    timestamps: true,
  }
);

businessReportSchema.index({ userId: 1, createdAt: -1 });

const BusinessReport = mongoose.model('BusinessReport', businessReportSchema);

module.exports = BusinessReport;
