const { PrismaClient } = require('@prisma/client');
const { normalizeToMidnightUTC } = require('../utils/time');

const prisma = new PrismaClient();

// Get attendance records (role-based visibility)
const getAttendance = async (req, res) => {
  try {
    const { userId, role } = req.user;
    const { startDate, endDate, userId: filterUserId } = req.query;

    let whereClause = {};

    // INTERN can only see their own attendance
    if (role === 'INTERN') {
      whereClause.userId = userId;
    } else if (role === 'QL') {
      // QL can only see their team's attendance
      if (filterUserId) {
        // Verify the user belongs to QL's team
        const intern = await prisma.user.findUnique({
          where: { id: filterUserId },
          select: { qlId: true }
        });
        if (intern && intern.qlId === userId) {
          whereClause.userId = filterUserId;
        } else {
          return res.status(403).json({ error: 'You can only view attendance of your team members' });
        }
      } else {
        // Get all team members
        const teamMembers = await prisma.user.findMany({
          where: { 
            qlId: userId,
            status: 'APPROVED'
          },
          select: { id: true }
        });
        whereClause.userId = {
          in: teamMembers.map(m => m.id)
        };
      }
    } else if (filterUserId) {
      // ADMIN, HR can filter by specific user
      whereClause.userId = filterUserId;
    }

    // Date range filter
    if (startDate || endDate) {
      whereClause.date = {};
      if (startDate) {
        whereClause.date.gte = normalizeToMidnightUTC(new Date(startDate));
      }
      if (endDate) {
        whereClause.date.lte = normalizeToMidnightUTC(new Date(endDate));
      }
    }

    const attendance = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    res.json({ attendance });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get attendance for specific user (ADMIN, HR, QL only)
const getUserAttendance = async (req, res) => {
  try {
    const { userId } = req.params;

    const attendance = await prisma.attendance.findMany({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    res.json({ attendance });
  } catch (error) {
    console.error('Get user attendance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update attendance status (ADMIN, HR, QL)
const updateAttendanceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { userId: currentUserId, role } = req.user;

    if (!['PRESENT', 'ABSENT', 'LEAVE'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Get the attendance record
    const attendanceRecord = await prisma.attendance.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            qlId: true,
          },
        },
      },
    });

    if (!attendanceRecord) {
      return res.status(404).json({ error: 'Attendance record not found' });
    }

    // QL can only update their team members' attendance
    if (role === 'QL' && attendanceRecord.user.qlId !== currentUserId) {
      return res.status(403).json({ error: 'You can only update attendance of your team members' });
    }

    const attendance = await prisma.attendance.update({
      where: { id },
      data: { status },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.json({ message: 'Attendance status updated successfully', attendance });
  } catch (error) {
    console.error('Update attendance status error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Attendance record not found' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Mark attendance manually (ADMIN, QL)
const markAttendance = async (req, res) => {
  try {
    const { userId, date, status } = req.body;
    const { userId: currentUserId, role } = req.user;

    if (!userId || !date || !status) {
      return res.status(400).json({ error: 'userId, date, and status are required' });
    }

    if (!['PRESENT', 'ABSENT', 'LEAVE'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Verify the user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, qlId: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // QL can only mark attendance for their team members
    if (role === 'QL' && user.qlId !== currentUserId) {
      return res.status(403).json({ error: 'You can only mark attendance for your team members' });
    }

    const attendanceDate = normalizeToMidnightUTC(new Date(date));

    // Create or update attendance record
    const attendance = await prisma.attendance.upsert({
      where: {
        userId_date: {
          userId,
          date: attendanceDate,
        },
      },
      update: {
        status,
      },
      create: {
        userId,
        date: attendanceDate,
        status,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.json({ message: 'Attendance marked successfully', attendance });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAttendance,
  getUserAttendance,
  updateAttendanceStatus,
  markAttendance,
};
