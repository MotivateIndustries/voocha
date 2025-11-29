import express from 'express';
import { register, login, getProfile, updateProfile, changePassword, logout } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';
import { validate, registerSchema, loginSchema, sanitizeInput } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.post('/register', sanitizeInput, validate(registerSchema), register);
router.post('/login', sanitizeInput, validate(loginSchema), login);

// Protected routes (require authentication)
router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);
router.put('/password', authenticateToken, changePassword);
router.post('/logout', authenticateToken, logout);

export default router;