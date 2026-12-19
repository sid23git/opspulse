const { z } = require('zod');

const userRegisterSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().trim().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['engineer', 'admin']).optional().default('engineer')
});

const userLoginSchema = z.object({
  email: z.string().trim().email('Invalid email'),
  password: z.string().min(1, 'Password is required')
});

module.exports = { userRegisterSchema, userLoginSchema };