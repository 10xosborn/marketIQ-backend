const { z } = require('zod');

const restockSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  unitCost: z.number().min(0, 'Unit cost cannot be negative'),
  notes: z.string().max(500).optional().default(''),
});

const movementQuerySchema = z.object({
  productId: z.string().optional(),
  type: z.enum(['restock', 'sale', 'adjustment', 'return', 'damage']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.string().regex(/^\d+$/).optional().default('1'),
  limit: z.string().regex(/^\d+$/).optional().default('20'),
});

module.exports = { restockSchema, movementQuerySchema };
