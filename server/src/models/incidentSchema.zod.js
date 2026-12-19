const { z } = require('zod');

const incidentCreateSchema = z.object({
  title: z.string().trim().nonempty('Title is required'),
  description: z.string().trim().nonempty('Description is required'),
  service: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid service id'),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']),
  status: z.enum(['Investigating', 'Identified', 'Monitoring', 'Resolved']).optional().default('Investigating'),
  createdBy: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user id')
});

const incidentUpdateSchema = z.object({
  title: z.string().trim().optional(),
  description: z.string().trim().optional(),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
  status: z.enum(['Investigating', 'Identified', 'Monitoring', 'Resolved']).optional()
});

const incidentUpdateAddSchema = z.object({
  message: z.string().trim().nonempty('Update message is required'),
  status: z.enum(['Investigating', 'Identified', 'Monitoring', 'Resolved']).optional(),
  createdBy: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user id')
});

module.exports = { incidentCreateSchema, incidentUpdateSchema, incidentUpdateAddSchema };