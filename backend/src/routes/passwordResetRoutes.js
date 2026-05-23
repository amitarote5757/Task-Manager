const express = require('express');
const {
  requestPasswordReset,
  resetPassword,
  verifyResetToken,
  requestResetValidation,
  resetPasswordValidation,
} = require('../controllers/passwordResetController');
const validateEmail = require('../middleware/validateEmail');

const router = express.Router();

// Public password reset endpoints
router.post('/request-reset', validateEmail, requestResetValidation, requestPasswordReset);
router.post('/reset-password', resetPasswordValidation, resetPassword);
router.get('/verify-token/:token', verifyResetToken);

module.exports = router;
