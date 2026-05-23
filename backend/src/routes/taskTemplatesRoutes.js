const express = require('express');
const router = express.Router();
const {
  getAllTaskTemplates,
  createTaskTemplate,
  updateTaskTemplate,
  deleteTaskTemplate,
  taskTemplateValidation,
} = require('../controllers/taskTemplatesController');
const isAuthenticated = require('../middleware/isAuthenticated');
const hasRole = require('../middleware/hasRole');

// Get all templates - accessible to all authenticated users
router.get('/', isAuthenticated, getAllTaskTemplates);

// ADMIN only routes
router.post('/', isAuthenticated, hasRole(['ADMIN']), taskTemplateValidation, createTaskTemplate);
router.delete('/:id', isAuthenticated, hasRole(['ADMIN']), deleteTaskTemplate);

// ADMIN, HR, QL can update (HR/QL can only update priority)
router.put('/:id', isAuthenticated, hasRole(['ADMIN', 'HR', 'QL']), updateTaskTemplate);

module.exports = router;
