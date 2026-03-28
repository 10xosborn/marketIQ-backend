/**
 * Inventory Model — Stock Movement Tracking
 * 
 * WHY a separate inventory model from Product.currentStock?
 * Product.currentStock is the current state; Inventory tracks the history.
 * This audit trail answers: "Where did my stock go?" — critical for
 * traders who suspect pilferage or miscounting.
 */
const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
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
    type: {
      type: String,
      required: [true, 'Movement type is required'],
      enum: {
        values: ['restock', 'sale', 'adjustment', 'return', 'damage'],
        message: '{VALUE} is not a valid inventory movement type',
      },
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      // Can be negative for adjustments (stock corrections)
    },
    unitCost: {
      type: Number,
      min: [0, 'Unit cost cannot be negative'],
      default: 0,
    },
    previousStock: {
      type: Number,
      required: true,
    },
    newStock: {
      type: Number,
      required: true,
    },
    // Reference to the sale that triggered this movement (if type === 'sale')
    reference: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sale',
      default: null,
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

// Index for filtering movements by product and type
inventorySchema.index({ userId: 1, productId: 1, createdAt: -1 });
inventorySchema.index({ userId: 1, type: 1, createdAt: -1 });

const Inventory = mongoose.model('Inventory', inventorySchema);

module.exports = Inventory;
