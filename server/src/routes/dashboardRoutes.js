const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

// GET /api/dashboard/stats - public summary metrics for status dashboard
router.get('/dashboard/stats', dashboardController.getStats);

module.exports = router;
