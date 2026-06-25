// This file contains automated backend tests for the To-Do List API using Jest.
// We'll simulate API interactions with a mock in-memory data store.

// Mock data store for tasks
let tasks = [];
let nextId = 1;

// Helper function to reset the mock data store before each test
const resetTasks = () => {
  tasks = [];
  nextId = 1;
};

// Simulate API responses
const mockApiResponse = (statusCode, body = null) => ({
  status: statusCode,
  body: body,
});

// Simulate backend API functions
const api = {
  // POST /tasks
  createTask: (title) => {
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return mockApiResponse(400, { message: 'Task title is required.' });
    }
    const newTask = {
      id: nextId++,
      title: title.trim(),
      isCompleted: false,
    };
    tasks.push(newTask);
    return mockApiResponse(201, newTask);
  },

  // GET /tasks
  getAllTasks: () => {
    return mockApiResponse(200, tasks);
  },

  // GET /tasks/:id (Implicit, but good for backend)
  getTaskById: (id) => {
    const taskId = parseInt(id, 10);
    if (isNaN(taskId)) {
      return mockApiResponse(400, { message: 'Invalid task ID format.' });
    }
    const task = tasks.find(t => t.id === taskId);
    if (!task) {
      return mockApiResponse(404, { message: 'Task not found.' });
    }
    return mockApiResponse(200, task);
  },

  // PUT /tasks/:id
  updateTask: (id, updates) => {
    const taskId = parseInt(id, 10);
    if (isNaN(taskId)) {
      return mockApiResponse(400, { message: 'Invalid task ID format.' });
    }

    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) {
      return mockApiResponse(404, { message: 'Task not found.' });
    }

    const currentTask = tasks[taskIndex];
    const updatedTask = { ...currentTask };

    if (updates.title !== undefined) {
      if (typeof updates.title !== 'string' || updates.title.trim() === '') {
        return mockApiResponse(400, { message: 'Task title cannot be empty or invalid.' });
      }
      updatedTask.title = updates.title.trim();
    }

    if (updates.isCompleted !== undefined) {
      if (typeof updates.isCompleted !== 'boolean') {
        return mockApiResponse(400, { message: 'isCompleted must be a boolean.' });
      }
      updatedTask.isCompleted = updates.isCompleted;
    }

    // If no valid updates were provided, return the current task
    if (Object.keys(updates).length === 0 || (updates.title === undefined && updates.isCompleted === undefined)) {
        return mockApiResponse(200, currentTask);
    }

    tasks[taskIndex] = updatedTask;
    return mockApiResponse(200, updatedTask);
  },

  // DELETE /tasks/:id
  deleteTask: (id) => {
    const taskId = parseInt(id, 10);
    if (isNaN(taskId)) {
      return mockApiResponse(400, { message: 'Invalid task ID format.' });
    }

    const initialLength = tasks.length;
    tasks = tasks.filter(t => t.id !== taskId);
    if (tasks.length === initialLength) {
      return mockApiResponse(404, { message: 'Task not found.' });
    }
    return mockApiResponse(204); // No Content
  },
};

