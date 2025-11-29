import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { 
  getUserPreferences, 
  updateUserPreferences,
  addToFavorites,
  removeFromFavorites,
  getFavorites
} from '../controllers/userController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// GET /api/user/preferences - Get user preferences
router.get('/preferences', getUserPreferences);

// PUT /api/user/preferences - Update user preferences
router.put('/preferences', updateUserPreferences);

// POST /api/user/favorites - Add deal to favorites
router.post('/favorites', addToFavorites);

// DELETE /api/user/favorites - Remove deal from favorites
router.delete('/favorites', removeFromFavorites);

// GET /api/user/favorites - Get user favorites
router.get('/favorites', getFavorites);

export default router;