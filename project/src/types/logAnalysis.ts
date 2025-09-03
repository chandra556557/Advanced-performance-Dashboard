export interface LogEntry {
  timestamp: number;
  ip: string;
  method: string;
  url: string;
  responseCode: number;
  responseSize: number;
  userAgent?: string;
  referer?: string;
  processingTime?: number;
  userId?: string;
  sessionId?: string;
}

export interface LogAnalysis {
  totalRequests: number;
  uniqueIPs: number;
  timeRange: {
    start: number;
    end: number;
    duration: number;
  };
  
  // Request metrics
  requestsOverTime: TimeSeriesData[];
  requestsByHour: HourlyData[];
  requestsByDay: DailyData[];
  
  // Response code analysis
  responseCodeDistribution: ResponseCodeData[];
  errorRateOverTime: TimeSeriesData[];
  
  // Endpoint analysis
  topEndpoints: EndpointData[];
  slowestEndpoints: EndpointData[];
  errorProneEndpoints: EndpointData[];
  
  // Geographic analysis
  requestsByCountry: GeoData[];
  requestsByCity: GeoData[];
  
  // User agent analysis
  topBrowsers: UserAgentData[];
  topOperatingSystems: UserAgentData[];
  botTraffic: BotData[];
  
  // Performance metrics
  averageResponseTime: number;
  medianResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  
  // Error analysis
  errorsByType: ErrorTypeData[];
  errorsByEndpoint: EndpointErrorData[];
  
  // Traffic patterns
  peakTrafficHour: number;
  averageRequestsPerSecond: number;
  maxRequestsPerSecond: number;
  
  // Raw data sample
  sampleEntries: LogEntry[];
}

export interface TimeSeriesData {
  timestamp: number;
  value: number;
  label: string;
}

export interface HourlyData {
  hour: number;
  requests: number;
  errors: number;
  averageResponseTime: number;
}

export interface DailyData {
  date: string;
  requests: number;
  errors: number;
  uniqueUsers: number;
}

export interface ResponseCodeData {
  code: number;
  count: number;
  percentage: number;
  category: '2xx' | '3xx' | '4xx' | '5xx' | 'other';
}

export interface EndpointData {
  endpoint: string;
  requests: number;
  averageResponseTime: number;
  errorRate: number;
  totalBytes: number;
  uniqueIPs: number;
}

export interface GeoData {
  location: string;
  country?: string;
  city?: string;
  requests: number;
  percentage: number;
  uniqueIPs: number;
}

export interface UserAgentData {
  name: string;
  version?: string;
  requests: number;
  percentage: number;
  uniqueIPs: number;
}

export interface BotData {
  botName: string;
  requests: number;
  percentage: number;
  ips: string[];
}

export interface ErrorTypeData {
  errorCode: number;
  errorMessage: string;
  count: number;
  percentage: number;
  endpoints: string[];
}

export interface EndpointErrorData {
  endpoint: string;
  errorCount: number;
  totalRequests: number;
  errorRate: number;
  commonErrors: number[];
}

export type LogFormat = 'apache-common' | 'apache-combined' | 'nginx' | 'iis' | 'custom';

export interface LogUploadOptions {
  format: LogFormat;
  dateFormat?: string;
  customPattern?: string;
  timezone?: string;
  encoding?: string;
}

export interface LogParsingResult {
  success: boolean;
  totalLines: number;
  parsedLines: number;
  errors: string[];
  analysis: LogAnalysis | null;
}