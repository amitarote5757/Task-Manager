import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import Timer from '../components/Timer';
import AttendanceTable from '../components/AttendanceTable';
import { formatISTTime } from '../utils/formatIST';
import { useAuth } from '../context/AuthContext';

const InternDashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [promptText, setPromptText] = useState('');
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [tasksRes, attendanceRes, statsRes] = await Promise.all([
        axios.get('/tasks'),
        axios.get('/attendance'),
        axios.get('/dashboard'),
      ]);

      setTasks(tasksRes.data.tasks);
      setAttendance(attendanceRes.data.attendance);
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

  const handleStartTask = async (taskId) => {
    setIsStarting(true);
    try {
      await axios.post(`/tasks/${taskId}/start`);
      await fetchData();
      setPromptText('');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to start task');
    } finally {
      setIsStarting(false);
    }
  };

  const handleSubmitTask = async (taskId) => {
    if (promptText.length < 10) {
      alert('Prompt text must be at least 10 characters');
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post(`/tasks/${taskId}/submit`, { promptText });
      await fetchData();
      setPromptText('');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to submit task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inProgressTask = tasks.find(t => t.status === 'IN_PROGRESS');
  const activeLog = inProgressTask?.logs?.[0];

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
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Intern Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Attendance Streak</h3>
            <p className="text-3xl font-bold text-primary-600 mt-2">{stats?.attendanceStreak || 0} days</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Pending Tasks</h3>
            <p className="text-3xl font-bold text-yellow-600 mt-2">{stats?.tasks?.pending || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Submitted Tasks</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">{stats?.tasks?.submitted || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Total Task Hours</h3>
            <p className="text-3xl font-bold text-purple-600 mt-2">{stats?.totalTaskHours || 0}h</p>
          </div>
        </div>

        {/* Today's Attendance */}
        {attendance.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Today's Attendance</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <p className="text-lg font-semibold text-green-600">{attendance[0].status}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Login Time</p>
                <p className="text-lg font-semibold">{attendance[0].loginTime ? formatISTTime(attendance[0].loginTime) : 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Hours Today</p>
                <p className="text-lg font-semibold">{attendance[0].totalHours ? `${attendance[0].totalHours}h` : 'In Progress'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Active Task Timer */}
        {inProgressTask && activeLog && (
          <div className="bg-primary-50 border-2 border-primary-200 rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Task In Progress</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-medium">{inProgressTask.taskTemplate.name}</p>
                <p className="text-sm text-gray-600">Started at {formatISTTime(activeLog.startTime)}</p>
              </div>
              <Timer startTime={activeLog.startTime} />
            </div>
          </div>
        )}

        {/* My Tasks */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">My Tasks</h2>
          {tasks.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-500">No tasks assigned yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onStart={handleStartTask}
                  onSubmit={handleSubmitTask}
                  promptText={promptText}
                  setPromptText={setPromptText}
                  isStarting={isStarting}
                  isSubmitting={isSubmitting}
                />
              ))}
            </div>
          )}
        </div>

        {/* Attendance History */}
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">My Attendance History</h2>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <AttendanceTable attendance={attendance} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternDashboard;
