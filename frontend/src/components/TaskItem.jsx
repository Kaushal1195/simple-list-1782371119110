import React, { useState } from 'react';

const TaskItem = ({ task, onUpdateTask, onDeleteTask }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);

  const handleToggleComplete = () => {
    onUpdateTask(task.id, { isCompleted: !task.isCompleted });
  };

  const handleEditTitle = () => {
    if (isEditing) {
      if (editedTitle.trim() === '') {
        alert('Task title cannot be empty.');
        return;
      }
      onUpdateTask(task.id, { title: editedTitle });
    }
    setIsEditing(!isEditing);
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
      onDeleteTask(task.id);
    }
  };

  return (
    <li className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm mb-3">
      <div className="flex items-center flex-grow mr-4">
        <input
          type="checkbox"
          checked={task.isCompleted}
          onChange={handleToggleComplete}
          className="mr-3 h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        {isEditing ? (
          <input
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleEditTitle} // Save on blur
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleEditTitle();
              }
            }}
            className="flex-grow p-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            autoFocus
          />
        ) : (
          <span className={`text-lg ${task.isCompleted ? 'line-through text-gray-500' : 'text-gray-800'}`}>
            {task.title}
          </span>
        )}
      </div>
      <div className="flex space-x-2">
        <button
          onClick={handleEditTitle}
          className="px-3 py-1 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition-colors"
        >
          {isEditing ? 'Save' : 'Edit'}
        </button>
        <button
          onClick={handleDelete}
          className="px-3 py-1 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 transition-colors"
        >
          Delete
        </button>
      </div>
    </li>
  );
};

export default TaskItem;
