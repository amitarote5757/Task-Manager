const express = require('express');
const {
  registerHR,
  registerQL,
  registerIntern,
  getAvailableQLs,
  hrRegistrationValidation,
  qlRegistrationValidation,
  internRegistrationValidation,
} = require('../controllers/registrationController');
const validateEmail = require('../middleware/validateEmail');

const router = express.Router();

// Public registration endpoints
router.post('/register-hr', validateEmail, hrRegistrationValidation, registerHR);
router.post('/register-ql', validateEmail, qlRegistrationValidation, registerQL);
router.post('/register-intern', validateEmail, internRegistrationValidation, registerIntern);

// Public endpoint to get available QLs for intern registration
router.get('/available-qls', getAvailableQLs);

module.exports = router;
