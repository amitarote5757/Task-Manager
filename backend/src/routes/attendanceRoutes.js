const express = require('express');
const router = express.Router();
const {
  getAttendance,
  getUserAttendance,
  updateAttendanceStatus,
  markAttendance,
} = require('../controllers/attendanceController');
const isAuthenticated = require('../middleware/isAuthenticated');
const hasRole = require('../middleware/hasRole');

// Get attendance - role-based visibility
router.get('/', isAuthenticated, getAttendance);

// Get specific user attendance - ADMIN, HR, QL only
router.get('/:userId', isAuthenticated, hasRole(['ADMIN', 'HR', 'QL']), getUserAttendance);

// Update attendance status - ADMIN, HR, QL
router.patch('/:id', isAuthenticated, hasRole(['ADMIN', 'HR', 'QL']), updateAttendanceStatus);

// Mark attendance manually - ADMIN, QL
router.post('/mark', isAuthenticated, hasRole(['ADMIN', 'QL']), markAttendance);

module.exports = router;
