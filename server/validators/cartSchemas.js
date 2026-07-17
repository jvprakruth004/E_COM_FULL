const { z } = require('zod');

const addItemSchema = z.object({
  body: z.object({
    productId: z.string().min(1),
    quantity: z.number().int().positive(),
  }),
  query: z.any().optional(),
  params: z.object({}).passthrough().optional(),
  headers: z.any().optional(),
});

const updateItemSchema = z.object({
  params: z.object({ cartItemId: z.string().min(1) }).optional(),
  body: z.object({
    quantity: z.number().int().positive(),
  }),
  query: z.any().optional(),
  headers: z.any().optional(),
});

const removeItemSchema = z.object({
  params: z.object({ productId: z.string().min(1) }),
  body: z.any().optional(),
  query: z.any().optional(),
  headers: z.any().optional(),
});

module.exports = { addItemSchema, updateItemSchema, removeItemSchema };

