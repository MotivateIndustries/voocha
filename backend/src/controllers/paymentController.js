import analyticsService from '../services/analyticsService.js';

class PaymentController {
  // Simulate subscription creation (you'll integrate with actual payment gateway later)
  async createSubscription(req, res) {
    try {
      const { planId, paymentMethod, amount } = req.body;
      const userId = req.user.id; // From auth middleware

      // Simulate payment processing
      const paymentGateway = 'stripe'; // Example
      const subscriptionId = 'sub_' + Math.random().toString(36).substr(2, 9);

      // Track successful subscription
      await analyticsService.trackSubscriptionCreated(
        userId,
        planId,
        amount,
        paymentGateway,
        {
          subscription_id: subscriptionId,
          payment_method: paymentMethod
        }
      );

      res.status(200).json({
        success: true,
        message: 'Subscription created successfully',
        data: {
          subscriptionId,
          planId,
          amount
        }
      });
    } catch (error) {
      console.error('Subscription creation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create subscription'
      });
    }
  }

  // Handle payment failures
  async handlePaymentFailure(req, res) {
    try {
      const { planId, amount, errorCode, paymentGateway = 'stripe' } = req.body;
      const userId = req.user.id;

      // Track payment failure
      await analyticsService.trackPaymentFailed(
        userId,
        planId,
        amount,
        paymentGateway,
        errorCode,
        {
          retry_attempt: req.body.retryAttempt || 1
        }
      );

      res.status(400).json({
        success: false,
        message: 'Payment failed',
        errorCode: errorCode
      });
    } catch (error) {
      console.error('Payment failure handling error:', error);
      res.status(500).json({
        success: false,
        message: 'Error processing payment failure'
      });
    }
  }

  // Cancel subscription
  async cancelSubscription(req, res) {
    try {
      const { subscriptionId } = req.body;
      const userId = req.user.id;

      // Track subscription cancellation
      await analyticsService.trackUserLifecycleEvent(
        userId,
        'Subscription_Cancelled',
        {
          subscription_id: subscriptionId,
          cancellation_reason: req.body.reason || 'user_initiated'
        }
      );

      res.status(200).json({
        success: true,
        message: 'Subscription cancelled successfully'
      });
    } catch (error) {
      console.error('Subscription cancellation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to cancel subscription'
      });
    }
  }
}

export default new PaymentController();