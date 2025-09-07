/**
 * Data transformation utilities for consistent field mapping
 * between database schema and API responses
 */

/**
 * Transform database request record to standardized API format
 * @param {Object} record - Database record from request_records table
 * @returns {Object} - Standardized API response format
 */
export function transformRequestRecord(record) {
  return {
    id: record.id,
    sessionId: record.session_id,
    timestamp: record.timestamp_ms,
    responseTime: record.elapsed_time, // Standardize to responseTime
    label: record.label,
    responseCode: record.response_code,
    responseMessage: record.response_message,
    threadName: record.thread_name,
    dataType: record.data_type,
    success: record.success,
    failureMessage: record.failure_message,
    bytesSent: record.bytes_sent || 0,
    bytesReceived: record.bytes_received || 0,
    sentBytes: record.sent_bytes || 0,
    allThreads: record.all_threads || 0,
    url: record.url,
    latency: record.latency || 0,
    idleTime: record.idle_time || 0,
    connectTime: record.connect_time || 0,
    createdAt: record.created_at
  };
}

/**
 * Transform database performance metrics to standardized API format
 * @param {Object} metrics - Database record from performance_metrics table
 * @returns {Object} - Standardized API response format
 */
export function transformPerformanceMetrics(metrics) {
  return {
    id: metrics.id,
    sessionId: metrics.session_id,
    totalRequests: metrics.total_requests,
    successfulRequests: metrics.successful_requests,
    failedRequests: metrics.failed_requests,
    errorRate: parseFloat(metrics.error_rate),
    avgResponseTime: parseFloat(metrics.avg_response_time),
    minResponseTime: parseFloat(metrics.min_response_time),
    maxResponseTime: parseFloat(metrics.max_response_time),
    p50ResponseTime: metrics.p50_response_time ? parseFloat(metrics.p50_response_time) : null,
    p90ResponseTime: metrics.p90_response_time ? parseFloat(metrics.p90_response_time) : null,
    p95ResponseTime: metrics.p95_response_time ? parseFloat(metrics.p95_response_time) : null,
    p99ResponseTime: metrics.p99_response_time ? parseFloat(metrics.p99_response_time) : null,
    throughput: parseFloat(metrics.throughput),
    totalBytesSent: parseInt(metrics.total_bytes_sent) || 0,
    totalBytesReceived: parseInt(metrics.total_bytes_received) || 0,
    testDuration: metrics.test_duration,
    createdAt: metrics.created_at
  };
}

/**
 * Transform request records for JTL format (used by AI engine)
 * @param {Array} records - Array of database records
 * @returns {Array} - JTL formatted data
 */
export function transformToJTLFormat(records) {
  return records.map(record => ({
    timeStamp: record.timestamp_ms,
    elapsed: record.elapsed_time, // Keep 'elapsed' for JTL compatibility
    label: record.label,
    success: record.success,
    bytes: record.bytes_received || 0,
    sentBytes: record.bytes_sent || 0,
    Latency: record.latency || 0,
    Connect: record.connect_time || 0,
    tn: record.thread_name,
    rc: record.response_code
  }));
}

/**
 * Transform AI analysis results to standardized API format
 * @param {Object} analysis - AI analysis results
 * @returns {Object} - Standardized API response format
 */
export function transformAIAnalysis(analysis) {
  return {
    id: analysis.id,
    sessionId: analysis.session_id,
    performanceTrend: analysis.performance_trend,
    riskLevel: analysis.risk_level,
    performanceScore: parseFloat(analysis.performance_score),
    recommendations: analysis.recommendations,
    insights: analysis.insights,
    anomalies: analysis.anomalies,
    createdAt: analysis.created_at
  };
}

/**
 * Transform analysis session to standardized API format
 * @param {Object} session - Database session record
 * @returns {Object} - Standardized API response format
 */
export function transformAnalysisSession(session) {
  return {
    id: session.id,
    filename: session.filename,
    originalName: session.original_name,
    fileSize: session.file_size,
    fileHash: session.file_hash,
    status: session.status,
    totalRequests: session.total_requests,
    avgResponseTime: session.avg_response_time ? parseFloat(session.avg_response_time) : null,
    throughput: session.throughput ? parseFloat(session.throughput) : null,
    errorRate: session.error_rate ? parseFloat(session.error_rate) : null,
    p95ResponseTime: session.p95_response_time ? parseFloat(session.p95_response_time) : null,
    p99ResponseTime: session.p99_response_time ? parseFloat(session.p99_response_time) : null,
    uploadTime: session.upload_time,
    createdAt: session.created_at,
    updatedAt: session.updated_at
  };
}

/**
 * Batch transform multiple records
 * @param {Array} records - Array of database records
 * @param {Function} transformer - Transformation function to apply
 * @returns {Array} - Array of transformed records
 */
export function batchTransform(records, transformer) {
  if (!Array.isArray(records)) {
    return [];
  }
  return records.map(transformer);
}

/**
 * Transform error analysis results
 * @param {Object} errorAnalysis - Error analysis from database
 * @returns {Object} - Standardized API response format
 */
export function transformErrorAnalysis(errorAnalysis) {
  return {
    id: errorAnalysis.id,
    sessionId: errorAnalysis.session_id,
    errorType: errorAnalysis.error_type,
    errorMessage: errorAnalysis.error_message,
    frequency: errorAnalysis.frequency,
    impactLevel: errorAnalysis.impact_level,
    firstOccurrence: errorAnalysis.first_occurrence,
    lastOccurrence: errorAnalysis.last_occurrence,
    affectedEndpoints: errorAnalysis.affected_endpoints,
    recommendations: errorAnalysis.recommendations,
    createdAt: errorAnalysis.created_at
  };
}

/**
 * Utility to ensure consistent response time field naming
 * Handles legacy data that might use different field names
 * @param {Object} data - Data object that might have response time in different formats
 * @returns {number} - Response time value
 */
export function extractResponseTime(data) {
  return data.responseTime || data.elapsed_time || data.elapsed || data.elapsedTime || 0;
}

/**
 * Utility to ensure consistent timestamp field naming
 * @param {Object} data - Data object that might have timestamp in different formats
 * @returns {number} - Timestamp value
 */
export function extractTimestamp(data) {
  return data.timestamp || data.timestamp_ms || data.timeStamp || Date.now();
}