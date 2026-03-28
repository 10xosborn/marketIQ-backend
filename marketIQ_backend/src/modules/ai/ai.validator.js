const { z } = require('zod');

const productIdSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
});

const businessReportSchema = z.object({
  periodDays: z.number().int().min(7).max(365).optional().default(30),
});

const recommendationsQuerySchema = z.object({
  type: z.enum([
    'demand_prediction',
    'price_recommendation',
    'bulk_purchase',
    'restock_alert',
    'business_insight',
  ]).optional(),
  limit: z.string().regex(/^\d+$/).optional().default('10'),
});

module.exports = { productIdSchema, businessReportSchema, recommendationsQuerySchema };
