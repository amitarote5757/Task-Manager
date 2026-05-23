const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get pending users for Admin (HR and QL registrations)
const getPendingUsers = async (req, res) => {
  try {
    const pendingUsers = await prisma.user.findMany({
      where: {
        status: 'PENDING',
        role: {
          in: ['HR', 'QL'],
        },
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ pendingUsers });
  } catch (error) {
    console.error('Get pending users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get pending interns for QL
const getPendingInterns = async (req, res) => {
  try {
    const qlId = req.user.userId;

    const pendingInterns = await prisma.user.findMany({
      where: {
        status: 'PENDING',
        role: 'INTERN',
        qlId: qlId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ pendingInterns });
  } catch (error) {
    console.error('Get pending interns error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Approve user (Admin approves HR/QL)
const approveUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const adminId = req.user.userId;

    // Verify user exists and is pending
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true, name: true, email: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.status !== 'PENDING') {
      return res.status(400).json({ error: 'User is not pending approval' });
    }

    if (!['HR', 'QL'].includes(user.role)) {
      return res.status(400).json({ error: 'Only HR and QL users can be approved by Admin' });
    }

    // Approve user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        status: 'APPROVED',
        approvedBy: adminId,
        approvedAt: new Date(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        teamName: true,
        approvedAt: true,
      },
    });

    res.json({ 
      message: `${user.role} user approved successfully`, 
      user: updatedUser 
    });
  } catch (error) {
    console.error('Approve user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Reject user (Admin rejects HR/QL)
const rejectUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // Verify user exists and is pending
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true, name: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.status !== 'PENDING') {
      return res.status(400).json({ error: 'User is not pending approval' });
    }

    if (!['HR', 'QL'].includes(user.role)) {
      return res.status(400).json({ error: 'Only HR and QL users can be rejected by Admin' });
    }

    // Delete the user (rejected users are removed)
    await prisma.user.delete({
      where: { id: userId },
    });

    res.json({ 
      message: `${user.role} registration rejected and removed`, 
    });
  } catch (error) {
    console.error('Reject user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Approve intern (QL approves intern)
const approveIntern = async (req, res) => {
  try {
    const { internId } = req.params;
    const qlId = req.user.userId;

    // Verify intern exists and is pending
    const intern = await prisma.user.findUnique({
      where: { id: internId },
      select: { id: true, role: true, status: true, qlId: true, name: true, email: true },
    });

    if (!intern) {
      return res.status(404).json({ error: 'Intern not found' });
    }

    if (intern.status !== 'PENDING') {
      return res.status(400).json({ error: 'Intern is not pending approval' });
    }

    if (intern.role !== 'INTERN') {
      return res.status(400).json({ error: 'User is not an intern' });
    }

    if (intern.qlId !== qlId) {
      return res.status(403).json({ error: 'You can only approve interns assigned to your team' });
    }

    // Approve intern
    const updatedIntern = await prisma.user.update({
      where: { id: internId },
      data: {
        status: 'APPROVED',
        approvedBy: qlId,
        approvedAt: new Date(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        approvedAt: true,
      },
    });

    res.json({ 
      message: 'Intern approved successfully', 
      intern: updatedIntern 
    });
  } catch (error) {
    console.error('Approve intern error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Reject intern (QL rejects intern)
const rejectIntern = async (req, res) => {
  try {
    const { internId } = req.params;
    const qlId = req.user.userId;

    // Verify intern exists and is pending
    const intern = await prisma.user.findUnique({
      where: { id: internId },
      select: { id: true, role: true, status: true, qlId: true, name: true },
    });

    if (!intern) {
      return res.status(404).json({ error: 'Intern not found' });
    }

    if (intern.status !== 'PENDING') {
      return res.status(400).json({ error: 'Intern is not pending approval' });
    }

    if (intern.role !== 'INTERN') {
      return res.status(400).json({ error: 'User is not an intern' });
    }

    if (intern.qlId !== qlId) {
      return res.status(403).json({ error: 'You can only reject interns assigned to your team' });
    }

    // Delete the intern (rejected users are removed)
    await prisma.user.delete({
      where: { id: internId },
    });

    res.json({ 
      message: 'Intern registration rejected and removed', 
    });
  } catch (error) {
    console.error('Reject intern error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getPendingUsers,
  getPendingInterns,
  approveUser,
  rejectUser,
  approveIntern,
  rejectIntern,
};
