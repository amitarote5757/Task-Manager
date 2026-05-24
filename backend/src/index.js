require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const cron = require('node-cron');
const { PrismaClient } = require('@prisma/client');
const { getTodayUTC } = require('./utils/time');

// Import routes
const authRoutes = require('./routes/authRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const approvalRoutes = require('./routes/approvalRoutes');
const passwordResetRoutes = require('./routes/passwordResetRoutes');
const projectsRoutes = require('./routes/projectsRoutes');
const usersRoutes = require('./routes/usersRoutes');
const taskTemplatesRoutes = require('./routes/taskTemplatesRoutes');
const tasksRoutes = require('./routes/tasksRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});
const PORT = process.env.PORT || 5000;

// Performance optimizations
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  maxAge: 86400, // Cache preflight requests for 24 hours
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Response compression
const compression = require('compression');
app.use(compression());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/auth', registrationRoutes);
app.use('/api/public', registrationRoutes);
app.use('/api/password-reset', passwordResetRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/task-templates', taskTemplatesRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Task Manager API', status: 'running' });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Cron job to mark absent users (runs daily at midnight)
cron.schedule('0 0 * * *', async () => {
  console.log('Running daily attendance check...');
  try {
    const yesterday = getTodayUTC();
    yesterday.setDate(yesterday.getDate() - 1);

    // Get all users
    const users = await prisma.user.findMany();

    for (const user of users) {
      // Check if attendance record exists for yesterday
      const attendance = await prisma.attendance.findUnique({
        where: {
          userId_date: {
            userId: user.id,
            date: yesterday,
          },
        },
      });

      // If no record exists, create one with ABSENT status
      if (!attendance) {
        await prisma.attendance.create({
          data: {
            userId: user.id,
            date: yesterday,
            status: 'ABSENT',
          },
        });
        console.log(`Marked ${user.email} as ABSENT for ${yesterday.toISOString()}`);
      }
    }

    console.log('Daily attendance check completed');
  } catch (error) {
    console.error('Error in daily attendance check:', error);
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});
