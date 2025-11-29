import User from '../models/User.js';
import { generateToken, memoryAuth } from '../middleware/auth.js';
import analyticsService from '../services/analyticsService.js';

// Helper to check if MongoDB is connected
const isDBConnected = () => {
  return User.db.readyState === 1;
};

// Helper to get client IP address
const getClientIP = (req) => {
  return req.ip || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         (req.connection.socket ? req.connection.socket.remoteAddress : null);
};

// Initialize memory users array
const memoryUsers = [
  {
    id: 1,
    email: 'demo@example.com',
    password: 'password123',
    profile: {
      firstName: 'Demo',
      lastName: 'User'
    },
    preferences: {
      categories: ['Food', 'Coffee'],
      locations: ['Nairobi CBD', 'Westlands'],
      priceRange: { min: 0, max: 200 },
      notifications: {
        email: true,
        push: true,
        newDeals: true,
        priceDrops: true
      }
    },
    favoriteDeals: [],
    lastLogin: new Date(),
    createdAt: new Date('2025-11-20')
  }
];

// Add demo user to memory auth
memoryUsers.forEach(user => memoryAuth.addUser(user));

// Register new user
export const register = async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    const referralCode = req.body.referralCode;

    // Debug: Check what's in the request body
    console.log('📝 Registration Request Body:', req.body);
    console.log('🎯 Referral Code from request:', referralCode);

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    if (isDBConnected()) {
      // Check if user already exists in database
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        await analyticsService.trackAuthEvent(null, 'registration_failed', {
          reason: 'duplicate_email',
          email: email,
          ip: getClientIP(req)
        });
        
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      // Create new user in database
      const passwordHash = await User.hashPassword(password);
      const user = new User({
        email,
        passwordHash,
        profile: { firstName, lastName },
        preferences: {
          categories: ['Food', 'Coffee', 'Electronics'],
          locations: ['Nairobi CBD'],
          priceRange: { min: 0, max: 500 },
          notifications: {
            email: true,
            push: true,
            newDeals: true,
            priceDrops: true
          }
        }
      });

      const savedUser = await user.save();

      // Track User Lifecycle: User Signed Up Backend
      await analyticsService.trackUserLifecycleEvent(savedUser._id, 'User_Signed_Up_Backend', {
        email: email,
        sign_up_method: 'email',
        referral_code: referralCode || null,
        ip: getClientIP(req),
        timestamp: new Date().toISOString()
      });

      // Generate token
      const token = generateToken(savedUser._id);

      // Return user data (without password)
      const userResponse = {
        id: savedUser._id,
        email: savedUser.email,
        profile: savedUser.profile,
        preferences: savedUser.preferences,
        lastLogin: savedUser.lastLogin,
        createdAt: savedUser.createdAt
      };

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: userResponse,
          token
        }
      });
    } else {
      // Fallback to memory storage
      const existingUser = memoryAuth.findUserByEmail(email);
      if (existingUser) {
        await analyticsService.trackAuthEvent(null, 'registration_failed', {
          reason: 'duplicate_email',
          email: email,
          ip: getClientIP(req)
        });
        
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      // Create user in memory
      const userId = memoryUsers.length + 1;
      const user = {
        id: userId,
        email,
        password,
        profile: { firstName, lastName },
        preferences: {
          categories: ['Food', 'Coffee', 'Electronics'],
          locations: ['Nairobi CBD'],
          priceRange: { min: 0, max: 500 },
          notifications: {
            email: true,
            push: true,
            newDeals: true,
            priceDrops: true
          }
        },
        favoriteDeals: [],
        lastLogin: new Date(),
        createdAt: new Date()
      };

      memoryAuth.addUser(user);
      memoryUsers.push(user);

      // Track User Lifecycle: User Signed Up Backend
      await analyticsService.trackUserLifecycleEvent(userId, 'User_Signed_Up_Backend', {
        email: email,
        sign_up_method: 'email',
        referral_code: referralCode || null,
        ip: getClientIP(req),
        storage: 'memory',
        timestamp: new Date().toISOString()
      });

      // Generate token
      const token = generateToken(userId);
      memoryAuth.addToken(token, userId);

      // Return user data (without password)
      const userResponse = { ...user };
      delete userResponse.password;

      res.status(201).json({
        success: true,
        message: 'User registered successfully (memory storage)',
        data: {
          user: userResponse,
          token
        }
      });
    }
  } catch (error) {
    await analyticsService.trackAuthEvent(null, 'registration_error', {
      error: error.message,
      email: req.body.email,
      ip: getClientIP(req)
    });
    
    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: error.message
    });
  }
};

