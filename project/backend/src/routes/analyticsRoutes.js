import express from 'express';
import {
  AnalysisSessionModel,
  RequestRecordsModel,
  AIAnalysisResultsModel,
  ErrorAnalysisModel
} from '../database/models.js';
import {
  JTLAnalysis,
  PerformanceMetric,
  AIAnomaly,
  AIInsight
} from '../database/database.js';
import { query } from '../database/config.js';
import winston from 'winston';
import {
  transformRequestRecord,
  transformPerformanceMetrics,
  transformAnalysisSession,
  transformAIAnalysis,
  batchTransform
} from '../utils/dataTransformers.js';

const router = express.Router();
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.simple(),
  transports: [new winston.transports.Console()]
});

// Mock data for fallback when database is unavailable
const getMockDashboardData = () => {
  return {
    recentAnalyses: [
      {
        id: 'mock-1',
        filename: 'sample-load-test.jtl',
        status: 'completed',
        uploadedAt: new Date(Date.now() - 3600000).toISOString(),
        metrics: {
          totalRequests: 1000,
          avgResponseTime: 245,
          throughput: 8.5,
          errorRate: 2.1,
          p95ResponseTime: 450,
          p99ResponseTime: 680
        }
      },
      {
        id: 'mock-2',
        filename: 'api-performance-test.jtl',
        status: 'completed',
        uploadedAt: new Date(Date.now() - 7200000).toISOString(),
        metrics: {
          totalRequests: 2500,
          avgResponseTime: 180,
          throughput: 12.3,
          errorRate: 0.8,
          p95ResponseTime: 320,
          p99ResponseTime: 480
        }
      }
    ],
    totalAnalyses: 15,
    avgPerformanceScore: 78,
    criticalIssues: 3
  };
};

/**
 * GET /api/analytics/dashboard
 * Get general dashboard data with recent analyses and overall statistics
 */
