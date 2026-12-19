const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const serviceController = require('../controllers/serviceController');
const validate = require('../middleware/validate');
const { serviceCreateSchema, serviceUpdateSchema } = require('../models/serviceSchema.zod');

// GET /api/services - public
router.get('/services', serviceController.listServices);

// POST /api/services - protected
router.post('/services', authMiddleware, validate(serviceCreateSchema), serviceController.createService);

// PATCH /api/services/:id - protected
router.patch('/services/:id', authMiddleware, validate(serviceUpdateSchema), serviceController.updateService);

// DELETE /api/services/:id - protected
router.delete('/services/:id', authMiddleware, serviceController.deleteService);

module.exports = router;