const db = require('../db');

// Helper function to convert snake_case to camelCase for API responses
const formatTask = (task) => {
  if (!task) return null;
  return {
    id: task.id,
    title: task.title,
    isCompleted: task.is_completed,
    createdAt: task.created_at,
    updatedAt: task.updated_at,
  };
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  const { title } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ message: 'Task title is required.' });
  }

  try {
    const result = await db.query(
      'INSERT INTO tasks (title) VALUES ($1) RETURNING id, title, is_completed, created_at, updated_at',
      [title.trim()]
    );
    res.status(201).json(formatTask(result.rows[0]));
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ message: 'Server error while creating task.' });
  }
};

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
const getAllTasks = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, title, is_completed, created_at, updated_at FROM tasks ORDER BY created_at DESC'
    );
    res.status(200).json(result.rows.map(formatTask));
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ message: 'Server error while fetching tasks.' });
  }
};

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query(
      'SELECT id, title, is_completed, created_at, updated_at FROM tasks WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    res.status(200).json(formatTask(result.rows[0]));
  } catch (error) {
    console.error('Error fetching task by ID:', error);
    res.status(500).json({ message: 'Server error while fetching task.' });
  }
};


// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, isCompleted } = req.body;

  // Validate input
  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    return res.status(400).json({ message: 'Task title must be a non-empty string.' });
  }
  if (isCompleted !== undefined && typeof isCompleted !== 'boolean') {
    return res.status(400).json({ message: 'isCompleted must be a boolean value.' });
  }

  // If neither title nor isCompleted is provided, there's nothing to update
  if (title === undefined && isCompleted === undefined) {
    return res.status(400).json({ message: 'No update data provided.' });
  }

  let queryParts = [];
  let queryValues = [];
  let paramIndex = 1;

  if (title !== undefined) {
    queryParts.push(`title = $${paramIndex++}`);
    queryValues.push(title.trim());
  }
  if (isCompleted !== undefined) {
    queryParts.push(`is_completed = $${paramIndex++}`);
    queryValues.push(isCompleted);
  }

  queryValues.push(id); // Add id as the last parameter

  try {
    const result = await db.query(
      `UPDATE tasks SET ${queryParts.join(', ')} WHERE id = $${paramIndex} RETURNING id, title, is_completed, created_at, updated_at`,
      queryValues
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    res.status(200).json(formatTask(result.rows[0]));
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ message: 'Server error while updating task.' });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    res.status(200).json({ message: 'Task deleted successfully.' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ message: 'Server error while deleting task.' });
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
