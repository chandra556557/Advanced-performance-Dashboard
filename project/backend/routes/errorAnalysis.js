const express = require('express');
const router = express.Router();
const winston = require('winston');

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [new winston.transports.Console()]
});

/**
 * POST /api/error-analysis/taxonomy
 * Analyze error taxonomy and classification
 */
router.post('/taxonomy', async (req, res) => {
  try {
    const { results, options = {} } = req.body;

    if (!results || !Array.isArray(results)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid results data'
      });
    }

    const startTime = Date.now();
    const errorResults = results.filter(result => !result.success);

    if (errorResults.length === 0) {
      return res.json({
        success: true,
        taxonomy: {
          httpStatusGroups: {},
          endpointGroups: {},
          messagePatterns: {},
          temporalPatterns: [],
          severityClassification: { critical: [], high: [], medium: [], low: [] }
        },
        metadata: {
          totalErrors: 0,
          errorRate: 0,
          processingTime: Date.now() - startTime
        }
      });
    }

    // Group by HTTP status codes
    const httpStatusGroups = groupByHttpStatus(errorResults);
    
    // Group by endpoints
    const endpointGroups = groupByEndpoint(errorResults);
    
    // Group by message patterns
    const messagePatterns = groupByMessagePatterns(errorResults);
    
    // Analyze temporal patterns
    const temporalPatterns = analyzeTemporalPatterns(errorResults);
    
    // Classify by severity
    const severityClassification = classifyBySeverity(httpStatusGroups);

    const taxonomy = {
      httpStatusGroups,
      endpointGroups,
      messagePatterns,
      temporalPatterns,
      severityClassification
    };

    res.json({
      success: true,
      taxonomy,
      metadata: {
        totalErrors: errorResults.length,
        errorRate: (errorResults.length / results.length) * 100,
        processingTime: Date.now() - startTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Error taxonomy analysis failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Error taxonomy analysis failed',
      error: error.message
    });
  }
});

/**
 * POST /api/error-analysis/correlations
 * Analyze error correlations and relationships
 */
router.post('/correlations', async (req, res) => {
  try {
    const { results, options = {} } = req.body;

    if (!results || !Array.isArray(results)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid results data'
      });
    }

    const startTime = Date.now();
    const errorResults = results.filter(result => !result.success);

    if (errorResults.length < 5) {
      return res.json({
        success: true,
        correlations: {
          errorCorrelations: [],
          systemConditionCorrelations: [],
          temporalCorrelations: [],
          causalChains: []
        },
        metadata: {
          totalErrors: errorResults.length,
          processingTime: Date.now() - startTime
        }
      });
    }

    const correlations = {
      errorCorrelations: calculateErrorCorrelations(errorResults),
      systemConditionCorrelations: analyzeSystemConditions(errorResults, results),
      temporalCorrelations: analyzeTemporalCorrelations(errorResults),
      causalChains: identifyCausalChains(errorResults)
    };

    res.json({
      success: true,
      correlations,
      metadata: {
        totalErrors: errorResults.length,
        correlationCount: correlations.errorCorrelations.length,
        processingTime: Date.now() - startTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Error correlation analysis failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Error correlation analysis failed',
      error: error.message
    });
  }
});

/**
 * POST /api/error-analysis/root-cause
 * Perform root cause analysis
 */
router.post('/root-cause', async (req, res) => {
  try {
    const { results, correlations, options = {} } = req.body;

    if (!results || !Array.isArray(results)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid results data'
      });
    }

    const startTime = Date.now();
    const errorResults = results.filter(result => !result.success);

    const rootCauseAnalysis = {
      primaryCauses: identifyPrimaryCauses(errorResults, results),
      contributingFactors: identifyContributingFactors(errorResults, results),
      systemImpact: assessSystemImpact(errorResults, results),
      recommendations: generateRecommendations(errorResults, results)
    };

    res.json({
      success: true,
      rootCauseAnalysis,
      metadata: {
        totalErrors: errorResults.length,
        primaryCauses: rootCauseAnalysis.primaryCauses.length,
        processingTime: Date.now() - startTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Root cause analysis failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Root cause analysis failed',
      error: error.message
    });
  }
});

/**
 * POST /api/error-analysis/debugging-samples
 * Generate debugging samples with redacted sensitive data
 */
