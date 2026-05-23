const express = require('express');
const router = express.Router();
const {
  register,
  login,
  logout,
  refresh,
  getMe,
  registerValidation,
  loginValidation,
} = require('../controllers/authController');
const isAuthenticated = require('../middleware/isAuthenticated');
const validateEtharaEmail = require('../middleware/validateEmail');

// Public routes
router.post('/register', registerValidation, validateEtharaEmail, register);
router.post('/login', loginValidation, validateEtharaEmail, login);
router.post('/refresh', refresh);

// Protected routes
router.post('/logout', isAuthenticated, logout);
router.get('/me', isAuthenticated, getMe);

module.exports = router;
