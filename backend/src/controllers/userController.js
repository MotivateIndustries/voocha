import User from '../models/User.js';
import { memoryAuth } from '../middleware/auth.js';
import analyticsService from '../services/analyticsService.js'; // <-- Added import

// Helper to check if MongoDB is connected
const isDBConnected = () => {
  return User.db.readyState === 1;
};

// Get memory users array (needed for userController)
const getMemoryUsers = () => {
  // This would normally be imported, but for simplicity we'll define it here
  return [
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
};

// Get user preferences
export const getUserPreferences = async (req, res) => {
  try {
    if (isDBConnected()) {
      const user = await User.findById(req.user.id).select('preferences');
      
      res.json({
        success: true,
        data: user.preferences
      });
    } else {
      // Fallback to memory storage
      const memoryUsers = getMemoryUsers();
      const user = memoryUsers.find(u => u.id === req.user.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        data: user.preferences,
        message: 'Using memory storage (MongoDB not connected)'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user preferences',
      error: error.message
    });
  }
};

// Update user preferences
export const updateUserPreferences = async (req, res) => {
  try {
    const { categories, locations, priceRange, notifications } = req.body;

    if (isDBConnected()) {
      const user = await User.findByIdAndUpdate(
        req.user.id,
        { 
          $set: { 
            'preferences.categories': categories,
            'preferences.locations': locations,
            'preferences.priceRange': priceRange,
            'preferences.notifications': notifications
          } 
        },
        { new: true, runValidators: true }
      ).select('preferences');

      // Track Data_Updated analytics
      await analyticsService.trackDataUpdated(
        req.user.id,
        'user_preferences',
        'preferences_update',
        {
          categories_updated: categories ? true : false,
          locations_updated: locations ? true : false,
          price_range_updated: priceRange ? true : false,
          notifications_updated: notifications ? true : false
        }
      );

      res.json({
        success: true,
        message: 'Preferences updated successfully',
        data: user.preferences
      });
    } else {
      // Fallback to memory storage
      const memoryUsers = getMemoryUsers();
      const userIndex = memoryUsers.findIndex(u => u.id === req.user.id);
      
      if (userIndex === -1) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Update user preferences in memory
      if (categories) memoryUsers[userIndex].preferences.categories = categories;
      if (locations) memoryUsers[userIndex].preferences.locations = locations;
      if (priceRange) memoryUsers[userIndex].preferences.priceRange = priceRange;
      if (notifications) memoryUsers[userIndex].preferences.notifications = notifications;

      // Track Data_Updated analytics for memory storage
      await analyticsService.trackDataUpdated(
        req.user.id,
        'user_preferences', 
        'preferences_update',
        {
          categories_updated: categories ? true : false,
          locations_updated: locations ? true : false,
          price_range_updated: priceRange ? true : false,
          notifications_updated: notifications ? true : false
        }
      );

      res.json({
        success: true,
        message: 'Preferences updated successfully (memory storage)',
        data: memoryUsers[userIndex].preferences
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating preferences',
      error: error.message
    });
  }
};

// Add deal to favorites
export const addToFavorites = async (req, res) => {
  try {
    const { dealId } = req.body;

    if (!dealId) {
      return res.status(400).json({
        success: false,
        message: 'Deal ID is required'
      });
    }

    if (isDBConnected()) {
      const user = await User.findByIdAndUpdate(
        req.user.id,
        { $addToSet: { favoriteDeals: dealId } },
        { new: true }
      ).select('favoriteDeals');

      res.json({
        success: true,
        message: 'Deal added to favorites',
        data: user.favoriteDeals
      });
    } else {
      // Fallback to memory storage
      const memoryUsers = getMemoryUsers();
      const userIndex = memoryUsers.findIndex(u => u.id === req.user.id);
      
      if (userIndex === -1) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Add deal to favorites if not already there
      if (!memoryUsers[userIndex].favoriteDeals.includes(dealId)) {
        memoryUsers[userIndex].favoriteDeals.push(dealId);
      }

      res.json({
        success: true,
        message: 'Deal added to favorites (memory storage)',
        data: memoryUsers[userIndex].favoriteDeals
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding to favorites',
      error: error.message
    });
  }
};

// Remove deal from favorites
export const removeFromFavorites = async (req, res) => {
  try {
    const { dealId } = req.body;

    if (!dealId) {
      return res.status(400).json({
        success: false,
        message: 'Deal ID is required'
      });
    }

    if (isDBConnected()) {
      const user = await User.findByIdAndUpdate(
        req.user.id,
        { $pull: { favoriteDeals: dealId } },
        { new: true }
      ).select('favoriteDeals');

      res.json({
        success: true,
        message: 'Deal removed from favorites',
        data: user.favoriteDeals
      });
    } else {
      // Fallback to memory storage
      const memoryUsers = getMemoryUsers();
      const userIndex = memoryUsers.findIndex(u => u.id === req.user.id);
      
      if (userIndex === -1) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Remove deal from favorites
      memoryUsers[userIndex].favoriteDeals = memoryUsers[userIndex].favoriteDeals.filter(
        id => id !== dealId
      );

      res.json({
        success: true,
        message: 'Deal removed from favorites (memory storage)',
        data: memoryUsers[userIndex].favoriteDeals
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error removing from favorites',
      error: error.message
    });
  }
};

// Get user favorites
export const getFavorites = async (req, res) => {
  try {
    if (isDBConnected()) {
      const user = await User.findById(req.user.id)
        .select('favoriteDeals')
        .populate('favoriteDeals');

      res.json({
        success: true,
        data: user.favoriteDeals
      });
    } else {
      // Fallback to memory storage
      const memoryUsers = getMemoryUsers();
      const user = memoryUsers.find(u => u.id === req.user.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // For memory storage, we'll just return the deal IDs
      // In a real app, you'd fetch the actual deal data
      res.json({
        success: true,
        data: user.favoriteDeals,
        message: 'Using memory storage (MongoDB not connected)'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching favorites',
      error: error.message
    });
  }
};