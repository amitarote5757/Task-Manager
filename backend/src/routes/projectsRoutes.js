const express = require('express');
const {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  createProjectValidation,
  updateProjectValidation,
} = require('../controllers/projectsController');
const isAuthenticated = require('../middleware/isAuthenticated');
const hasRole = require('../middleware/hasRole');

const router = express.Router();

// All authenticated users can view projects
router.get('/', isAuthenticated, getAllProjects);
router.get('/:id', isAuthenticated, getProjectById);

// Only ADMIN can create, update, delete projects
router.post('/', isAuthenticated, hasRole(['ADMIN']), createProjectValidation, createProject);
router.put('/:id', isAuthenticated, hasRole(['ADMIN']), updateProjectValidation, updateProject);
router.delete('/:id', isAuthenticated, hasRole(['ADMIN']), deleteProject);

module.exports = router;
