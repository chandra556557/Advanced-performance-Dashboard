const express = require('express');
const { getCollection, isConnected } = require('../config/database');
const router = express.Router();

// Generate unique ID
const generateId = () => `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Performance calculation functions
const calculatePerformanceScore = (analysis) => {
  try {
    if (!analysis || !analysis.aggregateStats) return 0;
    
    const stats = analysis.aggregateStats;
    const avgResponseTime = stats.averageResponseTime || 0;
    const errorRate = stats.errorRate || 0;
    const throughput = stats.throughputPerSecond || 0;
    
    // Score based on response time (lower is better)
    const responseTimeScore = Math.max(0, 100 - (avgResponseTime / 50)); // 50ms = perfect
    
    // Score based on error rate (lower is better)
    const errorScore = Math.max(0, 100 - (errorRate * 10)); // 10% error = 0 score
    
    // Score based on throughput (higher is better, normalized)
    const throughputScore = Math.min(100, throughput * 2); // 50 TPS = perfect
    
    // Weighted average
    return Math.round((responseTimeScore * 0.4 + errorScore * 0.4 + throughputScore * 0.2));
  } catch (error) {
    console.warn('Error calculating performance score:', error);
    return 0;
  }
};

const calculateGrade = (analysis) => {
  const score = calculatePerformanceScore(analysis);
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
};

const calculateResponseTimeScore = (analysis) => {
  try {
    if (!analysis || !analysis.aggregateStats) return 0;
    const avgResponseTime = analysis.aggregateStats.averageResponseTime || 0;
    return Math.max(0, Math.round(100 - (avgResponseTime / 50))); // 50ms = perfect
  } catch (error) {
    return 0;
  }
};

const calculateThroughputScore = (analysis) => {
  try {
    if (!analysis || !analysis.aggregateStats) return 0;
    const throughput = analysis.aggregateStats.throughputPerSecond || 0;
    return Math.min(100, Math.round(throughput * 2)); // 50 TPS = perfect
  } catch (error) {
    return 0;
  }
};

const calculateErrorRateScore = (analysis) => {
  try {
    if (!analysis || !analysis.aggregateStats) return 100;
    const errorRate = analysis.aggregateStats.errorRate || 0;
    return Math.max(0, Math.round(100 - (errorRate * 10))); // 10% error = 0 score
  } catch (error) {
    return 100;
  }
};

const generateRecommendations = (analysis) => {
  const recommendations = [];
  
  try {
    if (!analysis || !analysis.aggregateStats) {
      return ['Review test configuration and ensure proper analysis data'];
    }
    
    const stats = analysis.aggregateStats;
    const avgResponseTime = stats.averageResponseTime || 0;
    const errorRate = stats.errorRate || 0;
    const throughput = stats.throughputPerSecond || 0;
    
    // Response time recommendations
    if (avgResponseTime > 2000) {
      recommendations.push('⚠️ High response times detected - investigate database queries and server performance');
    } else if (avgResponseTime > 1000) {
      recommendations.push('📈 Response times could be improved - consider caching and optimization');
    } else if (avgResponseTime < 100) {
      recommendations.push('✅ Excellent response times - maintain current performance');
    }
    
    // Error rate recommendations
    if (errorRate > 5) {
      recommendations.push('🚨 Critical: High error rate - immediate investigation required');
    } else if (errorRate > 1) {
      recommendations.push('⚠️ Error rate above acceptable threshold - review failed requests');
    } else if (errorRate === 0) {
      recommendations.push('✅ Perfect: No errors detected in test execution');
    }
    
    // Throughput recommendations
    if (throughput < 10) {
      recommendations.push('📊 Low throughput - consider scaling resources or optimizing bottlenecks');
    } else if (throughput > 100) {
      recommendations.push('🚀 High throughput achieved - excellent performance');
    }
    
    // General recommendations
    if (recommendations.length === 0) {
      recommendations.push('🎯 Performance metrics are within acceptable ranges - continue monitoring');
    }
    
    // Add monitoring suggestion
    recommendations.push('📈 Consider running regular performance tests to track trends over time');
    
  } catch (error) {
    console.warn('Error generating recommendations:', error);
    recommendations.push('📋 Unable to generate specific recommendations - review detailed metrics manually');
  }
  
  return recommendations.slice(0, 5); // Limit to 5 recommendations
};

// Save test result
router.post('/', async (req, res) => {
  try {
    if (!isConnected()) {
      return res.status(503).json({
        success: false,
        error: 'Database not available',
        message: 'Frontend will use localStorage fallback'
      });
    }

    const { testName, fileName, analysis, metadata = {} } = req.body;
    
    if (!testName || !fileName || !analysis) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: testName, fileName, analysis'
      });
    }
    
    const collection = getCollection('test_results');
    
    const testResult = {
      id: generateId(),
      userId: req.body.userId || 'anonymous',
      testName,
      fileName,
      timestamp: new Date(),
      analysis,
      metadata: {
        testEnvironment: metadata.testEnvironment || 'unknown',
        testType: metadata.testType || 'load_test',
        userCount: metadata.userCount || 0,
        duration: metadata.duration || 0,
        buildVersion: metadata.buildVersion || 'unknown',
        ...metadata
      },
      performance: {
        overallScore: calculatePerformanceScore(analysis),
        grade: calculateGrade(analysis),
        responseTimeScore: calculateResponseTimeScore(analysis),
        throughputScore: calculateThroughputScore(analysis),
        errorRateScore: calculateErrorRateScore(analysis),
        recommendations: generateRecommendations(analysis)
      },
      tags: metadata.tags || [],
      isPublic: metadata.isPublic || false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await collection.insertOne(testResult);
    
    res.status(201).json({
      success: true,
      message: 'Test result saved successfully',
      data: {
        id: testResult.id,
        testName: testResult.testName,
        timestamp: testResult.timestamp,
        performanceScore: testResult.performance.overallScore
      }
    });
  } catch (error) {
    console.error('Error saving test result:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save test result',
      message: error.message
    });
  }
});

// Get historical analyses
router.get('/historical', async (req, res) => {
  try {
    const { userId = 'anonymous', limit = 10, environment, testType } = req.query;
    
    const collection = getCollection('test_results');
    
    const query = { userId };
    if (environment) query['metadata.testEnvironment'] = environment;
    if (testType) query['metadata.testType'] = testType;
    
    const results = await collection
      .find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .toArray();
    
    res.json({
      success: true,
      data: results.map(result => ({
        id: result.id,
        testName: result.testName,
        timestamp: result.timestamp,
        analysis: result.analysis,
        metadata: result.metadata,
        performance: result.performance
      }))
    });
  } catch (error) {
    console.error('Error getting historical analyses:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get historical analyses',
      message: error.message
    });
  }
});

// Get test result by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const collection = getCollection('test_results');
    const result = await collection.findOne({ id });
    
    if (!result) {
      return res.status(404).json({
        success: false,
        error: 'Test result not found'
      });
    }
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error getting test result:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get test result',
      message: error.message
    });
  }
});

module.exports = router;