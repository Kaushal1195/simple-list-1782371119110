import React from 'react';
import TaskItem from './TaskItem';

const TaskList = ({ tasks, onUpdateTask, onDeleteTask, loading, error }) => {
  if (loading) {
    return <p className="text-center text-gray-600 text-lg mt-8">Loading tasks...</p>;
  }

  if (error) {
    return <p className="text-center text-red-600 text-lg mt-8">Error: {error}</p>;
  }

  if (tasks.length === 0) {
    return (
      <p className="text-center text-gray-600 text-lg mt-8 p-4 bg-white rounded-lg shadow-sm">
        No tasks yet! Start by adding a new task above.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onUpdateTask={onUpdateTask}
          onDeleteTask={onDeleteTask}
        />
      ))}
    </ul>
  );
};

export default TaskList;
