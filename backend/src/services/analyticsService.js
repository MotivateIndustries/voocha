import Analytics from '../models/Analytics.js';
import alertService from './alertService.js';
import { getPostHog } from '../config/posthog.js'; // <-- ADDED POSTHOG IMPORT

class BackendAnalyticsService {
  constructor() {
    this.enabled = true;
    this.posthog = getPostHog(); // <-- ADDED POSTHOG INIT
    this.posthogEnabled = this.posthog; // Enable in all environments //
  }

  /**
   * Track high-value backend events that GA4 misses
   */

  // ===== USER LIFECYCLE EVENTS =====
  async trackUserLifecycleEvent(userId, eventType, metadata = {}) {
    if (!this.enabled) return;

    const eventData = {
      type: eventType, // Use the exact event type without prefix
      userId,
      metadata: {
        ...metadata,
        category: 'user_lifecycle',
        timestamp: new Date().toISOString()
      }
    };

    await this.storeEvent(eventData);
    await this.sendToPostHog(eventData); // <-- ADDED POSTHOG CALL
    console.log('👤 User Lifecycle Event:', eventType, 'for user:', userId);
  }

  // ===== AUTHENTICATION EVENTS =====
  async trackAuthEvent(userId, eventType, metadata = {}) {
    if (!this.enabled) return;

    const eventData = {
      type: 'auth_' + eventType, // Prefix auth events
      userId,
      metadata: {
        ...metadata,
        sensitive: true,
        category: 'authentication',
        timestamp: new Date().toISOString()
      }
    };

    await this.storeEvent(eventData);
    await this.sendToPostHog(eventData); // <-- ADDED POSTHOG CALL
    console.log('🔐 Auth Event Tracked:', eventType, 'for user:', userId);
  }

  // ===== MONETIZATION EVENTS =====
  async trackSubscriptionCreated(userId, planId, amount, paymentGateway, metadata = {}) {
    if (!this.enabled) return;

    const eventData = {
      type: 'Subscription_Created',
      userId,
      metadata: {
        ...metadata,
        plan_id: planId,
        amount: amount,
        payment_gateway: paymentGateway,
        category: 'monetization',
        timestamp: new Date().toISOString()
      }
    };

    await this.storeEvent(eventData);
    await this.sendToPostHog(eventData); // <-- ADDED POSTHOG CALL
    console.log('💰 Subscription Created:', 'Plan:', planId, 'Amount:', amount, 'User:', userId);
  }

  async trackPaymentFailed(userId, planId, amount, paymentGateway, errorCode, metadata = {}) {
    if (!this.enabled) return;

    const eventData = {
      type: 'Payment_Failed',
      userId,
      metadata: {
        ...metadata,
        plan_id: planId,
        amount: amount,
        payment_gateway: paymentGateway,
        error_code: errorCode,
        category: 'monetization',
        timestamp: new Date().toISOString()
      }
    };

    await this.storeEvent(eventData);
    await this.sendToPostHog(eventData); // <-- ADDED POSTHOG CALL
    console.log('❌ Payment Failed:', 'Error:', errorCode, 'Plan:', planId, 'User:', userId);

    // Trigger alert for critical payment failures
    await alertService.alertPaymentFailure(userId, errorCode, amount, planId);
  }

  // ===== CORE VALUE ACTION EVENTS =====
  async trackProjectCreated(userId, projectType, featureUsed, metadata = {}) {
    if (!this.enabled) return;

    const eventData = {
      type: 'Project_Created',
      userId,
      metadata: {
        ...metadata,
        project_type: projectType,
        feature_used: featureUsed,
        category: 'core_value',
        timestamp: new Date().toISOString()
      }
    };

    await this.storeEvent(eventData);
    await this.sendToPostHog(eventData); // <-- ADDED POSTHOG CALL
    console.log('🚀 Project Created:', 'Type:', projectType, 'Feature:', featureUsed, 'User:', userId);
  }

  async trackDataUpdated(userId, projectType, featureUsed, metadata = {}) {
    if (!this.enabled) return;

    const eventData = {
      type: 'Data_Updated',
      userId,
      metadata: {
        ...metadata,
        project_type: projectType,
        feature_used: featureUsed,
        category: 'core_value',
        timestamp: new Date().toISOString()
      }
    };

    await this.storeEvent(eventData);
    await this.sendToPostHog(eventData); // <-- ADDED POSTHOG CALL
    console.log('📊 Data Updated:', 'Type:', projectType, 'Feature:', featureUsed, 'User:', userId);
  }