describe('Backend API Tests for To-Do List', () => {
  beforeEach(() => {
    resetTasks(); // Ensure a clean state before each test
  });

  // Feature: Task Creation
  describe('POST /tasks - Task Creation', () => {
    // AC: Given the user is on the To-Do list interface, When they enter a task title (e.g., "Buy groceries") and submit it, Then a new task with the provided title and a default `isCompleted` status of `false` is added to the list and displayed.
    test('should create a new task with a valid title and default isCompleted: false', () => {
      const response = api.createTask('Buy groceries');
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('Buy groceries');
      expect(response.body.isCompleted).toBe(false);
      expect(tasks).toHaveLength(1);
    });

    // Edge Case: Empty Task Title
    test('should return 400 if task title is empty', () => {
      const response = api.createTask('');
      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Task title is required.');
      expect(tasks).toHaveLength(0);
    });

    test('should return 400 if task title is only whitespace', () => {
      const response = api.createTask('   ');
      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Task title is required.');
      expect(tasks).toHaveLength(0);
    });

    // Edge Case: Invalid Input Data Type (for title, though `isCompleted` is default)
    test('should return 400 if title is not a string', () => {
      const response = api.createTask(123); // Simulating sending a number as title
      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Task title is required.'); // Our mock handles this as "not a string" implicitly
      expect(tasks).toHaveLength(0);
    });
  });

  // Feature: View All Tasks
  describe('GET /tasks - View All Tasks', () => {
    // AC: Given there are existing tasks in the system, When the user accesses the To-Do list application, Then all tasks are retrieved and displayed, showing their title and completion status.
    test('should retrieve all existing tasks', () => {
      api.createTask('Task 1');
      api.createTask('Task 2');
      const response = api.getAllTasks();
      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0].title).toBe('Task 1');
      expect(response.body[1].title).toBe('Task 2');
    });

    // Edge Case: Empty Task List
    test('should return an empty array if no tasks exist', () => {
      const response = api.getAllTasks();
      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });
  });

  // Feature: Update Task Title
  describe('PUT /tasks/:id - Update Task Title', () => {
    let taskId;
    beforeEach(() => {
      const createResponse = api.createTask('Original Title');
      taskId = createResponse.body.id;
    });

    // AC: Given an existing task (e.g., "Buy groceries") is displayed, When the user edits the task's title (e.g., to "Buy milk and bread") and saves the change, Then the task's title is updated and reflected in the list.
    test('should update an existing task\'s title', () => {
      const response = api.updateTask(taskId, { title: 'Updated Title' });
      expect(response.status).toBe(200);
      expect(response.body.id).toBe(taskId);
      expect(response.body.title).toBe('Updated Title');
      expect(tasks.find(t => t.id === taskId).title).toBe('Updated Title');
    });

    // Edge Case: Non-existent Task ID
    test('should return 404 if task ID does not exist', () => {
      const response = api.updateTask(999, { title: 'Non-existent' });
      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Task not found.');
    });

    // Edge Case: Invalid Input Data Type (for title)
    test('should return 400 if new title is not a string', () => {
      const response = api.updateTask(taskId, { title: 123 });
      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Task title cannot be empty or invalid.');
    });

    test('should return 400 if new title is empty', () => {
      const response = api.updateTask(taskId, { title: '' });
      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Task title cannot be empty or invalid.');
    });

    test('should return 400 if new title is only whitespace', () => {
      const response = api.updateTask(taskId, { title: '   ' });
      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Task title cannot be empty or invalid.');
    });
  });

  // Feature: Update Task Completion Status
  describe('PUT /tasks/:id - Update Task Completion Status', () => {
    let taskId;
    beforeEach(() => {
      const createResponse = api.createTask('Task for Completion');
      taskId = createResponse.body.id;
    });

    // AC: Given an existing task (e.g., "Prepare presentation") with `isCompleted: false` is displayed, When the user marks the task as complete, Then the task's `isCompleted` status changes to `true`.
    test('should mark a task as complete', () => {
      const response = api.updateTask(taskId, { isCompleted: true });
      expect(response.status).toBe(200);
      expect(response.body.id).toBe(taskId);
      expect(response.body.isCompleted).toBe(true);
      expect(tasks.find(t => t.id === taskId).isCompleted).toBe(true);
    });

    // AC: Given an existing task (e.g., "Send email") with `isCompleted: true` is displayed, When the user marks the task as incomplete, Then the task's `isCompleted` status changes to `false`.
    test('should mark a task as incomplete', () => {
      api.updateTask(taskId, { isCompleted: true }); // First mark as complete
      const response = api.updateTask(taskId, { isCompleted: false }); // Then mark as incomplete
      expect(response.status).toBe(200);
      expect(response.body.id).toBe(taskId);
      expect(response.body.isCompleted).toBe(false);
      expect(tasks.find(t => t.id === taskId).isCompleted).toBe(false);
    });

    // Edge Case: Non-existent Task ID
    test('should return 404 if task ID does not exist when updating completion status', () => {
      const response = api.updateTask(999, { isCompleted: true });
      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Task not found.');
    });

    // Edge Case: Invalid Input Data Type (for isCompleted)
    test('should return 400 if isCompleted is not a boolean', () => {
      const response = api.updateTask(taskId, { isCompleted: 'true' });
      expect(response.status).toBe(400);
      expect(response.body.message).toBe('isCompleted must be a boolean.');
    });
  });

  // Feature: Task Deletion
  describe('DELETE /tasks/:id - Task Deletion', () => {
    let taskId;
    beforeEach(() => {
      const createResponse = api.createTask('Task to Delete');
      taskId = createResponse.body.id;
      api.createTask('Another Task'); // Ensure other tasks are not affected
    });

    // AC: Given an existing task (e.g., "Call plumber") is displayed, When the user initiates the deletion of that task, Then the task is permanently removed from the list and no longer displayed.
    test('should delete an existing task', () => {
      const response = api.deleteTask(taskId);
      expect(response.status).toBe(204);
      expect(response.body).toBeNull(); // 204 No Content
      expect(tasks).toHaveLength(1); // Only 'Another Task' should remain
      expect(tasks.find(t => t.id === taskId)).toBeUndefined();
    });

    // Edge Case: Non-existent Task ID
    test('should return 404 if task ID does not exist when deleting', () => {
      const response = api.deleteTask(999);
      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Task not found.');
      expect(tasks).toHaveLength(2); // No tasks should have been deleted
    });
  });

  // Edge Case: Concurrent Updates (Low Priority for Simple App) - Backend "last-write-wins"
  describe('Concurrent Updates (Last-write-wins)', () => {
    test('should ensure the last successful update persists', () => {
      const task1 = api.createTask('Initial Task');
      const taskId = task1.body.id;

      // Simulate first update (e.g., user A changes title)
      api.updateTask(taskId, { title: 'Update A' });

      // Simulate second update (e.g., user B changes completion status)
      const responseB = api.updateTask(taskId, { isCompleted: true });

      // Simulate third update (e.g., user A changes title again)
      const responseA = api.updateTask(taskId, { title: 'Update A Final' });

      expect(responseA.status).toBe(200);
      expect(responseA.body.title).toBe('Update A Final');
      expect(responseA.body.isCompleted).toBe(true); // Completion status from B should persist

      const finalTask = api.getTaskById(taskId).body;
      expect(finalTask.title).toBe('Update A Final');
      expect(finalTask.isCompleted).toBe(true);
    });
  });

  // Edge Case: Invalid Task ID format for operations
  describe('Invalid Task ID Format', () => {
    test('should return 400 for non-numeric task ID on GET', () => {
      const response = api.getTaskById('abc');
      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Invalid task ID format.');
    });

    test('should return 400 for non-numeric task ID on PUT', () => {
      const response = api.updateTask('abc', { title: 'New Title' });
      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Invalid task ID format.');
    });

    test('should return 400 for non-numeric task ID on DELETE', () => {
      const response = api.deleteTask('abc');
      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Invalid task ID format.');
    });
  });
});
