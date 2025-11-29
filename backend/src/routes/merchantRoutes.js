import express from 'express';
import { 
  getMerchants, 
  getMerchantById, 
  getMerchantsByCategory 
} from '../controllers/merchantController.js';

const router = express.Router();

// GET /api/merchants - Get all merchants with filters
router.get('/', getMerchants);

// GET /api/merchants/category/:category - Get merchants by category
router.get('/category/:category', getMerchantsByCategory);

// GET /api/merchants/:id - Get single merchant by ID
router.get('/:id', getMerchantById);

export default router;