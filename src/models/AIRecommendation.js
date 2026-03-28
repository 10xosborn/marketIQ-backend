/**
 * AI Recommendation Model
 * 
 * Stores Claude AI-generated recommendations with TTL expiry.
 * WHY store recommendations? 
 * 1. Caching — avoid redundant (expensive) Claude API calls
 * 2. History — traders can review past advice
 * 3. Transparency — each recommendation stores its reasoning and assumptions
 */
const mongoose = require('mongoose');

const aiRecommendationSchema = new mongoose.Schema(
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
      default: null, // Null for business-wide recommendations
    },
    type: {
      type: String,
      required: [true, 'Recommendation type is required'],
      enum: {
        values: [
          'demand_prediction',
          'price_recommendation',
          'bulk_purchase',
          'restock_alert',
          'business_insight',
        ],
        message: '{VALUE} is not a valid recommendation type',
      },
    },
    // Flexible shape — each type has different recommendation data
    recommendation: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'Recommendation data is required'],
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: null,
    },
    reasoning: {
      type: String,
      default: '',
    },
    // WHY store assumptions? This is the "show calculations transparently"
    // requirement. The trader sees exactly what inputs drove the recommendation.
    assumptions: [{
      type: String,
    }],
    disclaimer: {
      type: String,
      default: 'This is AI-generated advice, not a guarantee. Always use your own judgement when making business decisions.',
    },
    // Source: 'claude' (AI-generated) or 'fallback' (statistical calculation)
    source: {
      type: String,
      enum: ['claude', 'fallback'],
      default: 'claude',
    },
    // TTL — recommendations expire automatically
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // MongoDB TTL index — auto-deletes expired docs
    },
  },
  {
    timestamps: true,
  }
);

// Index for looking up recent recommendations for a product
aiRecommendationSchema.index({ userId: 1, productId: 1, type: 1, createdAt: -1 });

const AIRecommendation = mongoose.model('AIRecommendation', aiRecommendationSchema);

module.exports = AIRecommendation;
