import { PostHog } from 'posthog-node';

let posthogClient = null;

export const initPostHog = () => {
  if (!posthogClient) {
    posthogClient = new PostHog(
      'phc_wHfYcqhixntGPNUfCuQpEUwyAf4WWc2KYAdxnsxrS27',
      {
        host: 'https://us.i.posthog.com',
        flushAt: parseInt(process.env.POSTHOG_FLUSH_AT) || 1, // Flush immediately for testing
        flushInterval: parseInt(process.env.POSTHOG_FLUSH_INTERVAL) || 1000
      }
    );
    console.log('✅ PostHog analytics initialized');
  }
  return posthogClient;
};

export const getPostHog = () => {
  if (!posthogClient) {
    return initPostHog();
  }
  return posthogClient;
};

export const captureEvent = async (distinctId, event, properties = {}) => {
  const client = getPostHog();
  if (client) {
    try {
      console.log(`📊 PostHog Event: ${event} for user: ${distinctId}`);
      console.log('📋 Event Properties:', properties);
      
      await client.capture({
        distinctId,
        event,
        properties
      });
      
      // Force flush to ensure event is sent immediately
      await client.flush();
      console.log(`✅ Event ${event} sent successfully`);
      
      return { success: true, event, distinctId };
    } catch (error) {
      console.error('❌ PostHog capture error:', error);
      return { success: false, error: error.message };
    }
  }
  return { success: false, error: 'PostHog client not initialized' };
};

export const identifyUser = async (distinctId, properties = {}) => {
  const client = getPostHog();
  if (client) {
    try {
      console.log(`👤 Identifying user: ${distinctId}`);
      
      await client.identify({
        distinctId,
        properties
      });
      
      await client.flush();
      console.log(`✅ User ${distinctId} identified successfully`);
      
      return { success: true, distinctId };
    } catch (error) {
      console.error('❌ PostHog identify error:', error);
      return { success: false, error: error.message };
    }
  }
  return { success: false, error: 'PostHog client not initialized' };
};

export const setUserProperties = async (distinctId, properties) => {
  const client = getPostHog();
  if (client) {
    try {
      console.log(`🔧 Setting properties for user: ${distinctId}`);
      
      await client.peopleSet({
        distinctId,
        properties
      });
      
      await client.flush();
      console.log(`✅ Properties set for user ${distinctId}`);
      
      return { success: true, distinctId };
    } catch (error) {
      console.error('❌ PostHog peopleSet error:', error);
      return { success: false, error: error.message };
    }
  }
  return { success: false, error: 'PostHog client not initialized' };
};

// Test function specifically for your integration testing
export const testPostHogIntegration = async () => {
  const testUserId = 'test-user-' + Date.now();
  const testEvent = 'posthog_integration_test';
  
  console.log('🧪 Starting PostHog integration test...');
  
  try {
    // Step 1: Identify user
    const identifyResult = await identifyUser(testUserId, {
      email: 'test@example.com',
      plan: 'tester',
      source: 'integration_test'
    });
    
    if (!identifyResult.success) {
      throw new Error(`Identify failed: ${identifyResult.error}`);
    }
    
    // Step 2: Capture test event
    const captureResult = await captureEvent(testUserId, testEvent, {
      test: true,
      source: 'integration_test',
      category: 'user_lifecycle',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    });
    
    if (!captureResult.success) {
      throw new Error(`Capture failed: ${captureResult.error}`);
    }
    
    // Step 3: Set user properties
    const propertiesResult = await setUserProperties(testUserId, {
      test_user: true,
      integration_test_completed: true,
      last_test_at: new Date().toISOString()
    });
    
    console.log('🎉 PostHog integration test completed successfully!');
    
    return {
      success: true,
      message: 'PostHog integration test completed - real events sent',
      data: {
        event: testEvent,
        userId: testUserId,
        identify: identifyResult,
        capture: captureResult,
        properties: propertiesResult
      }
    };
    
  } catch (error) {
    console.error('❌ PostHog integration test failed:', error);
    return {
      success: false,
      message: `PostHog integration test failed: ${error.message}`,
      error: error.message
    };
  }
};

export const shutdownPostHog = async () => {
  if (posthogClient) {
    await posthogClient.shutdown();
    console.log('📊 PostHog analytics shutdown');
  }
};

// Export the client directly for advanced usage
export default getPostHog;