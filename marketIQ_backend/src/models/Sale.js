/**
 * Sale Model
 * 
 * Every individual sale transaction. Pre-save hook auto-calculates
 * profit/loss so traders see results immediately without waiting.
 * Indexes optimized for date-range queries (daily summaries, trends).
 */
const mongoose = require('mongoose');
const { calculateProfitLoss } = require('../utils/calculations');

const saleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product ID is required'],
      index: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    // WHY store cost/selling at time of sale separately from product?
    // Prices change. A sale at last week's price shouldn't be retroactively
    // re-calculated when the trader updates their product prices.
    unitCostPrice: {
      type: Number,
      required: [true, 'Unit cost price is required'],
      min: [0, 'Cost price cannot be negative'],
    },
    unitSellingPrice: {
      type: Number,
      required: [true, 'Unit selling price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    // Auto-calculated fields (populated by pre-save hook)
    totalRevenue: {
      type: Number,
      default: 0,
    },
    totalCost: {
      type: Number,
      default: 0,
    },
    profit: {
      type: Number,
      default: 0,
    },
    profitMargin: {
      type: Number,
      default: 0,
    },
    saleDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for common query patterns
saleSchema.index({ userId: 1, saleDate: -1 }); // User's sales sorted by date
saleSchema.index({ productId: 1, saleDate: -1 }); // Product sales over time
saleSchema.index({ userId: 1, productId: 1, saleDate: -1 }); // User's product sales

// Pre-save: Auto-calculate profit metrics
// WHY pre-save vs. in controller? Ensures consistency even if data is
// inserted directly (seed scripts, migrations, etc.)
saleSchema.pre('save', function (next) {
  const result = calculateProfitLoss(
    this.quantity,
    this.unitCostPrice,
    this.unitSellingPrice
  );

  this.totalRevenue = result.totalRevenue;
  this.totalCost = result.totalCost;
  this.profit = result.profit;
  this.profitMargin = result.profitMargin;

  next();
});

const Sale = mongoose.model('Sale', saleSchema);

module.exports = Sale;
