const { PrismaClient } = require('@prisma/client');
const { body, validationResult } = require('express-validator');
const { calculateMinutes } = require('../utils/time');

const prisma = new PrismaClient();

// Validation rules
const assignTaskValidation = [
  body('taskTemplateId').notEmpty().withMessage('Task template ID is required'),
  body('assignedTo').notEmpty().withMessage('Assignee user ID is required'),
];

const submitTaskValidation = [
  body('promptText')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Prompt text must be at least 10 characters'),
];

// Assign task (ADMIN only)
const assignTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { taskTemplateId, assignedTo } = req.body;
    const assignedBy = req.user.userId;

    // Verify task template exists
    const template = await prisma.taskTemplate.findUnique({
      where: { id: taskTemplateId },
    });

    if (!template) {
      return res.status(404).json({ error: 'Task template not found' });
    }

    // Verify assignee exists and is an INTERN
    const assignee = await prisma.user.findUnique({
      where: { id: assignedTo },
    });

    if (!assignee) {
      return res.status(404).json({ error: 'Assignee not found' });
    }

    if (assignee.role !== 'INTERN') {
      return res.status(400).json({ error: 'Tasks can only be assigned to INTERNs' });
    }

    // Create task assignment
    const assignment = await prisma.taskAssignment.create({
      data: {
        taskTemplateId,
        assignedTo,
        assignedBy,
      },
      include: {
        taskTemplate: true,
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.status(201).json({ message: 'Task assigned successfully', assignment });
  } catch (error) {
    console.error('Assign task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all tasks (role-based visibility)
const getAllTasks = async (req, res) => {
  try {
    const { userId, role } = req.user;

    let whereClause = {};

    // INTERN can only see their own tasks
    if (role === 'INTERN') {
      whereClause.assignedTo = userId;
    } else if (role === 'QL') {
      // QL can only see their team's tasks
      const teamMembers = await prisma.user.findMany({
        where: { 
          qlId: userId,
          status: 'APPROVED'
        },
        select: { id: true }
      });
      whereClause.assignedTo = {
        in: teamMembers.map(m => m.id)
      };
    }
    // ADMIN, HR can see all tasks

    const tasks = await prisma.taskAssignment.findMany({
      where: whereClause,
      include: {
        taskTemplate: true,
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        logs: {
          orderBy: {
            startTime: 'desc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ tasks });
  } catch (error) {
    console.error('Get all tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get task by ID
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, role } = req.user;

    const task = await prisma.taskAssignment.findUnique({
      where: { id },
      include: {
        taskTemplate: true,
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        logs: {
          orderBy: {
            startTime: 'desc',
          },
        },
      },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // INTERN can only see their own tasks
    if (role === 'INTERN' && task.assignedTo !== userId) {
      return res.status(403).json({ error: 'Forbidden: You can only view your own tasks' });
    }

    res.json({ task });
  } catch (error) {
    console.error('Get task by ID error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update task
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, role } = req.user;
    const { status } = req.body;

    const task = await prisma.taskAssignment.findUnique({
      where: { id },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // INTERN can only update their own tasks
    if (role === 'INTERN' && task.assignedTo !== userId) {
      return res.status(403).json({ error: 'Forbidden: You can only update your own tasks' });
    }

    // Validate status
    if (status && !['PENDING', 'IN_PROGRESS', 'SUBMITTED', 'DONE'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updatedTask = await prisma.taskAssignment.update({
      where: { id },
      data: { status },
      include: {
        taskTemplate: true,
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.json({ message: 'Task updated successfully', task: updatedTask });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete task
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, role } = req.user;

    const task = await prisma.taskAssignment.findUnique({
      where: { id },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // INTERN can only delete their own unsubmitted tasks
    if (role === 'INTERN') {
      if (task.assignedTo !== userId) {
        return res.status(403).json({ error: 'Forbidden: You can only delete your own tasks' });
      }
      if (task.status === 'SUBMITTED' || task.status === 'DONE') {
        return res.status(400).json({ error: 'Cannot delete submitted or completed tasks' });
      }
    }

    await prisma.taskAssignment.delete({
      where: { id },
    });

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Start task (INTERN only)
const startTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const task = await prisma.taskAssignment.findUnique({
      where: { id },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (task.assignedTo !== userId) {
      return res.status(403).json({ error: 'Forbidden: You can only start your own tasks' });
    }

    if (task.status === 'SUBMITTED' || task.status === 'DONE') {
      return res.status(400).json({ error: 'Task is already submitted or completed' });
    }

    // Check if user has any other task in progress
    const inProgressTask = await prisma.taskAssignment.findFirst({
      where: {
        assignedTo: userId,
        status: 'IN_PROGRESS',
        id: { not: id },
      },
    });

    if (inProgressTask) {
      return res.status(400).json({ error: 'You already have a task in progress. Please submit it first.' });
    }

    // Create task log with start time
    const startTime = new Date();
    const taskLog = await prisma.taskLog.create({
      data: {
        taskAssignmentId: id,
        userId,
        startTime,
      },
    });

    // Update task status to IN_PROGRESS
    const updatedTask = await prisma.taskAssignment.update({
      where: { id },
      data: { status: 'IN_PROGRESS' },
      include: {
        taskTemplate: true,
        logs: true,
      },
    });

    res.json({ message: 'Task started successfully', task: updatedTask, log: taskLog });
  } catch (error) {
    console.error('Start task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Submit task (INTERN only)
const submitTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { promptText } = req.body;

    const task = await prisma.taskAssignment.findUnique({
      where: { id },
      include: {
        logs: {
          where: {
            userId,
            endTime: null,
          },
          orderBy: {
            startTime: 'desc',
          },
          take: 1,
        },
      },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (task.assignedTo !== userId) {
      return res.status(403).json({ error: 'Forbidden: You can only submit your own tasks' });
    }

    if (task.status !== 'IN_PROGRESS') {
      return res.status(400).json({ error: 'Task must be in progress to submit' });
    }

    if (!task.logs || task.logs.length === 0) {
      return res.status(400).json({ error: 'No active task log found. Please start the task first.' });
    }

    const activeLog = task.logs[0];
    const endTime = new Date();
    const durationMinutes = calculateMinutes(activeLog.startTime, endTime);

    // Update task log
    await prisma.taskLog.update({
      where: { id: activeLog.id },
      data: {
        endTime,
        durationMinutes,
        promptText,
        submittedAt: endTime,
      },
    });

    // Update task status to SUBMITTED
    const updatedTask = await prisma.taskAssignment.update({
      where: { id },
      data: { status: 'SUBMITTED' },
      include: {
        taskTemplate: true,
        logs: true,
      },
    });

    res.json({ message: 'Task submitted successfully', task: updatedTask });
  } catch (error) {
    console.error('Submit task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  assignTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  startTask,
  submitTask,
  assignTaskValidation,
  submitTaskValidation,
};
