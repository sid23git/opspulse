const { z } = require('zod');

const incidentCreateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().min(1, 'Description is required'),
  service: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid service id'),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']),
  status: z.enum(['Investigating', 'Identified', 'Monitoring', 'Resolved']).optional().default('Investigating')
});

const incidentUpdateSchema = z.object({
  title: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
  status: z.enum(['Investigating', 'Identified', 'Monitoring', 'Resolved']).optional()
});

const incidentUpdateAddSchema = z.object({
  message: z.string().trim().min(1, 'Update message is required'),
  status: z.enum(['Investigating', 'Identified', 'Monitoring', 'Resolved']).optional()
});

module.exports = { incidentCreateSchema, incidentUpdateSchema, incidentUpdateAddSchema };
