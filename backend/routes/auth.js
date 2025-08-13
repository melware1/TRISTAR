const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const db = require('../db');

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { username, password, email } = req.body;
    
    // Check if user exists
    db.get('SELECT * FROM users WHERE username = ? OR email = ?', [username, email], async (err, user) => {
      if (err) return res.status(500).json({ error: err.message });
      if (user) return res.status(400).json({ error: 'User already exists' });

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Insert new user
      db.run(
        'INSERT INTO users (username, password, email) VALUES (?, ?, ?)',
        [username, hashedPassword, email],
        function(err) {
          if (err) return res.status(500).json({ error: err.message });
          
          // Create token
          const token = jwt.sign(
            { id: this.lastID, username, role: 'admin' },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '24h' }
          );
          
          res.status(201).json({ token, user: { id: this.lastID, username, email } });
        }
      );
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login user
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Find user
  db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

    // Create token
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({ 
      token, 
      user: { 
        id: user.id, 
        username: user.username, 
        email: user.email, 
        role: user.role 
      } 
    });
  });
});

// Verify token and get user info
router.get('/verify', (req, res) => {
  console.log('Token verification request received');
  
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    console.log('Auth header present:', !!authHeader);
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('No valid auth header found');
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    console.log('Token extracted from header');
    
    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      console.log('Token verified successfully, decoded:', { userId: decoded.id, username: decoded.username });
      
      // Get user info
      db.get(
        'SELECT id, username, email, role FROM users WHERE id = ?',
        [decoded.id],
        (err, user) => {
          if (err) {
            console.error('Database error during verification:', err);
            return res.status(500).json({ error: 'Internal server error during verification' });
          }
          if (!user) {
            console.log('User not found in database:', decoded.id);
            return res.status(401).json({ error: 'User not found or deleted' });
          }
          
          console.log('User found and verification successful:', { userId: user.id, username: user.username });
          
          // Return refreshed user data
          res.json({ 
            user,
            // Include token expiration time
            tokenExpires: new Date(decoded.exp * 1000).toISOString()
          });
        }
      );
    } catch (tokenError) {
      // Specific error for token verification failures
      console.error('Token verification failed:', tokenError);
      return res.status(401).json({ 
        error: 'Invalid or expired token',
        details: tokenError.name === 'TokenExpiredError' ? 'Token has expired' : 'Token is invalid'
      });
    }
  } catch (err) {
    console.error('Verification error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;