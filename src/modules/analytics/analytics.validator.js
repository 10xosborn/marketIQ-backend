const { z } = require('zod');

const dashboardQuerySchema = z.object({
  period: z.enum(['today', '7d', '30d', '90d']).optional().default('30d'),
});

const profitLossQuerySchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  productId: z.string().optional(),
  groupBy: z.enum(['day', 'week', 'month']).optional().default('day'),
});

const trendsQuerySchema = z.object({
  period: z.enum(['7d', '30d', '90d', '180d', '365d']).optional().default('30d'),
  metric: z.enum(['revenue', 'profit', 'transactions', 'items_sold']).optional().default('revenue'),
});

const topProductsQuerySchema = z.object({
  period: z.enum(['7d', '30d', '90d']).optional().default('30d'),
  sortBy: z.enum(['revenue', 'profit', 'quantity']).optional().default('profit'),
  limit: z.string().regex(/^\d+$/).optional().default('10'),
});

module.exports = {
  dashboardQuerySchema,
  profitLossQuerySchema,
  trendsQuerySchema,
  topProductsQuerySchema,
};
