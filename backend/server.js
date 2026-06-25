const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
// Removed direct schema application from server.js, it's now handled by migrate.js
// const { createUsersTable, pool } = require('./src/db');
const authRoutes = require('./src/routes/authRoutes');
const taskRoutes = require('./src/routes/taskRoutes');

dotenv.config(); // Load environment variables from .env file

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Enable CORS for all origins
app.use(express.json()); // Body parser for JSON data

// Database initialization (removed direct schema application from here,
// assuming `migrate.js` handles it before server starts)

// Mount authentication routes
app.use('/api/auth', authRoutes);

// Mount task routes
app.use('/api/tasks', taskRoutes);

// Basic route for testing server status
app.get('/', (req, res) => {
  res.send('API is running!');
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Database connected to: ${process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5433/generated_db'}`);
});
