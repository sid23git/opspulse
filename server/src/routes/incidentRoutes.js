const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
const { incidentCreateSchema, incidentUpdateSchema, incidentUpdateAddSchema } = require('../models/incidentSchema.zod');
const incidentController = require('../controllers/incidentController');

router.get('/incidents', incidentController.listIncidents);
router.post('/incidents', authMiddleware, validate(incidentCreateSchema), incidentController.createIncident);
router.get('/incidents/:id', incidentController.getIncident);
router.patch('/incidents/:id', authMiddleware, validate(incidentUpdateSchema), incidentController.updateIncident);
router.post('/incidents/:id/updates', authMiddleware, validate(incidentUpdateAddSchema), incidentController.addIncidentUpdate);
router.delete('/incidents/:id', authMiddleware, incidentController.deleteIncident);

module.exports = router;
