import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// In-memory storage for testing when MongoDB is not available
let memoryUsers = [];
let memoryTokens = [];

// Middleware to verify JWT token
export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    // Check if MongoDB is connected
    const isDBConnected = User.db.readyState === 1;

    if (isDBConnected) {
      // Verify JWT token from database
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-passwordHash');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid token'
        });
      }

      req.user = user;
    } else {
      // Fallback to memory storage
      const tokenData = memoryTokens.find(t => t.token === token);
      
      if (!tokenData || tokenData.expires < Date.now()) {
        return res.status(401).json({
          success: false,
          message: 'Invalid or expired token'
        });
      }

      const user = memoryUsers.find(u => u.id === tokenData.userId);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }

      req.user = user;
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

// Helper to generate JWT token
export const generateToken = (userId) => {
  return jwt.sign(
    { userId }, 
    process.env.JWT_SECRET, 
    { expiresIn: '7d' }
  );
};

// Memory storage helpers
export const memoryAuth = {
  addUser: (user) => {
    memoryUsers.push(user);
    return user;
  },
  
  findUserByEmail: (email) => {
    return memoryUsers.find(u => u.email === email);
  },

  findUserById: (id) => {
    return memoryUsers.find(u => u.id === id);
  },
  
  addToken: (token, userId) => {
    memoryTokens.push({
      token,
      userId,
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
    });
  },
  
  removeToken: (token) => {
    memoryTokens = memoryTokens.filter(t => t.token !== token);
  }
};