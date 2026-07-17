const { z } = require('zod');

const createOrderSchema = z.object({
  body: z.object({
    // products + quantities can be derived from cart; allow optional override
  }).passthrough(),
  query: z.any().optional(),
  params: z.any().optional(),
  headers: z.any().optional(),
});

module.exports = { createOrderSchema };

