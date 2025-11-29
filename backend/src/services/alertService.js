import nodemailer from 'nodemailer';

class AlertService {
  constructor() {
    this.enabled = true;
    this.alertConfig = {
      // Critical failure thresholds
      paymentFailureRate: 0.1, // 10% failure rate
      apiErrorRate: 0.05, // 5% error rate
      highLatencyThreshold: 5000, // 5 seconds
      
      // Alert channels
      emailAlerts: process.env.ALERT_EMAILS ? process.env.ALERT_EMAILS.split(',') : [],
      slackWebhook: process.env.SLACK_WEBHOOK_URL,
      
      // Cooldown period between alerts (minutes)
      cooldownMinutes: 30
    };
    
    this.lastAlertTime = {};
    this.setupTransporter();
  }

  setupTransporter() {
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    }
  }

  // Check if we should send alert (cooldown mechanism)
  shouldSendAlert(alertType) {
    const now = Date.now();
    const lastTime = this.lastAlertTime[alertType];
    
    if (!lastTime) {
      this.lastAlertTime[alertType] = now;
      return true;
    }
    
    const minutesSinceLastAlert = (now - lastTime) / (1000 * 60);
    if (minutesSinceLastAlert >= this.alertConfig.cooldownMinutes) {
      this.lastAlertTime[alertType] = now;
      return true;
    }
    
    return false;
  }

  // Critical Payment Failures Alert
  async alertPaymentFailure(userId, errorCode, amount, planId) {
    if (!this.enabled || !this.shouldSendAlert('payment_failure')) return;

    const criticalErrors = ['card_declined', 'insufficient_funds', 'fraud_detected'];
    
    if (criticalErrors.includes(errorCode)) {
      const subject = `🚨 CRITICAL: Payment Failure - ${errorCode}`;
      const message = `
Critical payment failure detected:

- User: ${userId || 'Unknown'}
- Error: ${errorCode}
- Amount: $${amount}
- Plan: ${planId}
- Time: ${new Date().toISOString()}

This requires immediate attention as it may indicate:
- Payment gateway issues
- Fraudulent activity
- System configuration problems

Check the payment logs for details.
      `;

      await this.sendAlert(subject, message, 'payment_failure');
    }
  }

  // API Health Critical Alerts
  async alertApiCriticalFailure(endpoint, statusCode, latencyMs, errorCount) {
    if (!this.enabled || !this.shouldSendAlert('api_critical')) return;

    const isCritical = 
      statusCode >= 500 || // Server errors
      latencyMs > this.alertConfig.highLatencyThreshold || // High latency
      errorCount > 10; // High error volume

    if (isCritical) {
      const subject = `🚨 CRITICAL: API Failure - ${endpoint} (${statusCode})`;
      const message = `
Critical API failure detected:

- Endpoint: ${endpoint}
- Status Code: ${statusCode}
- Latency: ${latencyMs}ms
- Error Count: ${errorCount}
- Time: ${new Date().toISOString()}

This may indicate:
- Server infrastructure issues
- Database connection problems
- Code bugs in the endpoint

Immediate investigation required.
      `;

      await this.sendAlert(subject, message, 'api_critical');
    }
  }

  // System Down Alert
  async alertSystemDown(service, error) {
    if (!this.enabled || !this.shouldSendAlert('system_down')) return;

    const subject = `🚨 SYSTEM DOWN: ${service} Service Unavailable`;
    const message = `
SYSTEM SERVICE DOWN:

- Service: ${service}
- Error: ${error.message}
- Time: ${new Date().toISOString()}
- Stack: ${error.stack}

IMMEDIATE ACTION REQUIRED:
1. Check service status
2. Review error logs
3. Restart service if needed
4. Verify database connections
      `;

    await this.sendAlert(subject, message, 'system_down');
  }

  // High Error Rate Alert
  async alertHighErrorRate(service, errorRate, threshold) {
    if (!this.enabled || !this.shouldSendAlert('high_error_rate')) return;

    const subject = `⚠️ HIGH ERROR RATE: ${service} (${(errorRate * 100).toFixed(1)}%)`;
    const message = `
High error rate detected:

- Service: ${service}
- Current Rate: ${(errorRate * 100).toFixed(1)}%
- Threshold: ${(threshold * 100).toFixed(1)}%
- Time: ${new Date().toISOString()}

Investigation recommended to prevent service degradation.
      `;

    await this.sendAlert(subject, message, 'high_error_rate');
  }

  // Send alert through multiple channels
  async sendAlert(subject, message, alertType) {
    console.log(`🔔 ALERT [${alertType}]: ${subject}`);
    
    // Log to console (always)
    console.log(`📋 Alert Details: ${message}`);

    // Send email if configured
    if (this.transporter && this.alertConfig.emailAlerts.length > 0) {
      try {
        await this.transporter.sendMail({
          from: process.env.SMTP_FROM || 'alerts@voocha.com',
          to: this.alertConfig.emailAlerts.join(','),
          subject: `[Voocha Alert] ${subject}`,
          text: message,
          html: `<pre>${message}</pre>`
        });
        console.log('📧 Email alert sent');
      } catch (emailError) {
        console.error('❌ Failed to send email alert:', emailError);
      }
    }

    // Send Slack notification if configured
    if (this.alertConfig.slackWebhook) {
      try {
        await this.sendSlackAlert(subject, message, alertType);
      } catch (slackError) {
        console.error('❌ Failed to send Slack alert:', slackError);
      }
    }
  }

  // Slack integration
  async sendSlackAlert(subject, message, alertType) {
    const payload = {
      text: `🔔 *${subject}*`,
      attachments: [
        {
          color: this.getAlertColor(alertType),
          text: message,
          ts: Math.floor(Date.now() / 1000)
        }
      ]
    };

    await fetch(this.alertConfig.slackWebhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  }

  getAlertColor(alertType) {
    const colors = {
      'payment_failure': 'danger',
      'api_critical': 'danger', 
      'system_down': 'danger',
      'high_error_rate': 'warning'
    };
    return colors[alertType] || 'warning';
  }

  // Test alert endpoint
  async sendTestAlert() {
    const subject = 'TEST: Alert System Working';
    const message = `
This is a test alert from your Voocha backend analytics system.

- System: Backend Analytics Alerts
- Status: Operational
- Time: ${new Date().toISOString()}

If you receive this, your alert system is working correctly!
    `;

    await this.sendAlert(subject, message, 'test');
  }
}

// Create singleton instance
const alertService = new AlertService();
export default alertService;