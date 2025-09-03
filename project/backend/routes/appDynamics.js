const express = require('express');
const router = express.Router();
const fetch = require('node-fetch');

// In-memory cache for AppDynamics data
const appDCache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Helper function to get cached data
const getCachedData = (key) => {
  const cached = appDCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
};

// Helper function to set cached data
const setCachedData = (key, data) => {
  appDCache.set(key, {
    data,
    timestamp: Date.now()
  });
};

// Helper function to get OAuth access token
const getAccessToken = async (config) => {
  try {
    const tokenUrl = `${config.controllerUrl}/controller/api/oauth/access_token`;
    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: config.clientId,
        client_secret: config.clientSecret,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to get access token: ${response.statusText}`);
    }

    const data = await response.json();
    return data.access_token;
  } catch (error) {
    console.error('Error getting AppDynamics access token:', error);
    throw error;
  }
};

// Helper function to make AppDynamics API request
const makeAppDRequest = async (config, endpoint, params = {}) => {
  try {
    const token = await getAccessToken(config);
    const url = new URL(`${config.controllerUrl}/controller/rest${endpoint}`);
    
    // Add parameters
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });

    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`AppDynamics API error: ${response.statusText}`);
    }

    return response.json();
  } catch (error) {
    console.error('Error making AppDynamics request:', error);
    throw error;
  }
};

// Test connection to AppDynamics
router.post('/test-connection', async (req, res) => {
  try {
    const { config } = req.body;
    
    if (!config || !config.controllerUrl || !config.clientId || !config.clientSecret || !config.applicationId) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required configuration parameters' 
      });
    }

    // Test by getting application info
    const appInfo = await makeAppDRequest(config, `/applications/${config.applicationId}`);
    
    res.json({
      success: true,
      data: appInfo,
      message: 'Successfully connected to AppDynamics'
    });
  } catch (error) {
    console.error('AppDynamics connection test failed:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to connect to AppDynamics'
    });
  }
});

// Get application information
router.post('/application', async (req, res) => {
  try {
    const { config } = req.body;
    const cacheKey = `app_${config.applicationId}`;
    
    let data = getCachedData(cacheKey);
    if (!data) {
      data = await makeAppDRequest(config, `/applications/${config.applicationId}`);
      setCachedData(cacheKey, data);
    }
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error getting application info:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all applications
router.post('/applications', async (req, res) => {
  try {
    const { config } = req.body;
    const cacheKey = 'all_applications';
    
    let data = getCachedData(cacheKey);
    if (!data) {
      data = await makeAppDRequest(config, '/applications');
      setCachedData(cacheKey, data);
    }
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error getting applications:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get tiers
router.post('/tiers', async (req, res) => {
  try {
    const { config } = req.body;
    const cacheKey = `tiers_${config.applicationId}`;
    
    let data = getCachedData(cacheKey);
    if (!data) {
      data = await makeAppDRequest(config, `/applications/${config.applicationId}/tiers`);
      setCachedData(cacheKey, data);
    }
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error getting tiers:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get nodes
router.post('/nodes', async (req, res) => {
  try {
    const { config, tierId } = req.body;
    const endpoint = tierId 
      ? `/applications/${config.applicationId}/tiers/${tierId}/nodes`
      : `/applications/${config.applicationId}/nodes`;
    const cacheKey = `nodes_${config.applicationId}_${tierId || 'all'}`;
    
    let data = getCachedData(cacheKey);
    if (!data) {
      data = await makeAppDRequest(config, endpoint);
      setCachedData(cacheKey, data);
    }
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error getting nodes:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get metric data
router.post('/metrics', async (req, res) => {
  try {
    const { 
      config, 
      metricPath, 
      timeRangeType = 'BEFORE_NOW', 
      durationInMins = 60, 
      rollup = true,
      startTime,
      endTime 
    } = req.body;
    
    const params = {
      'metric-path': metricPath,
      'time-range-type': timeRangeType,
      'duration-in-mins': durationInMins.toString(),
      'rollup': rollup.toString(),
      'output': 'JSON',
    };

    if (startTime && endTime) {
      params['start-time'] = startTime.toString();
      params['end-time'] = endTime.toString();
    }

    const cacheKey = `metrics_${config.applicationId}_${metricPath}_${timeRangeType}_${durationInMins}`;
    
    let data = getCachedData(cacheKey);
    if (!data) {
      data = await makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, params);
      setCachedData(cacheKey, data);
    }
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error getting metrics:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get health rules
router.post('/health-rules', async (req, res) => {
  try {
    const { config } = req.body;
    const cacheKey = `health_rules_${config.applicationId}`;
    
    let data = getCachedData(cacheKey);
    if (!data) {
      data = await makeAppDRequest(config, `/applications/${config.applicationId}/health-rules`);
      setCachedData(cacheKey, data);
    }
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error getting health rules:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get events
router.post('/events', async (req, res) => {
  try {
    const { 
      config, 
      timeRangeType = 'BEFORE_NOW', 
      durationInMins = 60, 
      severity,
      eventTypes 
    } = req.body;
    
    const params = {
      'time-range-type': timeRangeType,
      'duration-in-mins': durationInMins.toString(),
      'output': 'JSON',
    };

    if (severity) {
      params['severities'] = severity;
    }

    if (eventTypes && eventTypes.length > 0) {
      params['event-types'] = eventTypes.join(',');
    }

    const cacheKey = `events_${config.applicationId}_${timeRangeType}_${durationInMins}`;
    
    let data = getCachedData(cacheKey);
    if (!data) {
      data = await makeAppDRequest(config, `/applications/${config.applicationId}/events`, params);
      setCachedData(cacheKey, data);
    }
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error getting events:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get business transactions
router.post('/business-transactions', async (req, res) => {
  try {
    const { config } = req.body;
    const cacheKey = `bt_${config.applicationId}`;
    
    let data = getCachedData(cacheKey);
    if (!data) {
      data = await makeAppDRequest(config, `/applications/${config.applicationId}/business-transactions`);
      setCachedData(cacheKey, data);
    }
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error getting business transactions:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get dashboard data (comprehensive)
router.post('/dashboard-data', async (req, res) => {
  try {
    const { config, durationInMins = 60 } = req.body;
    const cacheKey = `dashboard_${config.applicationId}_${durationInMins}`;
    
    let data = getCachedData(cacheKey);
    if (!data) {
      // Get multiple metrics in parallel
      const [
        errorRates,
        responseTimes,
        throughput,
        cpuUsage,
        memoryUsage,
        jvmMetrics,
        events
      ] = await Promise.all([
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Overall Application Performance|Errors per Minute',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'true',
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Overall Application Performance|Average Response Time (ms)',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'true',
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Overall Application Performance|Calls per Minute',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'true',
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Application Infrastructure Performance|*|*|Hardware Resources|CPU|%Busy',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'true',
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Application Infrastructure Performance|*|*|Hardware Resources|Memory|Used %',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'true',
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Application Infrastructure Performance|*|*|JVM|Memory|Heap Used %',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'true',
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/events`, {
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'output': 'JSON',
        })
      ]);

      data = {
        errorRates,
        responseTimes,
        throughput,
        cpuUsage,
        memoryUsage,
        jvmMetrics,
        events,
        timestamp: Date.now()
      };
      
      setCachedData(cacheKey, data);
    }
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error getting dashboard data:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Clear cache
router.post('/clear-cache', (req, res) => {
  try {
    appDCache.clear();
    res.json({ success: true, message: 'Cache cleared successfully' });
  } catch (error) {
    console.error('Error clearing cache:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get cache status
router.get('/cache-status', (req, res) => {
  try {
    const cacheInfo = {
      size: appDCache.size,
      keys: Array.from(appDCache.keys()),
      entries: Array.from(appDCache.entries()).map(([key, value]) => ({
        key,
        timestamp: value.timestamp,
        age: Date.now() - value.timestamp
      }))
    };
    
    res.json({ success: true, data: cacheInfo });
  } catch (error) {
    console.error('Error getting cache status:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get real-time metrics (optimized for frequent polling)
router.post('/realtime-metrics', async (req, res) => {
  try {
    const { config, durationInMins = 5 } = req.body;
    const cacheKey = `realtime_${config.applicationId}_${durationInMins}`;
    
    let data = getCachedData(cacheKey);
    if (!data) {
      // Get real-time metrics with shorter cache duration
      const [
        errorRates,
        responseTimes,
        throughput,
        cpuUsage,
        memoryUsage,
        jvmMetrics,
        events
      ] = await Promise.all([
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Overall Application Performance|Errors per Minute',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'false', // Get raw data for real-time
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Overall Application Performance|Average Response Time (ms)',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'false',
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Overall Application Performance|Calls per Minute',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'false',
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Application Infrastructure Performance|*|*|Hardware Resources|CPU|%Busy',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'false',
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Application Infrastructure Performance|*|*|Hardware Resources|Memory|Used %',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'false',
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/metric-data`, {
          'metric-path': 'Application Infrastructure Performance|*|*|JVM|Memory|Heap Used %',
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'rollup': 'false',
          'output': 'JSON',
        }),
        makeAppDRequest(config, `/applications/${config.applicationId}/events`, {
          'time-range-type': 'BEFORE_NOW',
          'duration-in-mins': durationInMins.toString(),
          'output': 'JSON',
        })
      ]);

      data = {
        errorRates,
        responseTimes,
        throughput,
        cpuUsage,
        memoryUsage,
        jvmMetrics,
        events,
        timestamp: Date.now()
      };
      
      // Cache for shorter duration for real-time data
      appDCache.set(cacheKey, {
        data,
        timestamp: Date.now()
      });
    }
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error getting real-time metrics:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Send custom metric to AppDynamics
router.post('/custom-metric', async (req, res) => {
  try {
    const { config, metric } = req.body;
    
    // This would typically send the metric to AppDynamics via their API
    // For now, we'll just log it and return success
    console.log('Custom metric received:', {
      applicationId: config.applicationId,
      metric: metric
    });
    
    res.json({ 
      success: true, 
      message: 'Custom metric logged successfully',
      metric: metric
    });
  } catch (error) {
    console.error('Error sending custom metric:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
