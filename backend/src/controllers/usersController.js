const { PrismaClient } = require('@prisma/client');
const { getTodayUTC } = require('../utils/time');

const prisma = new PrismaClient();

// Get all users (ADMIN only)
const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        last_login_at: true,
        last_logout_at: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Get today's attendance for each user
    const today = getTodayUTC();
    const usersWithAttendance = await Promise.all(
      users.map(async (user) => {
        const todayAttendance = await prisma.attendance.findUnique({
          where: {
            userId_date: {
              userId: user.id,
              date: today,
            },
          },
        });

        return {
          ...user,
          todayStatus: todayAttendance?.status || 'ABSENT',
        };
      })
    );

    res.json({ users: usersWithAttendance });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Change user role (ADMIN only)
const changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['ADMIN', 'HR', 'QL', 'INTERN'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    res.json({ message: 'Role updated successfully', user });
  } catch (error) {
    console.error('Change user role error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete user (ADMIN only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent self-deletion
    if (id === req.user.userId) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    await prisma.user.delete({
      where: { id },
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllUsers,
  changeUserRole,
  deleteUser,
};
