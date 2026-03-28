/**
 * User Model
 * 
 * Represents a trader/business owner onboarding into MarketIQ.
 * The onboarding flow captures business context that feeds into
 * AI recommendations (business type, location, scale).
 */
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      // WHY no unique constraint? In Ghana, traders sometimes share phones.
      // We use the dummy user approach anyway, so uniqueness isn't critical.
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      maxlength: [200, 'Business name cannot exceed 200 characters'],
    },
    businessType: {
      type: String,
      required: [true, 'Business type is required'],
      enum: {
        values: ['market_trader', 'shop_owner', 'artisan', 'street_vendor', 'wholesaler', 'other'],
        message: '{VALUE} is not a valid business type',
      },
    },
    location: {
      market: { type: String, trim: true, default: '' },
      city: { type: String, trim: true, default: '' },
      region: { type: String, trim: true, default: '' },
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    // Additional context captured during onboarding for AI
    businessStartDate: {
      type: Date,
      default: null,
    },
    averageMonthlyRevenue: {
      type: Number,
      min: [0, 'Revenue cannot be negative'],
      default: null,
    },
    numberOfEmployees: {
      type: Number,
      min: [0, 'Employees cannot be negative'],
      default: 0,
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'tw', 'ga', 'ee', 'ha'],
      default: 'en',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: Calculate how long the business has been operating
userSchema.virtual('businessAge').get(function () {
  if (!this.businessStartDate) return null;
  const now = new Date();
  const diffMs = now - this.businessStartDate;
  const diffMonths = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 30));
  return {
    months: diffMonths,
    years: parseFloat((diffMonths / 12).toFixed(1)),
  };
});

const User = mongoose.model('User', userSchema);

module.exports = User;
