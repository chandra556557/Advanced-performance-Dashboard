export interface JMeterResult {
  timeStamp: number;
  elapsed: number;          // Keep for JMeter compatibility
  responseTime: number;     // Standardized field name
  label: string;
  responseCode: string;
  responseMessage: string;
  threadName: string;
  success: boolean;
  bytes: number;
  latency: number;
  grpThreads?: number;
  allThreads?: number;
}

export interface AggregateStats {
  label: string;
  samples: number;
  average: number;
  min: number;
  max: number;
  errorRate: number;
  throughput: number;
  percentile90: number;
  percentile95: number;
  percentile99: number;
  errorDistribution: Record<string, number>;
  bandwidth: number;
}

export interface PerformanceMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  errorRate: number;
  avgResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  p50ResponseTime?: number;
  p90ResponseTime?: number;
  p95ResponseTime?: number;
  p99ResponseTime?: number;
  throughput: number;
  testDuration: number;
}

export interface TimeSeriesData {
  timestamp: number;
  value: number;
}

export interface LogEntry {
  timestamp: string;
  level: string;
  message: string;
  details?: string;
  source?: string;
}

export interface LogAnalysis {
  entries: LogEntry[];
  errorCount: number;
  warningCount: number;
  sourceDistribution: Record<string, number>;
  timeDistribution: Record<string, number>;
}

// Enhanced log analysis with Drain3 and DeepLog
export interface EnhancedLogAnalysis extends LogAnalysis {
  // Drain3 results
  logTemplates: LogCluster[];
  templateStats: {
    totalTemplates: number;
    avgClusterSize: number;
    topTemplates: { template: string; count: number; clusterId: number }[];
  };
  
  // DeepLog results
  logAnomalies: AnomalyResult[];
  anomalyStats: {
    totalAnomalies: number;
    avgAnomalyScore: number;
    anomalyRate: number;
    severityDistribution: { low: number; medium: number; high: number };
  };
  
  // Correlation results
  correlatedAnomalies: CorrelatedAnomaly[];
  correlationStats: {
    totalCorrelations: number;
    impactDistribution: { low: number; medium: number; high: number; critical: number };
    avgCorrelationScore: number;
    topRootCauses: { cause: string; count: number }[];
  };
  
  // Performance anomalies
  performanceAnomalies: PerformanceAnomaly[];
  
  // Real-time alerts
  alerts: LogAlert[];
}

// Log cluster from Drain3
export interface LogCluster {
  clusterId: number;
  logTemplateTokens: string[];
  logIds: number[];
  size: number;
}

// Anomaly result from DeepLog
export interface AnomalyResult {
  logIndex: number;
  clusterId: number;
  anomalyScore: number;
  isAnomaly: boolean;
  predictedNext: number[];
  actualNext: number;
  timestamp: string;
  message: string;
}

// Performance anomaly
export interface PerformanceAnomaly {
  timestamp: string;
  metric: 'responseTime' | 'errorRate' | 'throughput' | 'bandwidth';
  value: number;
  threshold: number;
  severity: 'low' | 'medium' | 'high';
  endpoint?: string;
}

// Correlated anomaly (log + performance)
export interface CorrelatedAnomaly {
  id: string;
  timestamp: string;
  logAnomaly: AnomalyResult;
  performanceAnomalies: PerformanceAnomaly[];
  correlationScore: number;
  rootCause: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  recommendations: string[];
}

// Alert system
export interface LogAlert {
  id: string;
  timestamp: string;
  type: 'template_anomaly' | 'sequence_anomaly' | 'performance_correlation' | 'critical_error';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  recommendations: string[];
  correlatedAnomaly?: CorrelatedAnomaly;
  acknowledged: boolean;
}

export interface PDFExportOptions {
  filename?: string;
  title?: string;
  orientation?: 'portrait' | 'landscape';
  format?: 'a4' | 'letter' | 'legal';
  margin?: number;
}