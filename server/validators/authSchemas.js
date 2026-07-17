const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(100),
    email: z.string().email().max(200).toLowerCase(),
    password: z.string().min(8).max(200),
    role: z.string().min(1).max(50).optional(),
  }),
  query: z.any().optional(),
  params: z.any().optional(),
  headers: z.any().optional(),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email().max(200).toLowerCase(),
    password: z.string().min(1).max(200),
  }),
  query: z.any().optional(),
  params: z.any().optional(),
  headers: z.any().optional(),
});

module.exports = { registerSchema, loginSchema };

