const { PrismaClient } = require('@prisma/client');
const { getTodayUTC } = require('../utils/time');

const prisma = new PrismaClient();

// Get dashboard stats (role-based)
const getDashboardStats = async (req, res) => {
  try {
    const { userId, role } = req.user;
    const today = getTodayUTC();

    if (role === 'INTERN') {
      // INTERN dashboard
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          attendances: {
            orderBy: { date: 'desc' },
            take: 30,
          },
          assignedTasks: {
            include: {
              taskTemplate: true,
              logs: true,
            },
          },
        },
      });

      // Calculate attendance streak
      let streak = 0;
      const sortedAttendance = user.attendances.sort((a, b) => b.date - a.date);
      for (const att of sortedAttendance) {
        if (att.status === 'PRESENT') {
          streak++;
        } else {
          break;
        }
      }

      // Task stats
      const pendingTasks = user.assignedTasks.filter(t => t.status === 'PENDING').length;
      const inProgressTasks = user.assignedTasks.filter(t => t.status === 'IN_PROGRESS').length;
      const submittedTasks = user.assignedTasks.filter(t => t.status === 'SUBMITTED').length;
      const doneTasks = user.assignedTasks.filter(t => t.status === 'DONE').length;

      // Total task hours
      const totalMinutes = user.assignedTasks.reduce((sum, task) => {
        const taskMinutes = task.logs.reduce((logSum, log) => {
          return logSum + (log.durationMinutes || 0);
        }, 0);
        return sum + taskMinutes;
      }, 0);
      const totalHours = (totalMinutes / 60).toFixed(2);

      res.json({
        attendanceStreak: streak,
        tasks: {
          pending: pendingTasks,
          inProgress: inProgressTasks,
          submitted: submittedTasks,
          done: doneTasks,
          total: user.assignedTasks.length,
        },
        totalTaskHours: parseFloat(totalHours),
      });
    } else {
      // ADMIN, HR, QL dashboard
      let internFilter = { 
        role: 'INTERN',
        status: 'APPROVED' // Only show approved interns
      };
      
      // If QL, filter by their team
      if (role === 'QL') {
        internFilter.qlId = userId;
      }

      const interns = await prisma.user.findMany({
        where: internFilter,
        include: {
          attendances: {
            where: { date: today },
          },
          assignedTasks: {
            include: {
              taskTemplate: true,
              logs: true,
            },
          },
        },
      });

      const totalInterns = interns.length;
      const presentToday = interns.filter(i => i.attendances[0]?.status === 'PRESENT').length;
      const absentToday = totalInterns - presentToday;

      // Task stats - filter by team for QL
      let taskFilter = {};
      if (role === 'QL') {
        const internIds = interns.map(i => i.id);
        taskFilter = {
          assignedTo: {
            in: internIds
          }
        };
      }

      const allTasks = await prisma.taskAssignment.findMany({
        where: taskFilter,
        include: {
          logs: true,
        },
      });

      const totalTasks = allTasks.length;
      const pendingTasks = allTasks.filter(t => t.status === 'PENDING').length;
      const inProgressTasks = allTasks.filter(t => t.status === 'IN_PROGRESS').length;
      const submittedTasks = allTasks.filter(t => t.status === 'SUBMITTED').length;
      const doneTasks = allTasks.filter(t => t.status === 'DONE').length;

      // Per-intern summary
      const internSummaries = interns.map(intern => {
        const todayAttendance = intern.attendances[0];
        const taskStats = {
          pending: intern.assignedTasks.filter(t => t.status === 'PENDING').length,
          inProgress: intern.assignedTasks.filter(t => t.status === 'IN_PROGRESS').length,
          submitted: intern.assignedTasks.filter(t => t.status === 'SUBMITTED').length,
          done: intern.assignedTasks.filter(t => t.status === 'DONE').length,
          total: intern.assignedTasks.length,
        };

        const totalMinutes = intern.assignedTasks.reduce((sum, task) => {
          const taskMinutes = task.logs.reduce((logSum, log) => {
            return logSum + (log.durationMinutes || 0);
          }, 0);
          return sum + taskMinutes;
        }, 0);

        return {
          id: intern.id,
          name: intern.name,
          email: intern.email,
          todayStatus: todayAttendance?.status || 'ABSENT',
          todayLoginTime: todayAttendance?.loginTime,
          todayLogoutTime: todayAttendance?.logoutTime,
          todayHours: todayAttendance?.totalHours,
          tasks: taskStats,
          totalTaskMinutes: totalMinutes,
          totalTaskHours: parseFloat((totalMinutes / 60).toFixed(2)),
        };
      });

      res.json({
        totalInterns,
        presentToday,
        absentToday,
        tasks: {
          total: totalTasks,
          pending: pendingTasks,
          inProgress: inProgressTasks,
          submitted: submittedTasks,
          done: doneTasks,
        },
        internSummaries,
      });
    }
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getDashboardStats,
};
