export interface JMeterResult {
  timeStamp: number;
  elapsed: number;
  label: string;
  responseCode: string;
  responseMessage: string;
  threadName: string;
  success: boolean;
  bytes: number;
  latency: number;
  grpThreads?: number;
  allThreads?: number;
  connect?: number;
  sentBytes?: number;
  receivedBytes?: number;
  url?: string;
}

export interface AggregateStats {
  label: string;
  samples: number;
  average: number;
  median: number;
  min: number;
  max: number;
  errorRate: number;
  throughput: number;
  percentile90: number;
  percentile95: number;
  percentile99: number;
  errorDistribution: Record<string, number>;
  bandwidth: number;
  stdDev: number;
}

export interface TimeSeriesData {
  timestamp: number;
  value: number;
  label?: string;
}

export interface DetailedTimeSeriesData {
  timestamp: number;
  activeThreads: number;
  responseTime: number;
  sampleCount: number;
  errorCount: number;
}

export interface ResponseTimeData {
  timestamp: number;
  responseTime: number;
  label: string;
  success: boolean;
}

export interface AggregatedResponseTimeData {
  timestamp: number;
  responseTime: number;
  success: number;
  failure: number;
}

export interface ThroughputData {
  timestamp: number;
  throughput: number;
  activeThreads: number;
}

export interface ErrorAnalysis {
  errorCode: string;
  errorMessage: string;
  count: number;
  percentage: number;
  samples: JMeterResult[];
}

export interface JMeterAnalysis {
  results: JMeterResult[];
  stats: AggregateStats[];
  timeSeriesData: DetailedTimeSeriesData[];
  responseTimeData: AggregatedResponseTimeData[];
  throughputData: ThroughputData[];
  errorAnalysis: ErrorAnalysis[];
  testDuration: number;
  totalSamples: number;
  totalErrors: number;
  averageResponseTime: number;
  maxConcurrentUsers: number;
  testStartTime: number;
  testEndTime: number;
}

export interface CSVParseResult {
  type: 'raw' | 'aggregate';
  rawResults?: JMeterResult[];
  aggregateStats?: AggregateStats[];
}