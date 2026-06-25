const jwt = require('jsonwebtoken');
const db = require('../db');
// QUALITY: Removed redundant dotenv config. It should be loaded once in server.js.
// require('dotenv').config(); 

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      // SECURITY: JWT_SECRET is accessed from environment variables. Good.
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from the token
      // SECURITY: Uses parameterized query to prevent SQL injection. Good.
      const result = await db.query('SELECT id, email FROM users WHERE id = $1', [decoded.id]);

      if (result.rows.length === 0) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      req.user = result.rows[0];
      next();
    } catch (error) {
      console.error(error);
      // QUALITY: Ensure only one response is sent by returning here.
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else { 
    // QUALITY: Handle case where no token is provided or format is wrong, ensuring a response is sent.
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { protect };