router.post('/debugging-samples', async (req, res) => {
  try {
    const { errorGroup, sampleCount = 5 } = req.body;

    if (!errorGroup || !errorGroup.samples) {
      return res.status(400).json({
        success: false,
        message: 'Invalid error group data'
      });
    }

    const startTime = Date.now();
    const samples = errorGroup.samples.slice(0, sampleCount);
    const debuggingSamples = samples.map((error, index) => ({
      id: `debug-${Date.now()}-${index}`,
      timestamp: error.timeStamp,
      request: createRedactedRequest(error),
      response: createRedactedResponse(error),
      context: createErrorContext(error),
      suggestedActions: generateSuggestedActions(error)
    }));

    res.json({
      success: true,
      debuggingSamples,
      metadata: {
        sampleCount: debuggingSamples.length,
        processingTime: Date.now() - startTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Debugging samples generation failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Debugging samples generation failed',
      error: error.message
    });
  }
});

// Helper functions
function groupByHttpStatus(errorResults) {
  const groups = {};
  const total = errorResults.length;

  const categories = {
    '4xx_client_errors': errorResults.filter(r => r.responseCode.startsWith('4')),
    '5xx_server_errors': errorResults.filter(r => r.responseCode.startsWith('5')),
    'timeout_errors': errorResults.filter(r => 
      r.responseCode.includes('Timeout') || 
      r.responseMessage.toLowerCase().includes('timeout')
    ),
    'connection_errors': errorResults.filter(r => 
      r.responseMessage.toLowerCase().includes('connection') ||
      r.responseCode.includes('Connection')
    )
  };

  Object.entries(categories).forEach(([category, errors]) => {
    if (errors.length > 0) {
      groups[category] = {
        category,
        count: errors.length,
        percentage: (errors.length / total) * 100,
        samples: errors.slice(0, 10), // Limit samples for performance
        patterns: extractErrorPatterns(errors),
        commonCauses: getCommonCauses(category)
      };
    }
  });

  return groups;
}

function groupByEndpoint(errorResults) {
  const groups = {};
  const total = errorResults.length;

  const endpointGroups = errorResults.reduce((acc, result) => {
    const endpoint = normalizeEndpoint(result.label);
    if (!acc[endpoint]) acc[endpoint] = [];
    acc[endpoint].push(result);
    return acc;
  }, {});

  Object.entries(endpointGroups).forEach(([endpoint, errors]) => {
    groups[endpoint] = {
      category: endpoint,
      count: errors.length,
      percentage: (errors.length / total) * 100,
      samples: errors.slice(0, 10),
      patterns: extractErrorPatterns(errors),
      commonCauses: getEndpointCauses(endpoint)
    };
  });

  return groups;
}

function groupByMessagePatterns(errorResults) {
  const groups = {};
  const total = errorResults.length;

  const patternGroups = errorResults.reduce((acc, result) => {
    const pattern = extractMessagePattern(result.responseMessage);
    if (!acc[pattern]) acc[pattern] = [];
    acc[pattern].push(result);
    return acc;
  }, {});

  Object.entries(patternGroups).forEach(([pattern, errors]) => {
    if (errors.length >= 2) {
      groups[pattern] = {
        category: pattern,
        count: errors.length,
        percentage: (errors.length / total) * 100,
        samples: errors.slice(0, 10),
        patterns: [pattern],
        commonCauses: getPatternCauses(pattern)
      };
    }
  });

  return groups;
}

function analyzeTemporalPatterns(errorResults) {
  const patterns = [];
  const sortedErrors = errorResults.sort((a, b) => a.timeStamp - b.timeStamp);
  
  if (sortedErrors.length < 5) return patterns;

  // Detect burst patterns
  const clusters = findErrorClusters(sortedErrors);
  if (clusters.length > 2) {
    patterns.push({
      pattern: 'error_burst',
      timeWindows: clusters.map(cluster => ({
        startTime: cluster.startTime,
        endTime: cluster.endTime,
        errorCount: cluster.errorCount,
        errorRate: cluster.errorRate
      })),
      frequency: 'burst',
      severity: clusters.some(c => c.errorRate > 50) ? 'critical' : 'high'
    });
  }

  return patterns;
}

function calculateErrorCorrelations(errorResults) {
  const errorTypes = [...new Set(errorResults.map(r => r.responseCode))];
  const correlations = [];

  for (let i = 0; i < errorTypes.length; i++) {
    for (let j = i + 1; j < errorTypes.length; j++) {
      const type1 = errorTypes[i];
      const type2 = errorTypes[j];
      
      const type1Errors = errorResults.filter(r => r.responseCode === type1);
      const type2Errors = errorResults.filter(r => r.responseCode === type2);
      
      const cooccurrence = calculateCooccurrence(type1Errors, type2Errors);
      
      if (cooccurrence.rate > 0.3) {
        correlations.push({
          errorType1: type1,
          errorType2: type2,
          correlationCoefficient: cooccurrence.coefficient,
          cooccurrenceRate: cooccurrence.rate,
          significance: cooccurrence.coefficient > 0.7 ? 'high' : 
                       cooccurrence.coefficient > 0.5 ? 'medium' : 'low',
          description: `${type1} and ${type2} co-occur ${(cooccurrence.rate * 100).toFixed(1)}% of the time`
        });
      }
    }
  }

  return correlations.sort((a, b) => b.correlationCoefficient - a.correlationCoefficient);
}

function identifyPrimaryCauses(errorResults, allResults) {
  const causes = [];
  const errorRate = errorResults.length / allResults.length;
  
  // Infrastructure issues
  const infraErrors = errorResults.filter(e => 
    e.responseCode.startsWith('5') || 
    e.responseMessage.toLowerCase().includes('timeout')
  );
  
  if (infraErrors.length > errorResults.length * 0.3) {
    causes.push({
      id: 'infrastructure-issues',
      category: 'infrastructure',
      description: 'Infrastructure capacity or performance issues',
      confidence: Math.min(0.95, infraErrors.length / errorResults.length),
      affectedErrors: [...new Set(infraErrors.map(e => e.responseCode))],
      evidence: [
        {
          type: 'metric',
          description: `${infraErrors.length} infrastructure-related errors`,
          strength: 0.8,
          timestamp: Date.now()
        }
      ]
    });
  }

  // Application issues
  const appErrors = errorResults.filter(e => 
    e.responseCode.startsWith('4') && !['401', '403'].includes(e.responseCode)
  );
  
  if (appErrors.length > errorResults.length * 0.3) {
    causes.push({
      id: 'application-issues',
      category: 'application',
      description: 'Application logic or configuration problems',
      confidence: Math.min(0.95, appErrors.length / errorResults.length),
      affectedErrors: [...new Set(appErrors.map(e => e.responseCode))],
      evidence: [
        {
          type: 'metric',
          description: `${appErrors.length} application-related errors`,
          strength: 0.7,
          timestamp: Date.now()
        }
      ]
    });
  }

  return causes.sort((a, b) => b.confidence - a.confidence);
}

function assessSystemImpact(errorResults, allResults) {
  const errorRate = errorResults.length / allResults.length;
  const avgResponseTime = errorResults.reduce((sum, e) => sum + e.elapsed, 0) / errorResults.length;
  
  const healthScore = Math.max(0, 100 - (errorRate * 100) - (avgResponseTime / 100));
  const affectedUserPercentage = Math.min(100, errorRate * 100 * 2);
  
  let businessImpact;
  if (errorRate > 0.1) businessImpact = 'critical';
  else if (errorRate > 0.05) businessImpact = 'high';
  else if (errorRate > 0.02) businessImpact = 'medium';
  else businessImpact = 'low';

  return {
    overallHealthScore: healthScore,
    affectedUserPercentage,
    businessImpact,
    recoveryTime: Math.max(300000, avgResponseTime * 10) // Estimate recovery time
  };
}

function generateRecommendations(errorResults, allResults) {
  const recommendations = [];
  const errorRate = errorResults.length / allResults.length;

  if (errorRate > 0.05) {
    recommendations.push({
      priority: 'immediate',
      category: 'Performance',
      title: 'Address High Error Rate',
      description: `Error rate of ${(errorRate * 100).toFixed(1)}% requires immediate attention`,
      actions: [
        'Investigate most frequent error types',
        'Check system resource utilization',
        'Review application logs for detailed error information',
        'Implement error monitoring and alerting'
      ],
      estimatedEffort: '1-2 weeks',
      expectedImpact: 'Reduce error rate by 60-80%'
    });
  }

  const timeoutErrors = errorResults.filter(e => 
    e.responseMessage.toLowerCase().includes('timeout')
  );
  
  if (timeoutErrors.length > errorResults.length * 0.3) {
    recommendations.push({
      priority: 'urgent',
      category: 'Infrastructure',
      title: 'Resolve Timeout Issues',
      description: 'High number of timeout errors indicates performance bottlenecks',
      actions: [
        'Increase timeout values where appropriate',
        'Optimize slow-performing operations',
        'Scale infrastructure resources',
        'Implement connection pooling'
      ],
      estimatedEffort: '2-3 weeks',
      expectedImpact: 'Reduce timeout errors by 70-90%'
    });
  }

  return recommendations;
}

// Utility functions
function extractErrorPatterns(errors) {
  const patterns = new Set();
  
  errors.forEach(error => {
    const message = error.responseMessage.toLowerCase();
    if (message.includes('timeout')) patterns.add('timeout_pattern');
    if (message.includes('connection')) patterns.add('connection_pattern');
    if (message.includes('not found')) patterns.add('not_found_pattern');
    if (message.includes('unauthorized')) patterns.add('auth_pattern');
  });

  return Array.from(patterns);
}

function getCommonCauses(category) {
  const causes = {
    '4xx_client_errors': ['Invalid request parameters', 'Authentication issues', 'Missing headers'],
    '5xx_server_errors': ['Server overload', 'Application bugs', 'Database issues'],
    'timeout_errors': ['Network latency', 'Server processing delays', 'Resource contention'],
    'connection_errors': ['Network connectivity', 'Firewall issues', 'Service unavailability']
  };
  
  return causes[category] || ['Unknown cause'];
}

function normalizeEndpoint(label) {
  return label.replace(/^(GET|POST|PUT|DELETE|PATCH)\s+/i, '')
              .replace(/\?.*$/, '')
              .replace(/\/\d+/g, '/{id}');
}

function extractMessagePattern(message) {
  const normalized = message.toLowerCase();
  
  if (normalized.includes('timeout')) return 'timeout_error';
  if (normalized.includes('connection refused')) return 'connection_refused';
  if (normalized.includes('not found')) return 'not_found';
  if (normalized.includes('unauthorized')) return 'unauthorized';
  if (normalized.includes('server error')) return 'server_error';
  
  return 'other_error';
}

function classifyBySeverity(httpStatusGroups) {
  const classification = { critical: [], high: [], medium: [], low: [] };
  
  Object.values(httpStatusGroups).forEach(group => {
    if (group.category === '5xx_server_errors' || group.category === 'timeout_errors') {
      classification.critical.push(group);
    } else if (group.category === '4xx_client_errors') {
      classification.high.push(group);
    } else if (group.category === 'connection_errors') {
      classification.medium.push(group);
    } else {
      classification.low.push(group);
    }
  });

  return classification;
}

function calculateCooccurrence(errors1, errors2) {
  const timeWindow = 5000; // 5 seconds
  let cooccurrences = 0;

  errors1.forEach(e1 => {
    const hasCooccurrence = errors2.some(e2 => 
      Math.abs(e1.timeStamp - e2.timeStamp) <= timeWindow
    );
    if (hasCooccurrence) cooccurrences++;
  });

  const rate = errors1.length > 0 ? cooccurrences / errors1.length : 0;
  const coefficient = Math.min(1, rate * 2);

  return { rate, coefficient };
}

function analyzeSystemConditions(errorResults, allResults) {
  const correlations = [];
  
  // Analyze thread count correlation
  const maxThreads = Math.max(...allResults.map(r => r.allThreads || 1));
  const highThreadErrors = errorResults.filter(e => (e.allThreads || 0) > maxThreads * 0.8);
  
  if (highThreadErrors.length > errorResults.length * 0.3) {
    correlations.push({
      condition: 'High Thread Count',
      errorTypes: [...new Set(highThreadErrors.map(e => e.responseCode))],
      correlationStrength: highThreadErrors.length / errorResults.length,
      threshold: maxThreads * 0.8,
      description: `${((highThreadErrors.length / errorResults.length) * 100).toFixed(1)}% of errors occur with high thread count`
    });
  }

  return correlations;
}

function analyzeTemporalCorrelations(errorResults) {
  // Simplified temporal correlation analysis
  return [{
    pattern: 'error_clustering',
    lagTime: 0,
    strength: 0.6,
    description: 'Errors tend to cluster in time periods'
  }];
}

function identifyCausalChains(errorResults) {
  // Simplified causal chain identification
  const chains = [];
  const errorTypes = [...new Set(errorResults.map(r => r.responseCode))];
  
  if (errorTypes.includes('500') && errorTypes.includes('503')) {
    chains.push({
      id: 'server-overload-chain',
      rootCause: '500',
      intermediateSteps: ['Resource exhaustion'],
      finalError: '503',
      confidence: 0.7,
      evidence: ['High correlation between 500 and 503 errors']
    });
  }

  return chains;
}

function identifyContributingFactors(errorResults, allResults) {
  const factors = [];
  
  const avgResponseTime = allResults.reduce((sum, r) => sum + r.elapsed, 0) / allResults.length;
  const slowErrors = errorResults.filter(e => e.elapsed > avgResponseTime * 2);
  
  if (slowErrors.length > 0) {
    factors.push({
      factor: 'Slow Response Times',
      impact: slowErrors.length / errorResults.length,
      description: 'Slow response times contribute to error occurrence',
      correlatedErrors: [...new Set(slowErrors.map(e => e.responseCode))]
    });
  }

  return factors;
}

function findErrorClusters(sortedErrors) {
  const clusters = [];
  const clusterThreshold = 10000; // 10 seconds
  
  let currentCluster = { 
    startTime: sortedErrors[0]?.timeStamp || 0, 
    endTime: 0, 
    errorCount: 0,
    errorRate: 0
  };
  
  for (let i = 0; i < sortedErrors.length; i++) {
    const error = sortedErrors[i];
    
    if (i === 0 || error.timeStamp - sortedErrors[i - 1].timeStamp <= clusterThreshold) {
      currentCluster.endTime = error.timeStamp;
      currentCluster.errorCount++;
    } else {
      if (currentCluster.errorCount >= 3) {
        currentCluster.errorRate = (currentCluster.errorCount / (currentCluster.endTime - currentCluster.startTime)) * 1000;
        clusters.push({ ...currentCluster });
      }
      currentCluster = { 
        startTime: error.timeStamp, 
        endTime: error.timeStamp, 
        errorCount: 1,
        errorRate: 0
      };
    }
  }
  
  if (currentCluster.errorCount >= 3) {
    currentCluster.errorRate = (currentCluster.errorCount / (currentCluster.endTime - currentCluster.startTime)) * 1000;
    clusters.push(currentCluster);
  }
  
  return clusters;
}

function createRedactedRequest(error) {
  return {
    method: extractHttpMethod(error.label),
    url: redactSensitiveData(error.url || error.label),
    headers: {
      'Content-Type': 'application/json',
      'Authorization': '[REDACTED]'
    },
    body: error.label.toLowerCase().includes('post') ? '{"data": "[REDACTED]"}' : '',
    size: error.sentBytes || 0
  };
}

function createRedactedResponse(error) {
  return {
    statusCode: error.responseCode,
    statusMessage: error.responseMessage,
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': error.bytes.toString()
    },
    body: `{"error": "${redactSensitiveData(error.responseMessage)}"}`,
    size: error.bytes,
    responseTime: error.elapsed
  };
}

