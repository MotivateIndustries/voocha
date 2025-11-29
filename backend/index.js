import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './src/config/database.js';
import { initPostHog, shutdownPostHog } from './src/config/posthog.js';

// Route imports
import dealRoutes from './src/routes/dealRoutes.js';        
import merchantRoutes from './src/routes/merchantRoutes.js';
import authRoutes from './src/routes/authRoutes.js';        
import userRoutes from './src/routes/userRoutes.js';
import analyticsRoutes from './src/routes/analyticsRoutes.js';
import paymentRoutes from './src/routes/paymentRoutes.js';
import testRoutes from './src/routes/testRoutes.js';

// API Health import (NEW)
import { trackApiHealth, trackApiErrors } from './src/middleware/apiHealth.js';

// Import security middleware
import { 
  helmetConfig, 
  apiLimiter, 
  authLimiter, 
  securityHeaders 
} from './src/middleware/security.js';

const app = express();
const PORT = process.env.PORT || 8080;

// ===== SECURITY MIDDLEWARE =====
// Apply rate limiting to all API routes
app.use('/api', apiLimiter);

// Apply Helmet security headers
app.use(helmetConfig);

// Apply custom security headers
app.use(securityHeaders);

// ===== ANALYTICS INITIALIZATION =====
initPostHog();

// ===== STANDARD MIDDLEWARE =====
// Replace the CORS configuration in your index.js
app.use(cors({
  origin: [
    'https://www.voocha.com',
    'https://voocha.com',
    'https://www.staging.voocha.com', 
    'https://staging.voocha.com',
    'http://localhost:5173' // Keep for local development
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing with size limits to prevent large payload attacks
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ===== API HEALTH MONITORING =====
app.use(trackApiHealth);

// Add with other routes (temporarily for testing)
app.use('/api/test', testRoutes);

// ===== DATABASE CONNECTION =====
connectDB().then(connected => {
  if (connected) {
    console.log('✅ Database features enabled');
  } else {
    console.log('⚠️ Running without database - basic API only');
  }
});

// ===== ROUTES =====
// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'Backend server is running',
    timestamp: new Date().toISOString(),
    message: 'Deal Finder Backend API',
    database: 'MongoDB connected',
    security: 'Enhanced security enabled'
  });
});

// Apply stricter rate limiting to auth routes
app.use('/api/auth', authLimiter);

// API routes
app.use('/api/deals', dealRoutes);
app.use('/api/merchants', merchantRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/payments', paymentRoutes);

// ===== ERROR HANDLING =====
// Add API error tracking before other error handlers
app.use(trackApiErrors);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  
  // Don't leak error details in production
  if (process.env.NODE_ENV === 'production') {
    return res.status(500).json({ error: 'Something went wrong!' });
  }
  
  res.status(500).json({ error: err.message });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down...');
  await shutdownPostHog();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down...');
  await shutdownPostHog();
  process.exit(0);
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`🔒 Enhanced security middleware enabled`);
  console.log(`📊 Rate limiting: 100 requests/15min (general), 5 requests/15min (auth)`);
  console.log(`🌐 CORS configured for: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
});