import analyticsService from '../services/analyticsService.js';

// Middleware to track API health and failures
export const trackApiHealth = (req, res, next) => {
  req.startTime = Date.now();
  
  // Store original end method
  const originalEnd = res.end;
  
  // Override end method to capture response details
  res.end = function(chunk, encoding) {
    const endTime = Date.now();
    const latencyMs = endTime - req.startTime;
    
    // Track failures (4xx and 5xx status codes)
    if (res.statusCode >= 400) {
      const userId = req.user?.id || null;
      
      analyticsService.trackApiRequestFailure(
        userId,
        req.path,
        res.statusCode,
        latencyMs,
        {
          method: req.method,
          user_agent: req.get('User-Agent'),
          ip_address: req.ip
        }
      ).catch(error => {
        console.error('Error tracking API health:', error);
      });
    }
    
    // Call original end method
    originalEnd.call(this, chunk, encoding);
  };
  
  next();
};

// Error tracking middleware
export const trackApiErrors = (err, req, res, next) => {
  const latencyMs = Date.now() - req.startTime;
  const userId = req.user?.id || null;
  
  analyticsService.trackApiRequestFailure(
    userId,
    req.path,
    500, // Internal server error
    latencyMs,
    {
      method: req.method,
      error_message: err.message,
      error_stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
      user_agent: req.get('User-Agent'),
      ip_address: req.ip
    }
  ).catch(error => {
    console.error('Error tracking API error:', error);
  });
  
  next(err);
};