router.get('/dashboard', async (req, res) => {
  try {
    // Get recent analyses from database
    const recentAnalyses = await AnalysisSessionModel.getRecent(10);
    
    // Get total count of analyses
    const totalCountResult = await query('SELECT COUNT(*) as count FROM analysis_sessions');
    const totalAnalyses = parseInt(totalCountResult.rows[0].count) || 0;
    
    // Calculate average performance score from AI analysis results
    const avgScoreResult = await query(`
      SELECT AVG(performance_score) as avg_score 
      FROM ai_analysis_results 
      WHERE performance_score IS NOT NULL
    `);
    const avgPerformanceScore = Math.round(parseFloat(avgScoreResult.rows[0].avg_score) || 0);
    
    // Count critical issues (high risk level analyses)
    const criticalIssuesResult = await query(`
      SELECT COUNT(*) as count 
      FROM ai_analysis_results 
      WHERE risk_level = 'high'
    `);
    const criticalIssues = parseInt(criticalIssuesResult.rows[0].count) || 0;
    
    // Transform recent analyses to match expected format
    const transformedAnalyses = recentAnalyses.map(analysis => ({
      id: analysis.id,
      filename: analysis.original_filename || analysis.filename,
      status: analysis.status,
      uploadedAt: analysis.upload_time,
      metrics: {
        totalRequests: analysis.total_requests || 0,
        avgResponseTime: analysis.avg_response_time || 0,
        throughput: analysis.throughput || 0,
        errorRate: analysis.error_rate || 0,
        p95ResponseTime: analysis.p95_response_time || 0,
        p99ResponseTime: analysis.p99_response_time || 0
      }
    }));
    
    const dashboardData = {
      recentAnalyses: transformedAnalyses,
      totalAnalyses,
      avgPerformanceScore,
      criticalIssues
    };
    
    res.json({
      success: true,
      data: dashboardData
    });
    
  } catch (error) {
    logger.error('Error fetching dashboard data:', error);
    
    // Check if it's a database connection error
    if (error.message && (error.message.includes('Connection terminated') || 
        error.message.includes('connection timeout') || 
        error.message.includes('ECONNREFUSED'))) {
      logger.warn('Database connection failed, using mock data fallback');
      
      const mockData = getMockDashboardData();
      return res.json({
        success: true,
        data: mockData,
        fallback: true,
        message: 'Using sample data - database connection unavailable'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard data'
    });
  }
});

/**
 * GET /api/analytics/dashboard/:analysisId
 * Get comprehensive dashboard data for an analysis
 */
router.get('/dashboard/:analysisId', async (req, res) => {
  try {
    const { analysisId } = req.params;
    const { timeRange = '1h' } = req.query;

    // Get analysis session info
    const analysisSession = await AnalysisSessionModel.findById(analysisId);
    if (!analysisSession) {
      return res.status(404).json({
        success: false,
        error: 'Analysis session not found'
      });
    }

    // Get performance metrics
    const performanceMetrics = await RequestRecordsModel.findBySessionId(analysisId);
    
    // Get request records for detailed analysis
    const requestRecords = await RequestRecordsModel.findBySessionId(analysisId);
    
    // Filter by time range if needed
    const now = Date.now();
    const timeRangeMs = getTimeRangeMs(timeRange);
    const startTime = now - timeRangeMs;
    
    const filteredRecords = requestRecords.filter(record => 
      record.timestamp_ms >= startTime
    );

    // Calculate key performance indicators from performance metrics and filtered records
    const kpis = calculateKPIsFromPostgres(performanceMetrics, filteredRecords);
    
    // Get time series data for charts
    const timeSeries = generateTimeSeriesFromPostgres(filteredRecords, timeRange);
    
    // Get top endpoints by various metrics
    const topEndpoints = getTopEndpointsFromPostgres(filteredRecords);
    
    // Get error analysis
    const errorAnalysis = getErrorAnalysisFromPostgres(filteredRecords);
    
    // Get AI analysis results
    const aiResults = await AIAnalysisResultsModel.findBySessionId(analysisId);
    
    // Get error analysis data
    const errorAnalysisData = await ErrorAnalysisModel.findBySessionId(analysisId);
    
    // Filter AI results by time range
    const recentAnomalies = aiResults
      .filter(result => result.created_at >= new Date(startTime))
      .slice(0, 10);

    // Get insights from AI results
    const insights = aiResults
      .sort((a, b) => (b.confidence || 0) - (a.confidence || 0))
      .slice(0, 20);

    res.json({
      success: true,
      data: {
        analysis: {
          id: analysisSession.id,
          fileName: analysisSession.file_name,
          status: analysisSession.status,
          uploadedAt: analysisSession.created_at,
          totalRecords: analysisSession.total_records
        },
        kpis,
        timeSeries,
        topEndpoints,
        errorAnalysis,
        anomalies: recentAnomalies,
        insights: insights.map(insight => ({
          id: insight.id,
          type: insight.analysis_type,
          confidence: insight.confidence,
          result: insight.result_data,
          recommendations: insight.recommendations || [],
          metadata: insight.metadata || {},
          createdAt: insight.created_at
        })),
        timeRange,
        dataPoints: filteredRecords.length
      }
    });

  } catch (error) {
    logger.error(`Dashboard data error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve dashboard data',
      details: error.message
    });
  }
});

/**
 * GET /api/analytics/performance/:analysisId
 * Get detailed performance analytics
 */
router.get('/performance/:analysisId', async (req, res) => {
  try {
    const { analysisId } = req.params;
    const { 
      groupBy = 'label', 
      metric = 'elapsed', 
      timeRange = '1h',
      percentiles = '50,90,95,99'
    } = req.query;

    const startTime = Date.now() - getTimeRangeMs(timeRange);
    
    // Get request records for the analysis session
    const requestRecords = await RequestRecordsModel.findBySessionId(analysisId);
    
    // Filter by time range
    const filteredRecords = requestRecords.filter(record => 
      record.timestamp_ms >= startTime
    );

    // Group records by specified field
    const groupedRecords = groupRecordsPostgres(filteredRecords, groupBy);
    
    // Calculate statistics for each group
    const performanceStats = {};
    const requestedPercentiles = percentiles.split(',').map(p => parseInt(p));
    
    for (const [group, groupRecords] of Object.entries(groupedRecords)) {
      const values = groupRecords.map(r => getMetricValue(r, metric)).filter(v => v != null).sort((a, b) => a - b);
      
      if (values.length > 0) {
        performanceStats[group] = {
          count: values.length,
          min: Math.min(...values),
          max: Math.max(...values),
          avg: values.reduce((a, b) => a + b, 0) / values.length,
          median: getPercentile(values, 50),
          percentiles: {},
          errorRate: groupRecords.filter(r => !r.success).length / groupRecords.length * 100,
          throughput: calculateThroughputFromRecords(groupRecords)
        };
        
        // Calculate requested percentiles
        requestedPercentiles.forEach(p => {
          performanceStats[group].percentiles[`p${p}`] = getPercentile(values, p);
        });
      }
    }

    // Generate trend data
    const trendData = generateTrendDataPostgres(filteredRecords, groupBy, metric, timeRange);
    
    res.json({
      success: true,
      data: {
        performanceStats,
        trendData,
        summary: {
          totalRequests: filteredRecords.length,
          uniqueGroups: Object.keys(groupedRecords).length,
          timeRange,
          metric,
          groupBy
        }
      }
    });

  } catch (error) {
    logger.error(`Performance analytics error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve performance analytics',
      details: error.message
    });
  }
});