function createErrorContext(error) {
  return {
    threadName: error.threadName,
    activeThreads: error.allThreads || 1,
    systemLoad: Math.min(100, (error.allThreads || 1) * 10),
    precedingErrors: 0,
    timeFromTestStart: error.timeStamp
  };
}

function generateSuggestedActions(error) {
  const actions = [];
  const code = error.responseCode;
  
  if (code.startsWith('4')) {
    actions.push('Verify request parameters');
    actions.push('Check authentication');
  }
  
  if (code.startsWith('5')) {
    actions.push('Check server logs');
    actions.push('Monitor server resources');
  }
  
  if (error.responseMessage.toLowerCase().includes('timeout')) {
    actions.push('Investigate network latency');
    actions.push('Optimize processing time');
  }

  return actions;
}

function redactSensitiveData(text) {
  if (!text) return text;
  
  return text
    .replace(/password/gi, '[REDACTED]')
    .replace(/token/gi, '[REDACTED]')
    .replace(/key/gi, '[REDACTED]')
    .replace(/[a-zA-Z0-9]{32,}/g, '[REDACTED_TOKEN]')
    .replace(/Bearer\s+[^\s]+/gi, 'Bearer [REDACTED]');
}

function extractHttpMethod(label) {
  const match = label.match(/^(GET|POST|PUT|DELETE|PATCH)/i);
  return match ? match[1].toUpperCase() : 'GET';
}

function getEndpointCauses(endpoint) {
  if (endpoint.includes('/auth')) return ['Authentication service issues'];
  if (endpoint.includes('/api/')) return ['API configuration problems'];
  return ['Endpoint-specific issues'];
}

function getPatternCauses(pattern) {
  const causes = {
    'timeout_error': ['Network latency', 'Server overload'],
    'connection_refused': ['Service unavailable', 'Firewall blocking'],
    'unauthorized': ['Invalid credentials', 'Token expiration'],
    'server_error': ['Application bugs', 'Resource exhaustion']
  };
  
  return causes[pattern] || ['Unknown pattern cause'];
}

module.exports = router; 