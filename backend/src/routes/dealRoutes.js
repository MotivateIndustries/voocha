import express from 'express';
import { createDeal, getDeals, getDealById } from '../controllers/dealController.js';
import { authenticateToken } from '../middleware/auth.js'; // Add this import

const router = express.Router();

// POST /api/deals - Create new deal (now requires authentication)
router.post('/', authenticateToken, createDeal); // Add authenticateToken middleware

// GET /api/deals - Get all deals (public)
router.get('/', getDeals);

// GET /api/deals/:id - Get deal by ID (public)  
router.get('/:id', getDealById);

export default router;