const { z } = require('zod');

const recordSaleSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  // Optional overrides — if not provided, use current product prices
  unitSellingPrice: z.number().min(0).optional(),
  saleDate: z.string().datetime().optional(),
  notes: z.string().max(500).optional().default(''),
});

const saleQuerySchema = z.object({
  productId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  sortBy: z.enum(['saleDate', 'profit', 'totalRevenue', 'quantity', 'createdAt']).optional().default('saleDate'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.string().regex(/^\d+$/).optional().default('1'),
  limit: z.string().regex(/^\d+$/).optional().default('20'),
});

const dailySummaryQuerySchema = z.object({
  date: z.string().optional(), // ISO date string, defaults to today
});

module.exports = { recordSaleSchema, saleQuerySchema, dailySummaryQuerySchema };
