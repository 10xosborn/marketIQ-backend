/**
 * Product Model
 * 
 * Represents items that a trader buys and sells. Each product tracks
 * cost price, selling price, current stock, and reorder thresholds.
 * This data feeds the profit engine and AI recommendations.
 */
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    category: {
      type: String,
      trim: true,
      default: 'general',
      // Open-ended categories — traders sell everything from tomatoes to phone cases
    },
    unit: {
      type: String,
      required: [true, 'Unit of measurement is required'],
      enum: {
        values: ['pieces', 'kg', 'grams', 'litres', 'ml', 'bags', 'boxes', 'crates', 'bundles', 'yards', 'metres', 'dozen', 'other'],
        message: '{VALUE} is not a valid unit',
      },
      default: 'pieces',
    },
    costPrice: {
      type: Number,
      required: [true, 'Cost price is required'],
      min: [0, 'Cost price cannot be negative'],
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    currentStock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    reorderLevel: {
      type: Number,
      min: [0, 'Reorder level cannot be negative'],
      default: 10, // Default threshold — sensible for small traders
    },
    supplier: {
      name: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      location: { type: String, trim: true, default: '' },
    },
    isActive: {
      type: Boolean,
      default: true, // Soft-delete pattern — never lose historical data
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound index: fast lookups for "all products for this user"
productSchema.index({ userId: 1, name: 1 }, { unique: true });
// Index for filtering active products
productSchema.index({ userId: 1, isActive: 1 });

// Virtual: Calculate current profit margin per unit
productSchema.virtual('profitPerUnit').get(function () {
  return parseFloat((this.sellingPrice - this.costPrice).toFixed(2));
});

productSchema.virtual('markup').get(function () {
  if (this.costPrice <= 0) return 0;
  return parseFloat((((this.sellingPrice - this.costPrice) / this.costPrice) * 100).toFixed(2));
});

// Virtual: stock status
productSchema.virtual('stockStatus').get(function () {
  if (this.currentStock <= 0) return 'out_of_stock';
  if (this.currentStock <= this.reorderLevel) return 'low_stock';
  return 'in_stock';
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
