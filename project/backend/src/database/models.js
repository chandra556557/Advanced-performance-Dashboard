import { query, withTransaction } from './config.js';
import crypto from 'crypto';

// Analysis Session Model
export class AnalysisSessionModel {
  static async create(sessionData) {
    const {
      userId = null,
      filename,
      originalFilename,
      fileSize,
      fileContent
    } = sessionData;

    // Generate file hash for deduplication
    const fileHash = crypto.createHash('sha256').update(fileContent).digest('hex');

    const result = await query(`
      INSERT INTO analysis_sessions (
        user_id, filename, original_filename, file_size, file_hash, status
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [userId, filename, originalFilename, fileSize, fileHash, 'processing']);

    return result.rows[0];
  }

  static async updateStatus(sessionId, status, errorMessage = null) {
    const updateFields = ['status = $2'];
    const params = [sessionId, status];
    
    if (status === 'processing') {
      updateFields.push('processing_start_time = CURRENT_TIMESTAMP');
    } else if (status === 'completed' || status === 'error') {
      updateFields.push('processing_end_time = CURRENT_TIMESTAMP');
    }
    
    if (errorMessage) {
      updateFields.push(`error_message = $${params.length + 1}`);
      params.push(errorMessage);
    }

    const result = await query(`
      UPDATE analysis_sessions 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `, params);

    return result.rows[0];
  }

  static async findById(sessionId) {
    const result = await query(
      'SELECT * FROM analysis_sessions WHERE id = $1',
      [sessionId]
    );
    return result.rows[0];
  }

  static async findByHash(fileHash) {
    const result = await query(
      'SELECT * FROM analysis_sessions WHERE file_hash = $1 ORDER BY created_at DESC LIMIT 1',
      [fileHash]
    );
    return result.rows[0];
  }

  static async getRecent(limit = 10) {
    const result = await query(`
      SELECT * FROM analysis_summary 
      ORDER BY upload_time DESC 
      LIMIT $1
    `, [limit]);
    return result.rows;
  }
}

// Performance Metrics Model
export class PerformanceMetricsModel {
  static async create(sessionId, metrics) {
    const {
      totalRequests,
      successfulRequests,
      failedRequests,
      errorRate,
      avgResponseTime,
      minResponseTime,
      maxResponseTime,
      p50ResponseTime,
      p90ResponseTime,
      p95ResponseTime,
      p99ResponseTime,
      throughput,
      totalBytesSent = 0,
      totalBytesReceived = 0,
      testDuration
    } = metrics;

    const result = await query(`
      INSERT INTO performance_metrics (
        session_id, total_requests, successful_requests, failed_requests,
        error_rate, avg_response_time, min_response_time, max_response_time,
        p50_response_time, p90_response_time, p95_response_time, p99_response_time,
        throughput, total_bytes_sent, total_bytes_received, test_duration
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *
    `, [
      sessionId, totalRequests, successfulRequests, failedRequests,
      errorRate, avgResponseTime, minResponseTime, maxResponseTime,
      p50ResponseTime, p90ResponseTime, p95ResponseTime, p99ResponseTime,
      throughput, totalBytesSent, totalBytesReceived, testDuration
    ]);

    return result.rows[0];
  }

  static async findBySessionId(sessionId) {
    const result = await query(
      'SELECT * FROM performance_metrics WHERE session_id = $1',
      [sessionId]
    );
    return result.rows[0];
  }
}

// Request Records Model
export class RequestRecordsModel {
  static async createBatch(sessionId, records) {
    if (!records || records.length === 0) return [];

    return await withTransaction(async (client) => {
      const insertPromises = records.map(record => {
        const {
          timestampMs,
          elapsedTime,
          label,
          responseCode,
          responseMessage = '',
          threadName = '',
          dataType = '',
          success,
          failureMessage = null,
          bytesSent = 0,
          bytesReceived = 0,
          sentBytes = 0,
          allThreads = 0,
          url = '',
          latency = 0,
          idleTime = 0,
          connectTime = 0
        } = record;

        return client.query(`
          INSERT INTO request_records (
            session_id, timestamp_ms, elapsed_time, label, response_code,
            response_message, thread_name, data_type, success, failure_message,
            bytes_sent, bytes_received, sent_bytes, all_threads, url,
            latency, idle_time, connect_time
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
        `, [
          sessionId, timestampMs, elapsedTime, label, responseCode,
          responseMessage, threadName, dataType, success, failureMessage,
          bytesSent, bytesReceived, sentBytes, allThreads, url,
          latency, idleTime, connectTime
        ]);
      });

      await Promise.all(insertPromises);
      return records.length;
    });
  }

  static async findBySessionId(sessionId, limit = 1000) {
    const result = await query(`
      SELECT * FROM request_records 
      WHERE session_id = $1 
      ORDER BY timestamp_ms ASC 
      LIMIT $2
    `, [sessionId, limit]);
    return result.rows;
  }

  static async getErrorsBySessionId(sessionId) {
    const result = await query(`
      SELECT * FROM request_records 
      WHERE session_id = $1 AND success = false 
      ORDER BY timestamp_ms ASC
    `, [sessionId]);
    return result.rows;
  }
}

// AI Analysis Results Model
export class AIAnalysisResultsModel {
  static async create(sessionId, analysisData) {
    const {
      performanceTrend,
      riskLevel,
      performanceScore,
      bottlenecks,
      recommendations,
      anomalies,
      insights,
      modelVersion = '1.0',
      confidenceScore
    } = analysisData;

    const result = await query(`
      INSERT INTO ai_analysis_results (
        session_id, performance_trend, risk_level, performance_score,
        bottlenecks, recommendations, anomalies, insights,
        model_version, confidence_score
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `, [
      sessionId, performanceTrend, riskLevel, performanceScore,
      JSON.stringify(bottlenecks), JSON.stringify(recommendations),
      JSON.stringify(anomalies), JSON.stringify(insights),
      modelVersion, confidenceScore
    ]);

    return result.rows[0];
  }

  static async findBySessionId(sessionId) {
    const result = await query(
      'SELECT * FROM ai_analysis_results WHERE session_id = $1',
      [sessionId]
    );
    return result.rows[0];
  }
}

// Error Analysis Model
export class ErrorAnalysisModel {
  static async create(sessionId, errorData) {
    const {
      errorType,
      errorCode,
      errorMessage,
      occurrenceCount = 1,
      firstOccurrence,
      lastOccurrence,
      affectedEndpoints,
      severity,
      patternDetected = false,
      resolutionSuggestion
    } = errorData;

    const result = await query(`
      INSERT INTO error_analysis (
        session_id, error_type, error_code, error_message,
        occurrence_count, first_occurrence, last_occurrence,
        affected_endpoints, severity, pattern_detected, resolution_suggestion
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `, [
      sessionId, errorType, errorCode, errorMessage,
      occurrenceCount, firstOccurrence, lastOccurrence,
      JSON.stringify(affectedEndpoints), severity, patternDetected, resolutionSuggestion
    ]);

    return result.rows[0];
  }

  static async findBySessionId(sessionId) {
    const result = await query(
      'SELECT * FROM error_analysis WHERE session_id = $1 ORDER BY occurrence_count DESC',
      [sessionId]
    );
    return result.rows;
  }
}

// Performance Trends Model
export class PerformanceTrendsModel {
  static async createBatch(sessionId, trends) {
    if (!trends || trends.length === 0) return [];

    return await withTransaction(async (client) => {
      const insertPromises = trends.map(trend => {
        const {
          metricName,
          metricValue,
          trendDirection,
          changePercentage,
          comparisonPeriod
        } = trend;

        return client.query(`
          INSERT INTO performance_trends (
            session_id, metric_name, metric_value, trend_direction,
            change_percentage, comparison_period
          ) VALUES ($1, $2, $3, $4, $5, $6)
        `, [sessionId, metricName, metricValue, trendDirection, changePercentage, comparisonPeriod]);
      });

      await Promise.all(insertPromises);
      return trends.length;
    });
  }

  static async findBySessionId(sessionId) {
    const result = await query(
      'SELECT * FROM performance_trends WHERE session_id = $1 ORDER BY created_at DESC',
      [sessionId]
    );
    return result.rows;
  }
}

// Export all models
export default {
  AnalysisSessionModel,
  PerformanceMetricsModel,
  RequestRecordsModel,
  AIAnalysisResultsModel,
  ErrorAnalysisModel,
  PerformanceTrendsModel
};