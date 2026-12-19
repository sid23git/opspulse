const { z } = require('zod');

const serviceCreateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  description: z.string().trim().min(1, 'Description is required'),
  environment: z.enum(['Production', 'Staging'])
});

const serviceUpdateSchema = z.object({
  name: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
  environment: z.enum(['Production', 'Staging']).optional(),
  status: z.enum(['Operational', 'Degraded', 'Major Outage']).optional()
});

module.exports = { serviceCreateSchema, serviceUpdateSchema };