// Login user
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    if (isDBConnected()) {
      // Find user in database
      const user = await User.findOne({ email });
      if (!user) {
        await analyticsService.trackAuthEvent(null, 'login_failed', {
          reason: 'user_not_found',
          email: email,
          ip: getClientIP(req)
        });
        
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Check password
      const isPasswordValid = await user.checkPassword(password);
      if (!isPasswordValid) {
        await analyticsService.trackAuthEvent(user._id, 'login_failed', {
          reason: 'invalid_password',
          email: email,
          ip: getClientIP(req)
        });
        
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      // Track successful login
      await analyticsService.trackAuthEvent(user._id, 'login_success', {
        email: email,
        ip: getClientIP(req),
        lastLogin: user.lastLogin
      });

      // Generate token
      const token = generateToken(user._id);

      // Return user data (without password)
      const userResponse = {
        id: user._id,
        email: user.email,
        profile: user.profile,
        preferences: user.preferences,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      };

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: userResponse,
          token
        }
      });
    } else {
      // Fallback to memory storage
      const user = memoryAuth.findUserByEmail(email);
      if (!user) {
        await analyticsService.trackAuthEvent(null, 'login_failed', {
          reason: 'user_not_found',
          email: email,
          ip: getClientIP(req)
        });
        
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Check password (in memory, we're storing plain text for demo)
      if (user.password !== password) {
        await analyticsService.trackAuthEvent(user.id, 'login_failed', {
          reason: 'invalid_password',
          email: email,
          ip: getClientIP(req)
        });
        
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Update last login
      user.lastLogin = new Date();

      // Track successful login
      await analyticsService.trackAuthEvent(user.id, 'login_success', {
        email: email,
        ip: getClientIP(req),
        lastLogin: user.lastLogin,
        storage: 'memory'
      });

      // Generate token
      const token = generateToken(user.id);
      memoryAuth.addToken(token, user.id);

      // Return user data (without password)
      const userResponse = { ...user };
      delete userResponse.password;

      res.json({
        success: true,
        message: 'Login successful (memory storage)',
        data: {
          user: userResponse,
          token
        }
      });
    }
  } catch (error) {
    await analyticsService.trackAuthEvent(null, 'login_error', {
      error: error.message,
      email: req.body.email,
      ip: getClientIP(req)
    });
    
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message
    });
  }
};

// Logout user
export const logout = async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      if (isDBConnected()) {
        // In a real implementation, you might want to blacklist the token
        // For now, we'll just track the logout event
        await analyticsService.trackAuthEvent(req.user?.id, 'logout', {
          ip: getClientIP(req),
          timestamp: new Date().toISOString()
        });
      } else {
        // Remove token from memory storage
        memoryAuth.removeToken(token);
        
        await analyticsService.trackAuthEvent(req.user?.id, 'logout', {
          ip: getClientIP(req),
          storage: 'memory',
          timestamp: new Date().toISOString()
        });
      }
    }

    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error logging out',
      error: error.message
    });
  }
};

// Get current user profile
export const getProfile = async (req, res) => {
  try {
    if (isDBConnected()) {
      const user = await User.findById(req.user.id).select('-passwordHash');
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        data: {
          user: {
            id: user._id,
            email: user.email,
            profile: user.profile,
            preferences: user.preferences,
            lastLogin: user.lastLogin,
            createdAt: user.createdAt
          }
        }
      });
    } else {
      const user = memoryAuth.findUserById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const userResponse = { ...user };
      delete userResponse.password;

      res.json({
        success: true,
        data: {
          user: userResponse
        }
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, preferences } = req.body;

    if (isDBConnected()) {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Update profile fields
      if (firstName) user.profile.firstName = firstName;
      if (lastName) user.profile.lastName = lastName;
      if (preferences) user.preferences = { ...user.preferences, ...preferences };

      await user.save();

      // Track profile update
      await analyticsService.trackAuthEvent(user._id, 'profile_updated', {
        ip: getClientIP(req),
        updatedFields: Object.keys(req.body)
      });

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          user: {
            id: user._id,
            email: user.email,
            profile: user.profile,
            preferences: user.preferences,
            lastLogin: user.lastLogin,
            createdAt: user.createdAt
          }
        }
      });
    } else {
      const user = memoryAuth.findUserById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Update profile fields in memory
      if (firstName) user.profile.firstName = firstName;
      if (lastName) user.profile.lastName = lastName;
      if (preferences) user.preferences = { ...user.preferences, ...preferences };

      // Track profile update
      await analyticsService.trackAuthEvent(user.id, 'profile_updated', {
        ip: getClientIP(req),
        updatedFields: Object.keys(req.body),
        storage: 'memory'
      });

      const userResponse = { ...user };
      delete userResponse.password;

      res.json({
        success: true,
        message: 'Profile updated successfully (memory storage)',
        data: {
          user: userResponse
        }
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
};

// Change password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    if (isDBConnected()) {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Verify current password
      const isCurrentPasswordValid = await user.checkPassword(currentPassword);
      if (!isCurrentPasswordValid) {
        await analyticsService.trackAuthEvent(user._id, 'password_change_failed', {
          reason: 'invalid_current_password',
          ip: getClientIP(req)
        });

        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect'
        });
      }

      // Update password
      user.passwordHash = await User.hashPassword(newPassword);
      await user.save();

      // Track password change
      await analyticsService.trackAuthEvent(user._id, 'password_changed', {
        ip: getClientIP(req)
      });

      res.json({
        success: true,
        message: 'Password changed successfully'
      });
    } else {
      const user = memoryAuth.findUserById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Verify current password (plain text comparison for memory storage)
      if (user.password !== currentPassword) {
        await analyticsService.trackAuthEvent(user.id, 'password_change_failed', {
          reason: 'invalid_current_password',
          ip: getClientIP(req),
          storage: 'memory'
        });

        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect'
        });
      }

      // Update password in memory
      user.password = newPassword;

      // Track password change
      await analyticsService.trackAuthEvent(user.id, 'password_changed', {
        ip: getClientIP(req),
        storage: 'memory'
      });

      res.json({
        success: true,
        message: 'Password changed successfully (memory storage)'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
  }
};