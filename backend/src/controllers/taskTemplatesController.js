const { PrismaClient } = require('@prisma/client');
const { body, validationResult } = require('express-validator');

const prisma = new PrismaClient();

// Validation rules
const taskTemplateValidation = [
  body('name').trim().notEmpty().withMessage('Task name is required'),
  body('description').optional().trim(),
  body('projectId').notEmpty().withMessage('Project is required'),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']).withMessage('Priority must be LOW, MEDIUM, or HIGH'),
];

// Get all task templates (visible to all roles)
const getAllTaskTemplates = async (req, res) => {
  try {
    const { projectId } = req.query;

    const where = projectId ? { projectId } : {};

    const templates = await prisma.taskTemplate.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        assignments: {
          select: {
            id: true,
            status: true,
            assignee: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    res.json({ templates });
  } catch (error) {
    console.error('Get task templates error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create task template (ADMIN only)
const createTaskTemplate = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, description, projectId, priority } = req.body;

    // Verify project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const template = await prisma.taskTemplate.create({
      data: {
        name,
        description: description || null,
        projectId,
        priority: priority || 'MEDIUM',
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.status(201).json({ message: 'Task template created successfully', template });
  } catch (error) {
    console.error('Create task template error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Task template with this name already exists in this project' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update task template (ADMIN, HR, QL can update priority)
const updateTaskTemplate = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { id } = req.params;
    const { name, description, priority, projectId } = req.body;
    const userRole = req.user.role;

    // HR and QL can only update priority
    if (userRole === 'HR' || userRole === 'QL') {
      if (name || description || projectId) {
        return res.status(403).json({ error: 'HR and QL can only update task priority' });
      }

      const template = await prisma.taskTemplate.update({
        where: { id },
        data: {
          priority: priority || 'MEDIUM',
        },
        include: {
          project: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      return res.json({ message: 'Task priority updated successfully', template });
    }

    // ADMIN can update everything
    const updateData = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (priority) updateData.priority = priority;
    if (projectId) {
      // Verify new project exists
      const project = await prisma.project.findUnique({
        where: { id: projectId },
      });
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }
      updateData.projectId = projectId;
    }

    const template = await prisma.taskTemplate.update({
      where: { id },
      data: updateData,
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.json({ message: 'Task template updated successfully', template });
  } catch (error) {
    console.error('Update task template error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Task template not found' });
    }
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Task template with this name already exists in this project' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete task template (ADMIN only)
const deleteTaskTemplate = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.taskTemplate.delete({
      where: { id },
    });

    res.json({ message: 'Task template deleted successfully' });
  } catch (error) {
    console.error('Delete task template error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Task template not found' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllTaskTemplates,
  createTaskTemplate,
  updateTaskTemplate,
  deleteTaskTemplate,
  taskTemplateValidation,
};
