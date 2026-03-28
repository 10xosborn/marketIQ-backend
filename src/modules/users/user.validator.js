const { z } = require('zod');

const onboardUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  phone: z.string().min(1, 'Phone number is required').max(20),
  businessName: z.string().min(1, 'Business name is required').max(200),
  businessType: z.enum(['market_trader', 'shop_owner', 'artisan', 'street_vendor', 'wholesaler', 'other']),
  location: z.object({
    market: z.string().max(200).optional().default(''),
    city: z.string().max(200).optional().default(''),
    region: z.string().max(200).optional().default(''),
  }).optional().default({}),
  businessStartDate: z.string().datetime().optional().nullable(),
  averageMonthlyRevenue: z.number().min(0).optional().nullable(),
  numberOfEmployees: z.number().int().min(0).optional().default(0),
  preferredLanguage: z.enum(['en', 'tw', 'ga', 'ee', 'ha']).optional().default('en'),
});

const updateUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  phone: z.string().min(1).max(20).optional(),
  businessName: z.string().min(1).max(200).optional(),
  businessType: z.enum(['market_trader', 'shop_owner', 'artisan', 'street_vendor', 'wholesaler', 'other']).optional(),
  location: z.object({
    market: z.string().max(200).optional(),
    city: z.string().max(200).optional(),
    region: z.string().max(200).optional(),
  }).optional(),
  businessStartDate: z.string().datetime().optional().nullable(),
  averageMonthlyRevenue: z.number().min(0).optional().nullable(),
  numberOfEmployees: z.number().int().min(0).optional(),
  preferredLanguage: z.enum(['en', 'tw', 'ga', 'ee', 'ha']).optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided for update',
});

module.exports = { onboardUserSchema, updateUserSchema };
