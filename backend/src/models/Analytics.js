import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: [
      // Frontend events (existing)
      'view', 'click', 'search', 'favorite', 'share',
      // Backend auth events (enhanced)
      'auth_registration_success', 'auth_registration_failed', 'auth_registration_error',
      'auth_login_success', 'auth_login_failed', 'auth_login_error',
      'auth_logout', 'auth_password_change',
      // User Lifecycle events (enhanced)
      'User_Signed_Up_Backend', 'Subscription_Cancelled',
      // Monetization events (new)
      'Subscription_Created', 'Payment_Failed',
      // Core Value Action events (new)
      'Project_Created', 'Data_Updated',
      // API Health events (new)
      'API_Request_Failure',
      // Backend business events
      'deal_interaction', 'merchant_performance', 'conversion',
      'user_preference_change', 'api_usage', 'security_event',
      'business_metrics'
    ]
  },
  dealId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Deal'
  },
  userId: {
    type: mongoose.Schema.Types.Mixed,
    ref: 'User'
  },
  merchantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Merchant'
  },
  sessionId: String,
  location: {
    city: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  device: {
    type: String,
    enum: ['mobile', 'tablet', 'desktop'],
    default: 'desktop'
  },
  browser: String,
  platform: String,
  searchQuery: String,
  metadata: mongoose.Schema.Types.Mixed
}, {
  timestamps: true
});

// Index for better query performance
analyticsSchema.index({ dealId: 1, type: 1 });
analyticsSchema.index({ merchantId: 1, type: 1 });
analyticsSchema.index({ userId: 1 });

const Analytics = mongoose.model('Analytics', analyticsSchema);

export default Analytics;