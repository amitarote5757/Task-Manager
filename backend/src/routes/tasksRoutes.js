const express = require('express');
const router = express.Router();
const {
  assignTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  startTask,
  submitTask,
  assignTaskValidation,
  submitTaskValidation,
} = require('../controllers/tasksController');
const isAuthenticated = require('../middleware/isAuthenticated');
const hasRole = require('../middleware/hasRole');

// Assign task - ADMIN only
router.post('/assign', isAuthenticated, hasRole(['ADMIN']), assignTaskValidation, assignTask);

// Get all tasks - role-based visibility
router.get('/', isAuthenticated, getAllTasks);

// Get task by ID - role-based visibility
router.get('/:id', isAuthenticated, getTaskById);

// Update task - role-based permissions
router.patch('/:id', isAuthenticated, updateTask);

// Delete task - role-based permissions
router.delete('/:id', isAuthenticated, deleteTask);

// Start task - INTERN only
router.post('/:id/start', isAuthenticated, hasRole(['INTERN']), startTask);

// Submit task - INTERN only
router.post('/:id/submit', isAuthenticated, hasRole(['INTERN']), submitTaskValidation, submitTask);

module.exports = router;
