import express from 'express';
import paymentController from '../controllers/paymentController.js';
import { authenticateToken } from '../middleware/auth.js';  // Fixed import name

const router = express.Router();

// All payment routes require authentication
router.use(authenticateToken);  // Fixed function name

// POST /api/payments/subscribe - Create new subscription
router.post('/subscribe', paymentController.createSubscription);

// POST /api/payments/failure - Handle payment failure
router.post('/failure', paymentController.handlePaymentFailure);

// POST /api/payments/cancel - Cancel subscription
router.post('/cancel', paymentController.cancelSubscription);

export default router;