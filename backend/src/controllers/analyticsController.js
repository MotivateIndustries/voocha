import Analytics from '../models/Analytics.js';
import Deal from '../models/Deal.js';
import Merchant from '../models/Merchant.js';
import mongoose from 'mongoose';
import { testPostHogIntegration as posthogTest } from '../services/posthog.js';

// In-memory storage for testing when MongoDB is not available
let memoryAnalytics = [];
let nextAnalyticsId = 1;

// Helper to check if MongoDB is connected
const isDBConnected = () => {
  return Analytics.db.readyState === 1;
};

// Track analytics event
export const trackEvent = async (req, res) => {
  try {
    const { type, dealId, merchantId, searchQuery, location, device } = req.body;
    
    // Validation
    if (!type) {
      return res.status(400).json({
        success: false,
        message: 'Event type is required'
      });
    }

    const eventData = {
      type,
      dealId,
      merchantId,
      userId: req.user?.id,
      searchQuery,
      location,
      device: device || 'desktop',
      timestamp: new Date()
    };

    if (isDBConnected()) {
      const analytics = new Analytics(eventData);
      await analytics.save();

      // Update deal views/clicks if applicable
      if (dealId && (type === 'view' || type === 'click')) {
        const updateField = type === 'view' ? 'views' : 'clicks';
        await Deal.findByIdAndUpdate(dealId, { $inc: { [updateField]: 1 } });
      }

      res.status(201).json({
        success: true,
        message: 'Event tracked successfully'
      });
    } else {
      // Fallback to memory storage
      const analytics = {
        id: nextAnalyticsId++,
        ...eventData,
        createdAt: new Date()
      };
      memoryAnalytics.push(analytics);

      // Update deal views/clicks in memory if applicable
      if (dealId && (type === 'view' || type === 'click')) {
        console.log(`Tracked ${type} for deal ${dealId}`);
      }

      res.status(201).json({
        success: true,
        message: 'Event tracked successfully (memory storage)'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error tracking event',
      error: error.message
    });
  }
};

// Get merchant insights
export const getMerchantInsights = async (req, res) => {
  try {
    const { merchantId } = req.params;
    const { days = 30 } = req.query;

    if (!merchantId) {
      return res.status(400).json({
        success: false,
        message: 'Merchant ID is required'
      });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    if (isDBConnected()) {
      const insights = await Analytics.aggregate([
        {
          $match: {
            merchantId: new mongoose.Types.ObjectId(merchantId),
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 },
            uniqueUsers: { $addToSet: '$userId' }
          }
        }
      ]);

      const insightsWithUserCount = insights.map(insight => ({
        type: insight._id,
        count: insight.count,
        uniqueUsers: insight.uniqueUsers.filter(Boolean).length
      }));

      res.json({
        success: true,
        data: insightsWithUserCount
      });
    } else {
      const merchantAnalytics = memoryAnalytics.filter(
        a => a.merchantId == merchantId && new Date(a.createdAt) >= startDate
      );

      const insights = {};
      merchantAnalytics.forEach(event => {
        if (!insights[event.type]) {
          insights[event.type] = {
            type: event.type,
            count: 0,
            uniqueUsers: new Set()
          };
        }
        insights[event.type].count++;
        if (event.userId) {
          insights[event.type].uniqueUsers.add(event.userId);
        }
      });

      const insightsArray = Object.values(insights).map(insight => ({
        type: insight.type,
        count: insight.count,
        uniqueUsers: insight.uniqueUsers.size
      }));

      res.json({
        success: true,
        data: insightsArray,
        message: 'Using memory storage (MongoDB not connected)'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching merchant insights',
      error: error.message
    });
  }
};

// Get platform metrics
export const getPlatformMetrics = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    if (isDBConnected()) {
      const metrics = await Analytics.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $facet: {
            totalEvents: [
              { $count: 'count' }
            ],
            eventsByType: [
              {
                $group: {
                  _id: '$type',
                  count: { $sum: 1 }
                }
              }
            ],
            eventsByDevice: [
              {
                $group: {
                  _id: '$device',
                  count: { $sum: 1 }
                }
              }
            ],
            dailyActivity: [
              {
                $group: {
                  _id: {
                    $dateToString: {
                      format: '%Y-%m-%d',
                      date: '$createdAt'
                    }
                  },
                  count: { $sum: 1 }
                }
              },
              { $sort: { _id: 1 } }
            ]
          }
        }
      ]);

      res.json({
        success: true,
        data: metrics[0]
      });
    } else {
      const recentAnalytics = memoryAnalytics.filter(
        a => new Date(a.createdAt) >= startDate
      );

      const metrics = {
        totalEvents: [{ count: recentAnalytics.length }],
        eventsByType: [],
        eventsByDevice: [],
        dailyActivity: []
      };

      const typeCounts = {};
      const deviceCounts = {};
      const dailyCounts = {};

      recentAnalytics.forEach(event => {
        typeCounts[event.type] = (typeCounts[event.type] || 0) + 1;
        deviceCounts[event.device] = (deviceCounts[event.device] || 0) + 1;
        const day = event.createdAt.toISOString().split('T')[0];
        dailyCounts[day] = (dailyCounts[day] || 0) + 1;
      });

      metrics.eventsByType = Object.entries(typeCounts).map(([type, count]) => ({
        _id: type,
        count
      }));

      metrics.eventsByDevice = Object.entries(deviceCounts).map(([device, count]) => ({
        _id: device,
        count
      }));

      metrics.dailyActivity = Object.entries(dailyCounts).map(([date, count]) => ({
        _id: date,
        count
      })).sort((a, b) => a._id.localeCompare(b._id));

      res.json({
        success: true,
        data: metrics,
        message: 'Using memory storage (MongoDB not connected)'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching platform metrics',
      error: error.message
    });
  }
};

// SINGLE PostHog integration test endpoint
export const testPostHogIntegration = async (req, res) => {
  try {
    const result = await posthogTest();
    
    res.status(200).json(result);

  } catch (error) {
    console.error('PostHog integration test error:', error);
    res.status(500).json({
      success: false,
      message: 'Error testing PostHog integration',
      error: error.message
    });
  }
};

// Initialize sample data
memoryAnalytics = [
  {
    id: 1,
    type: 'view',
    dealId: '1',
    merchantId: '1',
    userId: 1,
    device: 'mobile',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
  },
  {
    id: 2,
    type: 'click',
    dealId: '1',
    merchantId: '1',
    userId: 1,
    device: 'mobile',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
  },
  {
    id: 3,
    type: 'view',
    dealId: '2',
    merchantId: '2',
    userId: 1,
    device: 'desktop',
    createdAt: new Date()
  }
];
nextAnalyticsId = 4;