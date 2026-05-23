// Utility functions for time handling

// Get current date normalized to midnight UTC
const getTodayUTC = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

// Normalize any date to midnight UTC
const normalizeToMidnightUTC = (date) => {
  const d = new Date(date);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

// Calculate hours between two dates
const calculateHours = (startTime, endTime) => {
  const diff = new Date(endTime) - new Date(startTime);
  return parseFloat((diff / (1000 * 60 * 60)).toFixed(2));
};

// Calculate minutes between two dates
const calculateMinutes = (startTime, endTime) => {
  const diff = new Date(endTime) - new Date(startTime);
  return Math.floor(diff / (1000 * 60));
};

module.exports = {
  getTodayUTC,
  normalizeToMidnightUTC,
  calculateHours,
  calculateMinutes,
};
