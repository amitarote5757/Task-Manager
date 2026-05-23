const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController');
const isAuthenticated = require('../middleware/isAuthenticated');

// Get dashboard stats - role-based response
router.get('/', isAuthenticated, getDashboardStats);

module.exports = router;
