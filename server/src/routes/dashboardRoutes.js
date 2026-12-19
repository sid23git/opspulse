const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/auth');

// GET /api/dashboard/stats - protected (stats may require auth)
router.get('/dashboard/stats', authMiddleware, dashboardController.getStats);

module.exports = router;