  // ===== API HEALTH EVENTS =====
  async trackApiRequestFailure(userId, endpoint, statusCode, latencyMs, metadata = {}) {
    if (!this.enabled) return;

    const eventData = {
      type: 'API_Request_Failure',
      userId: userId || 'anonymous',
      metadata: {
        ...metadata,
        endpoint: endpoint,
        status_code: statusCode,
        latency_ms: latencyMs,
        category: 'api_health',
        timestamp: new Date().toISOString()
      }
    };

    await this.storeEvent(eventData);
    await this.sendToPostHog(eventData); // <-- ADDED POSTHOG CALL
    console.log('🔴 API Health Event:', 'Endpoint:', endpoint, 'Status:', statusCode, 'Latency:', latencyMs + 'ms');

    // Trigger alert for critical API failures
    await alertService.alertApiCriticalFailure(endpoint, statusCode, latencyMs, 1);
  }

  // ===== MONETIZATION EVENTS =====
  async trackMonetizationEvent(userId, eventType, revenue = 0, context = {}) {
    if (!this.enabled) return;

    const eventData = {
      type: 'monetization_' + eventType,
      userId,
      metadata: {
        revenue: revenue,
        currency: context.currency || 'USD',
        product_id: context.productId,
        transaction_id: context.transactionId,
        payment_method: context.paymentMethod,
        ...context,
        category: 'monetization',
        timestamp: new Date().toISOString()
      }
    };

    await this.storeEvent(eventData);
    await this.sendToPostHog(eventData); // <-- ADDED POSTHOG CALL
    console.log('💰 Monetization Event:', eventType, 'Revenue:', revenue);
  }

  // ===== CORE VALUE ACTIONS =====
  async trackCoreValueAction(userId, actionType, context = {}) {
    if (!this.enabled) return;

    const eventData = {
      type: 'core_action_' + actionType,
      userId,
      metadata: {
        ...context,
        category: 'core_value',
        timestamp: new Date().toISOString()
      }
    };

    await this.storeEvent(eventData);
    await this.sendToPostHog(eventData); // <-- ADDED POSTHOG CALL
    console.log('🎯 Core Value Action:', actionType, 'for user:', userId);
  }

  // ===== API HEALTH EVENTS =====
  async trackAPIHealthEvent(eventType, context = {}) {
    if (!this.enabled) return;

    const eventData = {
      type: 'api_' + eventType,
      userId: context.userId || null,
      metadata: {
        endpoint: context.endpoint,
        method: context.method,
        status_code: context.statusCode,
        latency_ms: context.latencyMs,
        error_message: context.errorMessage,
        ...context,
        category: 'api_health',
        timestamp: new Date().toISOString()
      }
    };

    await this.storeEvent(eventData);
    await this.sendToPostHog(eventData); // <-- ADDED POSTHOG CALL
    console.log('🛠️ API Health Event:', eventType, 'Endpoint:', context.endpoint);
  }

  /**
   * Send event to PostHog in addition to your existing storage
   */
  async sendToPostHog(eventData) {
    if (!this.posthogEnabled) return;

    try {
      const distinctId = eventData.userId || 'anonymous';
      
      this.posthog.capture({
        distinctId,
        event: eventData.type,
        properties: {
          ...eventData.metadata,
          server_side: true,
          environment: process.env.NODE_ENV
        }
      });
      
      console.log(`📊 PostHog Event: ${eventData.type} for user: ${distinctId}`);
    } catch (error) {
      console.error('Error sending to PostHog:', error);
    }
  }

  /**
   * Identify user in PostHog
   */
  async identifyUser(userId, userProperties = {}) {
    if (!this.posthogEnabled) return;

    try {
      this.posthog.identify({
        distinctId: userId,
        properties: {
          ...userProperties,
          environment: process.env.NODE_ENV,
          identified_at: new Date().toISOString()
        }
      });
      console.log(`📊 Identified user in PostHog: ${userId}`);
    } catch (error) {
      console.error('Error identifying user in PostHog:', error);
    }
  }

  // ===== BASIC EVENT STORAGE =====
  async storeEvent(eventData) {
    try {
      // Check if MongoDB is connected before trying to save
      const Analytics = (await import('../models/Analytics.js')).default;
      
      // Simple check - if we can create a model instance, DB is likely connected
      const analytics = new Analytics(eventData);
      
      // Use a timeout to prevent hanging
      const savePromise = analytics.save();
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database timeout')), 2000);
      });
      
      await Promise.race([savePromise, timeoutPromise]);
      
    } catch (error) {
      console.error('Error storing analytics event:', error.message);
      // Fallback to console logging for critical events
      console.log('📋 Analytics Fallback:', {
        type: eventData.type,
        userId: eventData.userId,
        metadata: eventData.metadata
      });
    }
  }
}

// Create singleton instance
const analyticsService = new BackendAnalyticsService();
export default analyticsService;