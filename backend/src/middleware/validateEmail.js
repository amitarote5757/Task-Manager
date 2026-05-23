// Middleware to validate @ethara.ai email domain

const validateEtharaEmail = (req, res, next) => {
  const { email } = req.body;
  
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const etharaEmailRegex = /@ethara\.ai$/i;
  
  if (!etharaEmailRegex.test(email)) {
    return res.status(400).json({ error: 'Only @ethara.ai email addresses are allowed.' });
  }

  next();
};

module.exports = validateEtharaEmail;
