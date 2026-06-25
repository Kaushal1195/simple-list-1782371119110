// This file contains automated frontend tests for the To-Do List application using Cypress.
// We'll use cy.intercept to mock API responses for consistent and isolated testing.

describe('To-Do List Application Frontend', () => {
  const API_BASE_URL = 'http://localhost:3000/api/tasks'; // Assuming your API runs here

  beforeEach(() => {
    // Intercept all API calls to ensure a clean state and predictable responses
    cy.intercept('GET', API_BASE_URL, {
      statusCode: 200,
      body: [], // Start with an empty list for most tests
    }).as('getTasksEmpty');

    cy.visit('/'); // Assuming the app is served at the root URL
  });

  // Feature: Task Creation
  describe('Task Creation', () => {
    // AC: Given the user is on the To-Do list interface, When they enter a task title (e.g., "Buy groceries") and submit it, Then a new task with the provided title and a default `isCompleted` status of `false` is added to the list and displayed.
    it('should allow a user to create a new task', () => {
      const newTaskTitle = 'Buy groceries';

      cy.intercept('POST', API_BASE_URL, {
        statusCode: 201,
        body: { id: 1, title: newTaskTitle, isCompleted: false },
      }).as('createTask');

      cy.get('[data-cy="new-todo-input"]').type(newTaskTitle);
      cy.get('[data-cy="add-todo-button"]').click();

      cy.wait('@createTask').its('request.body.title').should('eq', newTaskTitle);
      cy.get('[data-cy="todo-item"]').should('have.length', 1);
      cy.get('[data-cy="todo-item-title"]').should('contain', newTaskTitle);
      cy.get('[data-cy="todo-item-checkbox"]').should('not.be.checked');
    });

    // Edge Case: Empty Task Title
    it('should prevent creating a task with an empty title and show an error', () => {
      cy.intercept('POST', API_BASE_URL, {
        statusCode: 400,
        body: { message: 'Task title is required.' },
      }).as('createTaskEmpty');

      cy.get('[data-cy="add-todo-button"]').click(); // Click without typing

      cy.wait('@createTaskEmpty');
      cy.get('[data-cy="error-message"]').should('be.visible').and('contain', 'Task title is required.');
      cy.get('[data-cy="todo-item"]').should('not.exist'); // No task should be added
    });

    it('should prevent creating a task with only whitespace title', () => {
      cy.intercept('POST', API_BASE_URL, {
        statusCode: 400,
        body: { message: 'Task title is required.' },
      }).as('createTaskWhitespace');

      cy.get('[data-cy="new-todo-input"]').type('   ');
      cy.get('[data-cy="add-todo-button"]').click();

      cy.wait('@createTaskWhitespace');
      cy.get('[data-cy="error-message"]').should('be.visible').and('contain', 'Task title is required.');
      cy.get('[data-cy="todo-item"]').should('not.exist');
    });
  });

  // Feature: View All Tasks
  describe('View All Tasks', () => {
    // AC: Given there are existing tasks in the system, When the user accesses the To-Do list application, Then all tasks are retrieved and displayed, showing their title and completion status.
    it('should display all existing tasks on load', () => {
      const existingTasks = [
        { id: 1, title: 'Task 1 (incomplete)', isCompleted: false },
        { id: 2, title: 'Task 2 (complete)', isCompleted: true },
      ];

      cy.intercept('GET', API_BASE_URL, {
        statusCode: 200,
        body: existingTasks,
      }).as('getTasksPopulated');

      cy.visit('/'); // Re-visit to trigger the intercept

      cy.wait('@getTasksPopulated');
      cy.get('[data-cy="todo-item"]').should('have.length', 2);
      cy.get('[data-cy="todo-item"]').eq(0).find('[data-cy="todo-item-title"]').should('contain', 'Task 1 (incomplete)');
      cy.get('[data-cy="todo-item"]').eq(0).find('[data-cy="todo-item-checkbox"]').should('not.be.checked');
      cy.get('[data-cy="todo-item"]').eq(1).find('[data-cy="todo-item-title"]').should('contain', 'Task 2 (complete)');
      cy.get('[data-cy="todo-item"]').eq(1).find('[data-cy="todo-item-checkbox"]').should('be.checked');
    });

    // Edge Case: Empty Task List
    it('should display a message when no tasks exist', () => {
      cy.wait('@getTasksEmpty'); // Ensure the initial intercept for empty tasks is used
      cy.get('[data-cy="todo-item"]').should('not.exist');
      cy.get('[data-cy="empty-list-message"]').should('be.visible').and('contain', 'No tasks yet! Add your first task above.');
    });
  });

  // Feature: Update Task Title
  describe('Update Task Title', () => {
    const initialTask = { id: 1, title: 'Original Title', isCompleted: false };
    const updatedTitle = 'New Updated Title';

    beforeEach(() => {
      cy.intercept('GET', API_BASE_URL, {
        statusCode: 200,
        body: [initialTask],
      }).as('getSingleTask');
      cy.visit('/');
      cy.wait('@getSingleTask');
    });

    // AC: Given an existing task (e.g., "Buy groceries") is displayed, When the user edits the task's title (e.g., to "Buy milk and bread") and saves the change, Then the task's title is updated and reflected in the list.
    it('should allow a user to edit and save a task title', () => {
      cy.intercept('PUT', `${API_BASE_URL}/${initialTask.id}`, {
        statusCode: 200,
        body: { ...initialTask, title: updatedTitle },
      }).as('updateTaskTitle');

      cy.get('[data-cy="todo-item-title"]').dblclick(); // Assuming double-click activates edit mode
      cy.get('[data-cy="edit-todo-input"]').clear().type(updatedTitle + '{enter}'); // Type new title and press Enter to save

      cy.wait('@updateTaskTitle').its('request.body.title').should('eq', updatedTitle);
      cy.get('[data-cy="todo-item-title"]').should('contain', updatedTitle);
    });

    it('should show an error if updating with an empty title', () => {
      cy.intercept('PUT', `${API_BASE_URL}/${initialTask.id}`, {
        statusCode: 400,
        body: { message: 'Task title cannot be empty or invalid.' },
      }).as('updateTaskTitleEmpty');

      cy.get('[data-cy="todo-item-title"]').dblclick();
      cy.get('[data-cy="edit-todo-input"]').clear().type('{enter}'); // Try to save empty

      cy.wait('@updateTaskTitleEmpty');
      cy.get('[data-cy="error-message"]').should('be.visible').and('contain', 'Task title cannot be empty or invalid.');
      cy.get('[data-cy="todo-item-title"]').should('contain', initialTask.title); // Title should revert or remain unchanged
    });
  });

  // Feature: Update Task Completion Status
  describe('Update Task Completion Status', () => {
    const incompleteTask = { id: 1, title: 'Incomplete Task', isCompleted: false };
    const completeTask = { id: 2, title: 'Complete Task', isCompleted: true };

    beforeEach(() => {
      cy.intercept('GET', API_BASE_URL, {
        statusCode: 200,
        body: [incompleteTask, completeTask],
      }).as('getTasksForStatus');
      cy.visit('/');
      cy.wait('@getTasksForStatus');
    });

    // AC: Given an existing task with `isCompleted: false`, When the user marks the task as complete, Then the task's `isCompleted` status changes to `true` and is visually indicated.
    it('should mark an incomplete task as complete', () => {
      cy.intercept('PUT', `${API_BASE_URL}/${incompleteTask.id}`, {
        statusCode: 200,
        body: { ...incompleteTask, isCompleted: true },
      }).as('markComplete');

      cy.get(`[data-cy="todo-item-${incompleteTask.id}"]`).find('[data-cy="todo-item-checkbox"]').click();

      cy.wait('@markComplete').its('request.body.isCompleted').should('be.true');
      cy.get(`[data-cy="todo-item-${incompleteTask.id}"]`).find('[data-cy="todo-item-checkbox"]').should('be.checked');
      cy.get(`[data-cy="todo-item-${incompleteTask.id}"]`).find('[data-cy="todo-item-title"]').should('have.css', 'text-decoration-line', 'line-through'); // Assuming strikethrough for complete
    });

    // AC: Given an existing task with `isCompleted: true`, When the user marks the task as incomplete, Then the task's `isCompleted` status changes to `false` and is visually indicated.
    it('should mark a complete task as incomplete', () => {
      cy.intercept('PUT', `${API_BASE_URL}/${completeTask.id}`, {
        statusCode: 200,
        body: { ...completeTask, isCompleted: false },
      }).as('markIncomplete');

      cy.get(`[data-cy="todo-item-${completeTask.id}"]`).find('[data-cy="todo-item-checkbox"]').click();

      cy.wait('@markIncomplete').its('request.body.isCompleted').should('be.false');
      cy.get(`[data-cy="todo-item-${completeTask.id}"]`).find('[data-cy="todo-item-checkbox"]').should('not.be.checked');
      cy.get(`[data-cy="todo-item-${completeTask.id}"]`).find('[data-cy="todo-item-title"]').should('not.have.css', 'text-decoration-line', 'line-through');
    });
  });

  // Feature: Task Deletion
  describe('Task Deletion', () => {
    const taskToDelete = { id: 1, title: 'Task to Delete', isCompleted: false };
    const remainingTask = { id: 2, title: 'Remaining Task', isCompleted: false };

    beforeEach(() => {
      cy.intercept('GET', API_BASE_URL, {
        statusCode: 200,
        body: [taskToDelete, remainingTask],
      }).as('getTasksForDeletion');
      cy.visit('/');
      cy.wait('@getTasksForDeletion');
    });

    // AC: Given an existing task (e.g., "Call plumber") is displayed, When the user initiates the deletion of that task, Then the task is permanently removed from the list and no longer displayed.
    it('should delete a task from the list', () => {
      cy.intercept('DELETE', `${API_BASE_URL}/${taskToDelete.id}`, {
        statusCode: 204,
      }).as('deleteTask');

      cy.get(`[data-cy="todo-item-${taskToDelete.id}"]`).find('[data-cy="delete-todo-button"]').click();

      cy.wait('@deleteTask');
      cy.get(`[data-cy="todo-item-${taskToDelete.id}"]`).should('not.exist');
      cy.get('[data-cy="todo-item"]').should('have.length', 1);
      cy.get(`[data-cy="todo-item-${remainingTask.id}"]`).should('exist');
    });

    // Edge Case: Non-existent Task ID (frontend should handle this gracefully, e.g., by not showing the item if it's already gone, or showing an error if the delete request fails)
    it('should show an error if deletion fails (e.g., task not found on backend)', () => {
      cy.intercept('DELETE', `${API_BASE_URL}/${taskToDelete.id}`, {
        statusCode: 404,
        body: { message: 'Task not found.' },
      }).as('deleteTaskNotFound');

      cy.get(`[data-cy="todo-item-${taskToDelete.id}"]`).find('[data-cy="delete-todo-button"]').click();

      cy.wait('@deleteTaskNotFound');
      cy.get('[data-cy="error-message"]').should('be.visible').and('contain', 'Task not found.');
      cy.get(`[data-cy="todo-item-${taskToDelete.id}"]`).should('exist'); // Task should still be visible if deletion failed
    });
  });

  // Edge Case: Network Connectivity Issues
  describe('Network Connectivity Issues', () => {
    it('should display a network error message when creating a task fails due to network', () => {
      cy.intercept('POST', API_BASE_URL, {
        forceNetworkError: true,
      }).as('createTaskNetworkError');

      cy.get('[data-cy="new-todo-input"]').type('Task during network outage');
      cy.get('[data-cy="add-todo-button"]').click();

      cy.wait('@createTaskNetworkError');
      cy.get('[data-cy="error-message"]').should('be.visible').and('contain', 'Network error: Could not connect to the server.');
      cy.get('[data-cy="todo-item"]').should('not.exist');
    });

    it('should display a network error message when fetching tasks fails due to network', () => {
      cy.intercept('GET', API_BASE_URL, {
        forceNetworkError: true,
      }).as('getTasksNetworkError');

      cy.visit('/'); // Re-visit to trigger the intercept

      cy.wait('@getTasksNetworkError');
      cy.get('[data-cy="error-message"]').should('be.visible').and('contain', 'Network error: Could not connect to the server.');
      cy.get('[data-cy="todo-item"]').should('not.exist');
      cy.get('[data-cy="empty-list-message"]').should('not.exist'); // Should not show empty list message if network error
    });
  });
});
