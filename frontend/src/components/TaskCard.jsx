import React from 'react';

const TaskCard = ({ task, onStart, onSubmit, promptText, setPromptText, isStarting, isSubmitting }) => {
  const statusColors = {
    PENDING: 'bg-gray-100 text-gray-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    SUBMITTED: 'bg-green-100 text-green-800',
    DONE: 'bg-purple-100 text-purple-800',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{task.taskTemplate.name}</h3>
          {task.taskTemplate.description && (
            <p className="text-sm text-gray-600 mt-1">{task.taskTemplate.description}</p>
          )}
          <p className="text-xs text-gray-500 mt-2">Task ID: {task.id}</p>
        </div>
        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${statusColors[task.status]}`}>
          {task.status.replace('_', ' ')}
        </span>
      </div>

      {task.status === 'PENDING' && (
        <button
          onClick={() => onStart(task.id)}
          disabled={isStarting}
          className="w-full bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50"
        >
          {isStarting ? 'Starting...' : 'Start Task'}
        </button>
      )}

      {task.status === 'IN_PROGRESS' && (
        <div className="space-y-4">
          <textarea
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Describe your work (minimum 10 characters)..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            rows="4"
          />
          <button
            onClick={() => onSubmit(task.id)}
            disabled={isSubmitting || promptText.length < 10}
            className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Task'}
          </button>
        </div>
      )}

      {(task.status === 'SUBMITTED' || task.status === 'DONE') && task.logs && task.logs.length > 0 && (
        <div className="mt-4 p-4 bg-gray-50 rounded-md">
          <p className="text-sm text-gray-600">
            <strong>Submitted:</strong> {new Date(task.logs[0].submittedAt).toLocaleString()}
          </p>
          {task.logs[0].durationMinutes && (
            <p className="text-sm text-gray-600">
              <strong>Duration:</strong> {Math.floor(task.logs[0].durationMinutes / 60)}h {task.logs[0].durationMinutes % 60}m
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskCard;
