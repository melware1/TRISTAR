const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  console.log('Authenticating request...');
  
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    console.log('Auth header present:', !!authHeader);
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('No valid auth header found');
      return res.status(401).json({ error: 'Authentication required' });
    }

    const token = authHeader.split(' ')[1];
    
    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      console.log('Token verified for user:', decoded.username);
      
      // Add user info to request
      req.user = decoded;
      next();
    } catch (tokenError) {
      console.error('Token verification failed:', tokenError);
      if (tokenError.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Token has expired' });
      }
      return res.status(401).json({ error: 'Invalid token' });
    }
  } catch (err) {
    console.error('Authentication error:', err);
    return res.status(500).json({ error: 'Internal server error during authentication' });
  }
};

module.exports = { authenticate }; 