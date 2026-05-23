const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  changeUserRole,
  deleteUser,
} = require('../controllers/usersController');
const isAuthenticated = require('../middleware/isAuthenticated');
const hasRole = require('../middleware/hasRole');

// All routes require ADMIN role
router.get('/', isAuthenticated, hasRole(['ADMIN']), getAllUsers);
router.patch('/:id/role', isAuthenticated, hasRole(['ADMIN']), changeUserRole);
router.delete('/:id', isAuthenticated, hasRole(['ADMIN']), deleteUser);

module.exports = router;
