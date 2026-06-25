const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
// QUALITY: Removed redundant dotenv config. It should be loaded once in server.js.
// require('dotenv').config();

// Generate JWT
const generateToken = (id) => {
  // SECURITY: JWT_SECRET is accessed from environment variables. Good.
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '1h', // Token expires in 1 hour
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { email, password } = req.body;

  // QUALITY: Basic input validation.
  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter all fields' });
  }

  try {
    // Check if user already exists
    // SECURITY: Uses parameterized query to prevent SQL injection. Good.
    const userExists = await db.query('SELECT * FROM users WHERE email = $1', [email]);

    if (userExists.rows.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    // SECURITY: Uses bcryptjs for password hashing. Good.
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    // SECURITY: Uses parameterized query to prevent SQL injection. Good.
    const newUser = await db.query(
      'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email, created_at',
      [email, hashedPassword]
    );

    if (newUser.rows.length > 0) {
      const user = newUser.rows[0];
      res.status(201).json({
        id: user.id,
        email: user.email,
        token: generateToken(user.id),
      });
    } else {
      // QUALITY: More specific error message for invalid data.
      res.status(400).json({ message: 'Failed to create user.' });
    }
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  // QUALITY: Basic input validation.
  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter all fields' });
  }

  try {
    // Check for user email
    // SECURITY: Uses parameterized query to prevent SQL injection. Good.
    const user = await db.query('SELECT * FROM users WHERE email = $1', [email]);

    if (user.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const foundUser = user.rows[0];

    // Compare password
    // SECURITY: Uses bcryptjs for password comparison. Good.
    if (await bcrypt.compare(password, foundUser.password)) {
      res.json({
        id: foundUser.id,
        email: foundUser.email,
        token: generateToken(foundUser.id),
      });
    } else {
      res.status(400).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    console.error('Error logging in user:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = (req, res) => {
  // req.user is set by the protect middleware
  // This route is protected, so req.user should always be available here.
  res.status(200).json({
    id: req.user.id,
    email: req.user.email,
  });
};

module.exports = {
  registerUser,
  loginUser,
  getProfile,
};
