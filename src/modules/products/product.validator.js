const { z } = require('zod');

const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(200),
  category: z.string().max(100).optional().default('general'),
  unit: z.enum(['pieces', 'kg', 'grams', 'litres', 'ml', 'bags', 'boxes', 'crates', 'bundles', 'yards', 'metres', 'dozen', 'other']).optional().default('pieces'),
  costPrice: z.number().min(0, 'Cost price cannot be negative'),
  sellingPrice: z.number().min(0, 'Selling price cannot be negative'),
  currentStock: z.number().min(0).optional().default(0),
  reorderLevel: z.number().min(0).optional().default(10),
  supplier: z.object({
    name: z.string().max(200).optional().default(''),
    phone: z.string().max(20).optional().default(''),
    location: z.string().max(200).optional().default(''),
  }).optional().default({}),
});

const updateProductSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  category: z.string().max(100).optional(),
  unit: z.enum(['pieces', 'kg', 'grams', 'litres', 'ml', 'bags', 'boxes', 'crates', 'bundles', 'yards', 'metres', 'dozen', 'other']).optional(),
  costPrice: z.number().min(0).optional(),
  sellingPrice: z.number().min(0).optional(),
  currentStock: z.number().min(0).optional(),
  reorderLevel: z.number().min(0).optional(),
  supplier: z.object({
    name: z.string().max(200).optional(),
    phone: z.string().max(20).optional(),
    location: z.string().max(200).optional(),
  }).optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided for update',
});

const productQuerySchema = z.object({
  category: z.string().optional(),
  isActive: z.enum(['true', 'false']).optional().default('true'),
  search: z.string().optional(),
  sortBy: z.enum(['name', 'costPrice', 'sellingPrice', 'currentStock', 'createdAt']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.string().regex(/^\d+$/).optional().default('1'),
  limit: z.string().regex(/^\d+$/).optional().default('20'),
});

module.exports = { createProductSchema, updateProductSchema, productQuerySchema };
