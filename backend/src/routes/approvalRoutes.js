const express = require('express');
const {
  getPendingUsers,
  getPendingInterns,
  approveUser,
  rejectUser,
  approveIntern,
  rejectIntern,
} = require('../controllers/approvalController');
const isAuthenticated = require('../middleware/isAuthenticated');
const hasRole = require('../middleware/hasRole');

const router = express.Router();

// Admin routes - approve/reject HR and QL
router.get('/pending-users', isAuthenticated, hasRole(['ADMIN']), getPendingUsers);
router.post('/approve-user/:userId', isAuthenticated, hasRole(['ADMIN']), approveUser);
router.post('/reject-user/:userId', isAuthenticated, hasRole(['ADMIN']), rejectUser);

// QL routes - approve/reject interns
router.get('/pending-interns', isAuthenticated, hasRole(['QL']), getPendingInterns);
router.post('/approve-intern/:internId', isAuthenticated, hasRole(['QL']), approveIntern);
router.post('/reject-intern/:internId', isAuthenticated, hasRole(['QL']), rejectIntern);

module.exports = router;
