const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  // SECURITY: Removed hardcoded password from default connection string.
  // In a production environment, DATABASE_URL MUST be set.
  // For local development, ensure your local PostgreSQL is configured correctly
  // or provide full connection details via DATABASE_URL.
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5433/generated_db',
});

// Function to create the users table if it doesn't exist
const createUsersTable = async () => {
  let client; // Declare client outside try block for finally block access
  try {
    client = await pool.connect();
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id BIGSERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);
    console.log('Users table checked/created successfully.');
  } catch (err) {
    console.error('Error creating users table:', err);
    process.exit(1); // Exit if we can't ensure the table exists
  } finally {
    // QUALITY: Ensure client is released even if an error occurs
    if (client) {
      client.release();
    }
  }
};

// STRUCTURE: Added function to create the tasks table, which is required by taskController.js
const createTasksTable = async () => {
  let client;
  try {
    client = await pool.connect();
    await client.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id BIGSERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        is_completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);
    console.log('Tasks table checked/created successfully.');
  } catch (err) {
    console.error('Error creating tasks table:', err);
    process.exit(1);
  } finally {
    if (client) {
      client.release();
    }
  }
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  createUsersTable,
  createTasksTable, // Export the new function
  pool // Export pool for direct access if needed (e.g., for transactions)
};
