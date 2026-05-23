import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import Navbar from '../components/Navbar';
import AttendanceTable from '../components/AttendanceTable';
import PendingInterns from '../components/PendingInterns';
import { formatDuration } from '../utils/formatIST';

const QLDashboard = () => {
  const [attendance, setAttendance] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const fetchData = async () => {
    try {
      const [attendanceRes, tasksRes, statsRes] = await Promise.all([
        axios.get('/attendance'),
        axios.get('/tasks'),
        axios.get('/dashboard'),
      ]);

      setAttendance(attendanceRes.data.attendance);
      setTasks(tasksRes.data.tasks);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateAttendance = async (attendanceId, newStatus) => {
    try {
      await axios.patch(`/attendance/${attendanceId}`, { status: newStatus });
      await fetchData();
      alert('Attendance status updated successfully');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to update attendance');
    }
  };

  const handleMarkAttendance = async (userId, status) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      await axios.post('/attendance/mark', {
        userId,
        date: today,
        status,
      });
      await fetchData();
      alert(`Marked as ${status} successfully`);
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to mark attendance');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await axios.delete(`/tasks/${taskId}`);
      await fetchData();
      alert('Task deleted successfully');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to delete task');
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await axios.patch(`/tasks/${taskId}`, { status: newStatus });
      await fetchData();
      alert('Task status updated successfully');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to update task status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-xl text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Quality Lead Dashboard</h1>

        {/* Pending Interns Section */}
        <PendingInterns />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Team Members</h3>
            <p className="text-3xl font-bold text-primary-600 mt-2">{stats?.totalInterns || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Present Today</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">{stats?.presentToday || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Absent Today</h3>
            <p className="text-3xl font-bold text-red-600 mt-2">{stats?.absentToday || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Total Tasks</h3>
            <p className="text-3xl font-bold text-purple-600 mt-2">{stats?.tasks?.total || 0}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-3 text-sm font-medium ${
                  activeTab === 'overview'
                    ? 'border-b-2 border-primary-500 text-primary-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                My Team
              </button>
              <button
                onClick={() => setActiveTab('attendance')}
                className={`px-6 py-3 text-sm font-medium ${
                  activeTab === 'attendance'
                    ? 'border-b-2 border-primary-500 text-primary-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Attendance
              </button>
              <button
                onClick={() => setActiveTab('tasks')}
                className={`px-6 py-3 text-sm font-medium ${
                  activeTab === 'tasks'
                    ? 'border-b-2 border-primary-500 text-primary-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Tasks
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Team Member Summaries</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Today Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Today Hours</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Tasks</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Task Hours</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mark Attendance</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {stats?.internSummaries?.map((intern) => (
                        <tr key={intern.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{intern.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{intern.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              intern.todayStatus === 'PRESENT' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {intern.todayStatus}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {intern.todayHours ? `${intern.todayHours}h` : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{intern.tasks.total}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{intern.totalTaskHours}h</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleMarkAttendance(intern.id, 'PRESENT')}
                                className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                                title="Mark Present"
                              >
                                Present
                              </button>
                              <button
                                onClick={() => handleMarkAttendance(intern.id, 'ABSENT')}
                                className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                                title="Mark Absent"
                              >
                                Absent
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'attendance' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Team Attendance Records</h2>
                <AttendanceTable attendance={attendance} />
              </div>
            )}

            {activeTab === 'tasks' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Team Tasks</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Task Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Team Member</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time Spent</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {tasks.map((task) => {
                        const totalMinutes = task.logs.reduce((sum, log) => sum + (log.durationMinutes || 0), 0);
                        return (
                          <tr key={task.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {task.taskTemplate.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.assignee.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <select
                                value={task.status}
                                onChange={(e) => handleUpdateTaskStatus(task.id, e.target.value)}
                                className="text-sm border border-gray-300 rounded px-2 py-1"
                              >
                                <option value="PENDING">PENDING</option>
                                <option value="IN_PROGRESS">IN_PROGRESS</option>
                                <option value="SUBMITTED">SUBMITTED</option>
                                <option value="DONE">DONE</option>
                              </select>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatDuration(totalMinutes)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <button
                                onClick={() => handleDeleteTask(task.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QLDashboard;
