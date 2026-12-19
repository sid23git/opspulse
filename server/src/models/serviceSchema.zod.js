const { z } = require('zod');

const serviceCreateSchema = z.object({
  name: z.string().trim().nonempty('Name is required'),
  description: z.string().trim().nonempty('Description is required'),
  environment: z.enum(['Production', 'Staging']),
  owner: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid owner id')
});

const serviceUpdateSchema = z.object({
  name: z.string().trim().optional(),
  description: z.string().trim().optional(),
  environment: z.enum(['Production', 'Staging']).optional(),
  status: z.enum(['Operational', 'Degraded', 'Major Outage']).optional(),
  owner: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid owner id').optional()
});

module.exports = { serviceCreateSchema, serviceUpdateSchema };