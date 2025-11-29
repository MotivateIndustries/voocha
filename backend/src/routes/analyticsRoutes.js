import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { 
  trackEvent, 
  getMerchantInsights, 
  getPlatformMetrics,
  testPostHogIntegration
} from '../controllers/analyticsController.js';

const router = express.Router();

// POST /api/analytics/view - Track analytics event (public for basic events)
router.post('/view', trackEvent);

// POST /api/analytics/test-posthog - Test PostHog integration (public for testing)
router.post('/test-posthog', testPostHogIntegration);

// GET /api/analytics/merchant/:merchantId - Get merchant insights (protected)
router.get('/merchant/:merchantId', authenticateToken, getMerchantInsights);

// GET /api/analytics/platform - Get platform metrics (protected)
router.get('/platform', authenticateToken, getPlatformMetrics);

export default router;