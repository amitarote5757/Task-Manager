const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');

const prisma = new PrismaClient();

// Validation rules
const hrRegistrationValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/\d/).withMessage('Password must contain at least one number'),
];

const qlRegistrationValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/\d/).withMessage('Password must contain at least one number'),
  body('teamName').trim().notEmpty().withMessage('Team name is required'),
];

const internRegistrationValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/\d/).withMessage('Password must contain at least one number'),
  body('qlId').trim().notEmpty().withMessage('Quality Lead selection is required'),
];

// Register HR (requires Admin approval)
const registerHR = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with HR role and PENDING status
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'HR',
        status: 'PENDING',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    res.status(201).json({ 
      message: 'HR registration successful. Your account is pending admin approval.', 
      user 
    });
  } catch (error) {
    console.error('Register HR error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Register QL (requires Admin approval)
const registerQL = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, email, password, teamName } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Check if team name already exists
    const existingTeam = await prisma.user.findFirst({
      where: { 
        teamName: teamName.trim(),
        role: 'QL'
      }
    });
    if (existingTeam) {
      return res.status(400).json({ error: 'Team name already exists. Please choose a different name.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with QL role and PENDING status
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'QL',
        status: 'PENDING',
        teamName: teamName.trim(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        teamName: true,
        createdAt: true,
      },
    });

    res.status(201).json({ 
      message: 'QL registration successful. Your account is pending admin approval.', 
      user 
    });
  } catch (error) {
    console.error('Register QL error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Register Intern (requires QL approval)
const registerIntern = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, email, password, qlId } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Verify QL exists and is approved
    const ql = await prisma.user.findUnique({ 
      where: { id: qlId },
      select: { id: true, role: true, status: true, teamName: true }
    });

    if (!ql || ql.role !== 'QL') {
      return res.status(400).json({ error: 'Invalid Quality Lead selected' });
    }

    if (ql.status !== 'APPROVED') {
      return res.status(400).json({ error: 'Selected Quality Lead is not yet approved' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with INTERN role and PENDING status
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'INTERN',
        status: 'PENDING',
        qlId: qlId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        qlId: true,
        createdAt: true,
      },
    });

    res.status(201).json({ 
      message: 'Intern registration successful. Your account is pending approval from your Quality Lead.', 
      user 
    });
  } catch (error) {
    console.error('Register Intern error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get available QLs (public endpoint for intern registration)
const getAvailableQLs = async (req, res) => {
  try {
    const qls = await prisma.user.findMany({
      where: {
        role: 'QL',
        status: 'APPROVED',
      },
      select: {
        id: true,
        name: true,
        teamName: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    res.json({ qls });
  } catch (error) {
    console.error('Get available QLs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  registerHR,
  registerQL,
  registerIntern,
  getAvailableQLs,
  hrRegistrationValidation,
  qlRegistrationValidation,
  internRegistrationValidation,
};