/**
 * GET /api/analytics/anomalies/:analysisId
 * Get anomaly detection results
 */
router.get('/anomalies/:analysisId', async (req, res) => {
  try {
    const { analysisId } = req.params;
    const { 
      severity, 
      type, 
      timeRange = '24h',
      page = 1,
      limit = 50
    } = req.query;

    const offset = (page - 1) * limit;
    const startTime = Date.now() - getTimeRangeMs(timeRange);
    
    // Get AI analysis results (anomalies)
    let aiResults = await AIAnalysisResultsModel.findBySessionId(analysisId);
    
    // Filter by time range
    aiResults = aiResults.filter(result => 
      new Date(result.created_at).getTime() >= startTime
    );
    
    // Filter by severity if specified
    if (severity) {
      aiResults = aiResults.filter(result => 
        result.result_data && result.result_data.severity === severity
      );
    }
    
    // Filter by type if specified
    if (type) {
      aiResults = aiResults.filter(result => 
        result.analysis_type === type
      );
    }
    
    // Sort by creation date (newest first)
    aiResults.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    // Apply pagination
    const total = aiResults.length;
    const anomalies = aiResults.slice(offset, offset + parseInt(limit));

    // Calculate anomaly statistics from AI results
    const allAiResults = await AIAnalysisResultsModel.findBySessionId(analysisId);
    const anomalyStats = calculateAnomalyStats(allAiResults);

    // Generate anomaly timeline
    const timeline = generateAnomalyTimelinePostgres(aiResults, timeRange);

    res.json({
      success: true,
      data: {
        anomalies: anomalies.map(anomaly => ({
          id: anomaly.id,
          type: anomaly.analysis_type,
          severity: anomaly.result_data?.severity || 'medium',
          confidence: anomaly.confidence,
          result: anomaly.result_data,
          recommendations: anomaly.recommendations || [],
          metadata: anomaly.metadata || {},
          createdAt: anomaly.created_at,
          affectedMetrics: anomaly.result_data?.affectedMetrics || []
        })),
        statistics: anomalyStats,
        timeline,
        pagination: {
          total: total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    logger.error(`Anomalies analytics error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve anomaly data',
      details: error.message
    });
  }
});

/**
 * GET /api/analytics/insights/:analysisId
 * Get AI insights and recommendations
 */
router.get('/insights/:analysisId', async (req, res) => {
  try {
    const { analysisId } = req.params;
    const { category, severity, type } = req.query;

    const whereClause = { analysisId };

    if (category) {
      whereClause.category = category;
    }

    if (severity) {
      whereClause.severity = severity;
    }

    if (type) {
      whereClause.type = type;
    }

    const insights = await AIInsight.findAll({
      where: whereClause,
      order: [['severity', 'DESC'], ['confidence', 'DESC']]
    });

    // Group insights by category
    const groupedInsights = insights.reduce((acc, insight) => {
      const category = insight.category || 'general';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push({
        ...insight.toJSON(),
        recommendations: JSON.parse(insight.recommendations || '[]'),
        metadata: JSON.parse(insight.metadata || '{}')
      });
      return acc;
    }, {});

    // Calculate insight statistics
    const stats = {
      total: insights.length,
      bySeverity: {},
      byCategory: {},
      byType: {}
    };

    insights.forEach(insight => {
      // Count by severity
      stats.bySeverity[insight.severity] = (stats.bySeverity[insight.severity] || 0) + 1;
      
      // Count by category
      const category = insight.category || 'general';
      stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
      
      // Count by type
      stats.byType[insight.type] = (stats.byType[insight.type] || 0) + 1;
    });

    res.json({
      success: true,
      data: {
        insights: groupedInsights,
        statistics: stats,
        summary: {
          totalInsights: insights.length,
          categories: Object.keys(groupedInsights).length,
          highSeverityCount: insights.filter(i => i.severity === 'high').length,
          avgConfidence: insights.reduce((sum, i) => sum + i.confidence, 0) / insights.length || 0
        }
      }
    });

  } catch (error) {
    logger.error(`Insights analytics error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve insights',
      details: error.message
    });
  }
});

/**
 * GET /api/analytics/comparison
 * Compare multiple analyses
 */
router.get('/comparison', async (req, res) => {
  try {
    const { analysisIds, metrics = 'elapsed,throughput,errorRate' } = req.query;
    
    if (!analysisIds) {
      return res.status(400).json({
        success: false,
        error: 'analysisIds parameter is required'
      });
    }

    const ids = analysisIds.split(',').map(id => parseInt(id));
    const requestedMetrics = metrics.split(',');

    // Get analyses info
    const analyses = await JTLAnalysis.findAll({
      where: {
        id: {
          [Op.in]: ids
        }
      }
    });

    if (analyses.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No analyses found'
      });
    }

    // Get comparison data for each analysis
    const comparisonData = {};
    
    for (const analysis of analyses) {
      const records = await RequestRecordsModel.findBySessionId(analysis.id);
      const metrics = records.length > 0 ? [{
        avgElapsed: records.reduce((sum, r) => sum + r.elapsed, 0) / records.length,
        avgThroughput: records.reduce((sum, r) => sum + (r.throughput || 0), 0) / records.length,
        avgErrorRate: records.filter(r => r.success === false).length / records.length * 100,
        totalRequests: records.length,
        startTime: Math.min(...records.map(r => new Date(r.timestamp).getTime())),
        endTime: Math.max(...records.map(r => new Date(r.timestamp).getTime()))
      }] : [];

      const anomalyCount = await AIAnomaly.count({
        where: { analysisId: analysis.id }
      });

      const insightCount = await AIInsight.count({
        where: { analysisId: analysis.id }
      });

      comparisonData[analysis.id] = {
        analysis: {
          id: analysis.id,
          fileName: analysis.fileName,
          uploadedAt: analysis.uploadedAt,
          status: analysis.status
        },
        metrics: metrics[0] || {},
        anomalyCount,
        insightCount
      };
    }

    res.json({
      success: true,
      data: {
        comparison: comparisonData,
        summary: {
          analysesCount: analyses.length,
          comparedMetrics: requestedMetrics,
          generatedAt: new Date().toISOString()
        }
      }
    });

  } catch (error) {
    logger.error(`Comparison analytics error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to generate comparison',
      details: error.message
    });
  }
});

// Helper functions

function getTimeRangeMs(timeRange) {
  const ranges = {
    '15m': 15 * 60 * 1000,
    '30m': 30 * 60 * 1000,
    '1h': 60 * 60 * 1000,
    '6h': 6 * 60 * 60 * 1000,
    '12h': 12 * 60 * 60 * 1000,
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000
  };
  return ranges[timeRange] || ranges['1h'];
}

function calculateKPIsFromPostgres(performanceMetrics, filteredRecords) {
  if (filteredRecords.length === 0) {
    return {
      totalRequests: 0,
      avgResponseTime: 0,
      errorRate: 0,
      throughput: 0,
      p95ResponseTime: 0
    };
  }

  const responseTimes = filteredRecords.map(r => r.elapsed_time).sort((a, b) => a - b);
  const errors = filteredRecords.filter(r => !r.success).length;
  const timeSpan = (Math.max(...filteredRecords.map(r => r.timestamp_ms)) - 
                   Math.min(...filteredRecords.map(r => r.timestamp_ms))) / 1000;

  return {
    totalRequests: filteredRecords.length,
    avgResponseTime: responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
    errorRate: (errors / filteredRecords.length) * 100,
    throughput: timeSpan > 0 ? filteredRecords.length / timeSpan : 0,
    p95ResponseTime: getPercentile(responseTimes, 95)
  };
}

function generateTimeSeriesFromPostgres(filteredRecords, timeRange) {
  const bucketSize = getBucketSize(timeRange);
  const buckets = {};
  
  filteredRecords.forEach(record => {
    const bucketTime = Math.floor(record.timestamp_ms / bucketSize) * bucketSize;
    const bucketKey = new Date(bucketTime).toISOString();
    
    if (!buckets[bucketKey]) {
      buckets[bucketKey] = {
        timestamp: bucketKey,
        requests: 0,
        avgResponseTime: 0,
        errors: 0,
        totalResponseTime: 0
      };
    }
    
    buckets[bucketKey].requests++;
    buckets[bucketKey].totalResponseTime += record.elapsed_time;
    if (!record.success) {
      buckets[bucketKey].errors++;
    }
  });
  
  // Calculate averages
  Object.values(buckets).forEach(bucket => {
    bucket.avgResponseTime = bucket.totalResponseTime / bucket.requests;
    bucket.errorRate = (bucket.errors / bucket.requests) * 100;
    delete bucket.totalResponseTime;
  });
  
  return Object.values(buckets).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

function getBucketSize(timeRange) {
  const bucketSizes = {
    '15m': 30 * 1000,      // 30 seconds
    '30m': 60 * 1000,      // 1 minute
    '1h': 2 * 60 * 1000,   // 2 minutes
    '6h': 10 * 60 * 1000,  // 10 minutes
    '12h': 20 * 60 * 1000, // 20 minutes
    '24h': 60 * 60 * 1000, // 1 hour
    '7d': 6 * 60 * 60 * 1000, // 6 hours
    '30d': 24 * 60 * 60 * 1000 // 1 day
  };
  return bucketSizes[timeRange] || bucketSizes['1h'];
}

function getTopEndpointsFromPostgres(filteredRecords) {
  const endpointStats = {};
  
  filteredRecords.forEach(record => {
    const label = record.label;
    if (!endpointStats[label]) {
      endpointStats[label] = {
        label,
        requests: 0,
        totalResponseTime: 0,
        errors: 0,
        maxResponseTime: 0,
        minResponseTime: Infinity
      };
    }
    
    const stats = endpointStats[label];
    stats.requests++;
    stats.totalResponseTime += record.elapsed_time;
    stats.maxResponseTime = Math.max(stats.maxResponseTime, record.elapsed_time);
    stats.minResponseTime = Math.min(stats.minResponseTime, record.elapsed_time);
    
    if (!record.success) {
      stats.errors++;
    }
  });
  
  // Calculate derived metrics and sort
  return Object.values(endpointStats)
    .map(stats => ({
      ...stats,
      avgResponseTime: stats.totalResponseTime / stats.requests,
      errorRate: (stats.errors / stats.requests) * 100,
      minResponseTime: stats.minResponseTime === Infinity ? 0 : stats.minResponseTime
    }))
    .sort((a, b) => b.requests - a.requests)
    .slice(0, 10);
}

function getErrorAnalysisFromPostgres(filteredRecords) {
  const errorsByCode = {};
  const errorsByEndpoint = {};
  let totalErrors = 0;
  
  filteredRecords.forEach(record => {
    if (!record.success) {
      totalErrors++;
      
      // Group by response code
      const code = record.response_code || 'unknown';
      errorsByCode[code] = (errorsByCode[code] || 0) + 1;
      
      // Group by endpoint
      const endpoint = record.label;
      errorsByEndpoint[endpoint] = (errorsByEndpoint[endpoint] || 0) + 1;
    }
  });
  
  return {
    totalErrors,
    errorRate: (totalErrors / filteredRecords.length) * 100,
    errorsByCode,
    errorsByEndpoint: Object.entries(errorsByEndpoint)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {})
  };
}

function groupMetrics(metrics, groupBy) {
  return metrics.reduce((groups, metric) => {
    const key = metric[groupBy] || 'unknown';
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(metric);
    return groups;
  }, {});
}

function getPercentile(sortedArray, percentile) {
  if (sortedArray.length === 0) return 0;
  const index = Math.ceil((percentile / 100) * sortedArray.length) - 1;
  return sortedArray[Math.max(0, Math.min(index, sortedArray.length - 1))];
}

function calculateThroughputFromRecords(records) {
  if (records.length === 0) return 0;
  
  const timestamps = records.map(r => r.timestamp_ms);
  const timeSpan = (Math.max(...timestamps) - Math.min(...timestamps)) / 1000;
  
  return timeSpan > 0 ? records.length / timeSpan : 0;
}

function generateTrendData(metrics, groupBy, metric, timeRange) {
  const bucketSize = getBucketSize(timeRange);
  const groups = groupMetrics(metrics, groupBy);
  const trendData = {};
  
  Object.entries(groups).forEach(([group, groupMetrics]) => {
    const buckets = {};
    
    groupMetrics.forEach(m => {
      const bucketTime = Math.floor(new Date(m.timestamp).getTime() / bucketSize) * bucketSize;
      const bucketKey = new Date(bucketTime).toISOString();
      
      if (!buckets[bucketKey]) {
        buckets[bucketKey] = {
          timestamp: bucketKey,
          values: [],
          count: 0
        };
      }
      
      buckets[bucketKey].values.push(m[metric]);
      buckets[bucketKey].count++;
    });
    
    // Calculate averages for each bucket
    trendData[group] = Object.values(buckets)
      .map(bucket => ({
        timestamp: bucket.timestamp,
        value: bucket.values.reduce((a, b) => a + b, 0) / bucket.values.length,
        count: bucket.count
      }))
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  });
  
  return trendData;
}

async function generateAnomalyTimeline(analysisId, timeRange) {
  const startTime = new Date(Date.now() - getTimeRangeMs(timeRange));
  const bucketSize = getBucketSize(timeRange);
  
  const anomalies = await AIAnomaly.findAll({
    where: {
      analysisId,
      timestamp: {
        [Op.gte]: startTime
      }
    },
    order: [['timestamp', 'ASC']]
  });
  
  const buckets = {};
  
  anomalies.forEach(anomaly => {
    const bucketTime = Math.floor(new Date(anomaly.timestamp).getTime() / bucketSize) * bucketSize;
    const bucketKey = new Date(bucketTime).toISOString();
    
    if (!buckets[bucketKey]) {
      buckets[bucketKey] = {
        timestamp: bucketKey,
        count: 0,
        severities: { low: 0, medium: 0, high: 0, critical: 0 }
      };
    }
    
    buckets[bucketKey].count++;
    buckets[bucketKey].severities[anomaly.severity] = 
      (buckets[bucketKey].severities[anomaly.severity] || 0) + 1;
  });
  
  return Object.values(buckets).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

// Additional PostgreSQL helper functions
function groupRecordsPostgres(records, groupBy) {
  const groups = {};
  
  records.forEach(record => {
    let groupKey;
    switch (groupBy) {
      case 'label':
        groupKey = record.label || 'Unknown';
        break;
      case 'responseCode':
        groupKey = record.response_code || 'Unknown';
        break;
      case 'success':
        groupKey = record.success ? 'Success' : 'Error';
        break;
      default:
        groupKey = record[groupBy] || 'Unknown';
    }
    
    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(record);
  });
  
  return groups;
}

function getMetricValue(record, metric) {
  switch (metric) {
    case 'elapsed':
    case 'elapsedTime':
      return record.elapsed_time;
    case 'responseTime':
      return record.elapsed_time;
    case 'bytes':
      return record.bytes;
    case 'sentBytes':
      return record.sent_bytes;
    case 'receivedBytes':
      return record.received_bytes;
    case 'latency':
      return record.latency;
    case 'connectTime':
      return record.connect_time;
    default:
      return record[metric];
  }
}

function generateTrendDataPostgres(records, groupBy, metric, timeRange) {
  const bucketSize = getBucketSize(timeRange);
  const buckets = {};
  
  records.forEach(record => {
    const bucketTime = Math.floor(record.timestamp_ms / bucketSize) * bucketSize;
    const bucketKey = new Date(bucketTime).toISOString();
    
    if (!buckets[bucketKey]) {
      buckets[bucketKey] = {
        timestamp: bucketKey,
        values: [],
        groups: {}
      };
    }
    
    const value = getMetricValue(record, metric);
    if (value != null) {
      buckets[bucketKey].values.push(value);
      
      const groupKey = record[groupBy] || 'Unknown';
      if (!buckets[bucketKey].groups[groupKey]) {
        buckets[bucketKey].groups[groupKey] = [];
      }
      buckets[bucketKey].groups[groupKey].push(value);
    }
  });
  
  return Object.values(buckets)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    .map(bucket => ({
      timestamp: bucket.timestamp,
      avg: bucket.values.reduce((sum, val) => sum + val, 0) / bucket.values.length,
      min: Math.min(...bucket.values),
      max: Math.max(...bucket.values),
      count: bucket.values.length,
      groups: Object.entries(bucket.groups).map(([group, values]) => ({
        group,
        avg: values.reduce((sum, val) => sum + val, 0) / values.length,
        count: values.length
      }))
    }));
}

function calculateAnomalyStats(aiResults) {
  const stats = {};
  
  aiResults.forEach(result => {
    const type = result.analysis_type || 'unknown';
    const severity = result.result_data?.severity || 'medium';
    
    const key = `${type}_${severity}`;
    if (!stats[key]) {
      stats[key] = {
        type,
        severity,
        count: 0
      };
    }
    stats[key].count++;
  });
  
  return Object.values(stats);
}

function generateAnomalyTimelinePostgres(aiResults, timeRange) {
  const bucketSize = getBucketSize(timeRange);
  const buckets = {};
  
  aiResults.forEach(result => {
    const timestamp = new Date(result.created_at).getTime();
    const bucketTime = Math.floor(timestamp / bucketSize) * bucketSize;
    const bucketKey = new Date(bucketTime).toISOString();
    
    if (!buckets[bucketKey]) {
      buckets[bucketKey] = {
        timestamp: bucketKey,
        count: 0,
        severities: { low: 0, medium: 0, high: 0, critical: 0 }
      };
    }
    
    buckets[bucketKey].count++;
    const severity = result.result_data?.severity || 'medium';
    if (buckets[bucketKey].severities[severity] !== undefined) {
      buckets[bucketKey].severities[severity]++;
    }
  });
  
  return Object.values(buckets).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

export default router;