const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');

// All task routes are protected
router.use(protect);

// STRUCTURE: Complete the route definitions for task management
router.route('/')
  .post(createTask) // Create a new task
  .get(getAllTasks); // Get all tasks

router.route('/:id')
  .get(getTaskById) // Get a single task by ID
  .put(updateTask) // Update a task
  .delete(deleteTask); // Delete a task

module.exports = router;
