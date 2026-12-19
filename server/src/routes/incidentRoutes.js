const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
const { incidentCreateSchema, incidentUpdateSchema, incidentUpdateAddSchema } = require('../models/incidentSchema.zod');
const incidentController = require('../controllers/incidentController');

// GET /api/incidents - public (with optional filters)
router.get('/incidents', incidentController.listIncidents);

// POST /api/incidents - protected
router.post('/incidents', authMiddleware, validate(incidentCreateSchema), incidentController.createIncident);

// GET /api/incidents/:id - public
router.get('/incidents/:id', incidentController.getIncident);

// POST /api/incidents/:id/updates - protected
router.post('/incidents/:id/updates', authMiddleware, validate(incidentUpdateAddSchema), incidentController.addIncidentUpdate);

// DELETE /api/incidents/:id - protected
router.delete('/incidents/:id', authMiddleware, incidentController.deleteIncident);

module.exports = router;