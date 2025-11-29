import express from 'express';
import { generateToken, memoryAuth } from '../middleware/auth.js';
import paymentController from '../controllers/paymentController.js';
import { authenticateToken } from '../middleware/auth.js';
import analyticsService from '../services/analyticsService.js';
import alertService from '../services/alertService.js';
import { testPostHogIntegration } from '../controllers/analyticsController.js';

const router = express.Router();

// GET /api/test/token - Generate a test token
router.get('/token', (req, res) => {
  // Create a test user
  const testUser = {
    id: 'test_user_123',
    email: 'test@voocha.com',
    name: 'Test User'
  };

  // Add to memory storage
  memoryAuth.addUser(testUser);

  // Generate token
  const token = generateToken(testUser.id);
  memoryAuth.addToken(token, testUser.id);

  res.json({
    success: true,
    token: token,
    user: testUser,
    message: 'Use this token for testing payment endpoints'
  });
});

// POST /api/test/posthog - Test PostHog integration directly
router.post('/posthog', async (req, res) => {
  try {
    await testPostHogIntegration(req, res);
  } catch (error) {
    console.error('PostHog test route error:', error);
    res.status(500).json({
      success: false,
      message: 'PostHog test failed',
      error: error.message
    });
  }
});

// Test Core Value Actions directly
router.post('/test-project-created', authenticateToken, async (req, res) => {
  try {
    const { projectType, featureUsed } = req.body;
    const userId = req.user.id;

    await analyticsService.trackProjectCreated(userId, projectType, featureUsed, {
      test_data: true,
      ...req.body.metadata
    });

    res.status(200).json({
      success: true,
      message: 'Project created event tracked successfully'
    });
  } catch (error) {
    console.error('Test project creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to track project creation'
    });
  }
});

router.post('/test-data-updated', authenticateToken, async (req, res) => {
  try {
    const { projectType, featureUsed } = req.body;
    const userId = req.user.id;

    await analyticsService.trackDataUpdated(userId, projectType, featureUsed, {
      test_data: true,
      ...req.body.metadata
    });

    res.status(200).json({
      success: true,
      message: 'Data updated event tracked successfully'
    });
  } catch (error) {
    console.error('Test data update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to track data update'
    });
  }
});

// Test payment endpoints (protected)
router.post('/test-subscription', authenticateToken, paymentController.createSubscription);
router.post('/test-payment-failure', authenticateToken, paymentController.handlePaymentFailure);

// Alert Testing Routes
router.post('/test-alert', async (req, res) => {
  try {
    const { alertType } = req.body;
    
    switch(alertType) {
      case 'payment_failure':
        await alertService.alertPaymentFailure('test_user_123', 'card_declined', 29.99, 'premium_yearly');
        break;
      case 'api_critical':
        await alertService.alertApiCriticalFailure('/api/payments/subscribe', 500, 12000, 15);
        break;
      case 'system_down':
        await alertService.alertSystemDown('MongoDB', new Error('Connection refused'));
        break;
      case 'high_error_rate':
        await alertService.alertHighErrorRate('Payment Service', 0.15, 0.1);
        break;
      default:
        await alertService.sendTestAlert();
    }

    res.json({
      success: true,
      message: `Test alert '${alertType}' triggered`
    });
  } catch (error) {
    console.error('Test alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to trigger test alert'
    });
  }
});

export default router;