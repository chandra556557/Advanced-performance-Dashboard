import { LogAnalysisResponse } from './logAnalysisApi';

export interface LogEntry {
  timestamp: string;
  ip: string;
  method: string;
  path: string;
  statusCode: number;
  responseSize: number;
  userAgent: string;
  referer: string;
  processingTime?: number;
}

export interface LogStatistics {
  totalRequests: number;
  uniqueIPs: number;
  errorRate: number;
  averageResponseSize: number;
  topEndpoints: Array<{ path: string; count: number }>;
  statusCodeDistribution: Record<string, number>;
  methodDistribution: Record<string, number>;
  userAgentDistribution: Record<string, number>;
  hourlyDistribution: Record<string, number>;
  errorDetails: Array<{ statusCode: number; path: string; count: number }>;
}

export interface AIInsight {
  healthScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  anomalies: Array<{
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    timestamp: string;
    impact: string;
  }>;
  securityThreats: Array<{
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    recommendation: string;
  }>;
  performanceIssues: Array<{
    type: string;
    description: string;
    impact: string;
    recommendation: string;
  }>;
  recommendations: Array<{
    category: string;
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    effort: 'low' | 'medium' | 'high';
  }>;
  predictions: Array<{
    metric: string;
    prediction: string;
    confidence: number;
    timeframe: string;
  }>;
}

export class EnhancedLogAnalysisService {
  /**
   * Parse log file content and return structured data
   */
  static parseLogFile(content: string, logType: string = 'apache'): LogEntry[] {
    const lines = content.split('\n').filter(line => line.trim());

    const tryParse = (type: string): LogEntry[] => {
      const out: LogEntry[] = [];
      for (const line of lines) {
        try {
          const entry = this.parseLogLine(line, type);
          if (entry) out.push(entry);
        } catch (err) {
          // ignore per-line failures
        }
      }
      return out;
    };

    let entries: LogEntry[] = [];

    if (logType.toLowerCase() === 'auto') {
      const candidates = ['apache', 'nginx', 'iis', 'json', 'python', 'java'];
      let best: { type: string; entries: LogEntry[] } = { type: 'apache', entries: [] };
      for (const t of candidates) {
        const res = tryParse(t);
        if (res.length > best.entries.length) best = { type: t, entries: res };
      }
      entries = best.entries;
      console.log(`Auto-detect selected ${best.type} with ${entries.length} entries`);
    } else {
      entries = tryParse(logType);
    }

    console.log(`Successfully parsed ${entries.length} entries out of ${lines.length} lines`);
    if (entries.length === 0) {
      console.error('No entries were parsed successfully. Sample lines:');
      lines.slice(0, 3).forEach((line, index) => console.error(`Line ${index + 1}:`, line));
    }
    return entries;
  }

  /**
   * Parse individual log line based on format
   */
  private static parseLogLine(line: string, logType: string): LogEntry | null {
    switch (logType.toLowerCase()) {
      case 'apache':
        return this.parseApacheLog(line);
      case 'nginx':
        return this.parseNginxLog(line);
      case 'iis':
        return this.parseIISLog(line);
      case 'json':
        return this.parseJsonLog(line);
      case 'python':
        return this.parsePythonLog(line);
      case 'java':
        return this.parseJavaLog(line);
      default:
        return this.parseApacheLog(line); // Default to Apache format
    }
  }

  /**
   * Parse Apache Common Log Format
   */
  private static parseApacheLog(line: string): LogEntry | null {
    // Apache Common Log Format: IP - - [timestamp] "method path protocol" status size [referer] [user-agent]
    // More flexible regex to handle various Apache log formats
    const patterns = [
      // Full format with referer and user-agent
      /^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+) (\S+) ([^"]*)" (\d+) (\d+)(?: "([^"]*)" "([^"]*)")?/,
      // Format without referer/user-agent
      /^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+) (\S+) ([^"]*)" (\d+) (\d+)/,
      // Simplified format
      /^(\S+) .* \[([^\]]+)\] "(\S+) (\S+) .*" (\d+) (\d+)/,
    ];

    for (let i = 0; i < patterns.length; i++) {
      const match = line.match(patterns[i]);
      if (match) {
        console.log(`Pattern ${i + 1} matched for line:`, line.substring(0, 100) + '...');
        
        if (i === 0) {
          // Full format with referer and user-agent
          const [, ip, timestamp, method, path, protocol, statusCode, responseSize, referer, userAgent] = match;
          return {
            timestamp: this.parseTimestamp(timestamp),
            ip,
            method,
            path,
            statusCode: parseInt(statusCode),
            responseSize: parseInt(responseSize),
            userAgent: userAgent || '',
            referer: referer || ''
          };
        } else {
          // Simplified formats
          const [, ip, timestamp, method, path, protocol, statusCode, responseSize] = match;
          return {
            timestamp: this.parseTimestamp(timestamp),
            ip,
            method,
            path,
            statusCode: parseInt(statusCode),
            responseSize: parseInt(responseSize),
            userAgent: '',
            referer: ''
          };
        }
      }
    }

    console.warn('No pattern matched for Apache log line:', line);
    return null;
  }

  /**
   * Parse Nginx log format
   */
  private static parseNginxLog(line: string): LogEntry | null {
    // Nginx format is similar to Apache
    return this.parseApacheLog(line);
  }

  /**
   * Parse IIS log format
   */
  private static parseIISLog(line: string): LogEntry | null {
    // IIS W3C Extended Log Format (simplified)
    const regex = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) (\S+) (\S+) (\S+) (\d{3}) (\d+)/;
    const match = line.match(regex);
    if (!match) return null;

    const [, date, time, ip, method, path, statusCode, responseSize] = match;

    return {
      timestamp: `${date}T${time}Z`,
      ip,
      method,
      path,
      statusCode: parseInt(statusCode),
      responseSize: parseInt(responseSize),
      userAgent: '',
      referer: ''
    };
  }

  /**
   * Parse JSON log lines: expects each line to be a JSON object with common fields
   */
  private static parseJsonLog(line: string): LogEntry | null {
    try {
      const obj = JSON.parse(line);
      // Common mappings
      const timestamp = obj.timestamp || obj.time || obj.ts || obj['@timestamp'];
      const ip = obj.ip || obj.client_ip || obj.remote_addr || '';
      const method = obj.method || obj.http_method || obj.request?.method || '';
      const path = obj.path || obj.url || obj.request?.path || obj.request?.url || '';
      const statusCode = parseInt(obj.status || obj.status_code || obj.response?.status || obj.code || 200);
      const responseSize = parseInt(obj.size || obj.bytes_sent || obj.response?.size || 0);
      const userAgent = obj.user_agent || obj.agent || obj.headers?.['user-agent'] || '';
      const referer = obj.referer || obj.referrer || obj.headers?.referer || '';

      if (!timestamp || !path) return null;

      return {
        timestamp: typeof timestamp === 'string' ? timestamp : new Date(timestamp).toISOString(),
        ip,
        method: method || 'GET',
        path,
        statusCode: isNaN(statusCode) ? 200 : statusCode,
        responseSize: isNaN(responseSize) ? 0 : responseSize,
        userAgent,
        referer,
      };
    } catch {
      return null; // not a JSON line
    }
  }

  /**
   * Parse Python app logs (e.g., uvicorn/gunicorn style)
   * Example: 2024-09-01 12:34:56 INFO uvicorn.access: 127.0.0.1 - "GET /api/health HTTP/1.1" 200
   */
  private static parsePythonLog(line: string): LogEntry | null {
    const regex = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2}).*?(\d+\.\d+\.\d+\.\d+) - "(\S+) (\S+)[^"]*" (\d{3})(?: (\d+))?/;
    const match = line.match(regex);
    if (!match) return null;

    const [, date, time, ip, method, path, statusCode, responseSize] = match;
    return {
      timestamp: `${date}T${time}Z`,
      ip,
      method,
      path,
      statusCode: parseInt(statusCode),
      responseSize: responseSize ? parseInt(responseSize) : 0,
      userAgent: '',
      referer: '',
    };
  }

  /**
   * Parse Java app logs (e.g., Spring Boot access log format)
   * Example: 127.0.0.1 - - [01/Sep/2024:12:34:56 +0000] "GET /api/health HTTP/1.1" 200 123
   * Or: 2024-09-01 12:34:56.789  INFO 12345 --- [nio-8080-exec-1] ... "GET /api/health" 200
   */
  private static parseJavaLog(line: string): LogEntry | null {
    // Try Apache-style first (common for Tomcat/Spring access logs)
    const apacheLike = this.parseApacheLog(line);
    if (apacheLike) return apacheLike;

    // Try Spring Boot application log with quoted request and status
    let match = line.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})(?:\.\d+)? .*?\"(\S+) (\S+)[^\"]*\" (\d{3})(?: (\d+))?/);
    if (match) {
      const [, date, time, method, path, statusCode, responseSize] = match;
      return {
        timestamp: `${date}T${time}Z`,
        ip: '',
        method,
        path,
        statusCode: parseInt(statusCode),
        responseSize: responseSize ? parseInt(responseSize) : 0,
        userAgent: '',
        referer: '',
      };
    }

    // Try app log line with key-value pairs: status=500, method=POST, uri=/api/...
    match = line.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})(?:\.\d+)? .*? - .*?status=(\d{3}).*?(?:method=(\S+))?.*?(?:uri=(\S+)|path=(\S+))?.*?(?:ip=(\S+))?.*?(?:referer=(\S+))?/);
    if (match) {
      const [, date, time, statusStr, method = 'GET', uri, pathAlt, ip = '', referer = ''] = match;
      const path = uri || pathAlt || '';
      return {
        timestamp: `${date}T${time}Z`,
        ip,
        method,
        path,
        statusCode: parseInt(statusStr),
        responseSize: 0,
        userAgent: '',
        referer,
      };
    }

    return null;
  }

  /**
   * Parse timestamp string to ISO format
   */
  private static parseTimestamp(timestamp: string): string {
    // Handle various timestamp formats
    const formats = [
      /(\d{2})\/(\w{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2}) ([\+\-]\d{4})/, // Apache format
      /(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})/, // ISO format
    ];

    for (const format of formats) {
      const match = timestamp.match(format);
      if (match) {
        if (match.length === 8) {
          // Apache format
          const [, day, month, year, hour, minute, second, timezone] = match;
          const monthMap: Record<string, string> = {
            'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04',
            'May': '05', 'Jun': '06', 'Jul': '07', 'Aug': '08',
            'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
          };
          return `${year}-${monthMap[month]}-${day.padStart(2, '0')}T${hour}:${minute}:${second}${timezone}`;
        } else if (match.length === 7) {
          // ISO format
          const [, year, month, day, hour, minute, second] = match;
          return `${year}-${month}-${day}T${hour}:${minute}:${second}Z`;
        }
      }
    }

    return timestamp; // Return as-is if no format matches
  }

  /**
   * Generate comprehensive statistics from log entries
   */
  static generateStatistics(entries: LogEntry[]): LogStatistics {
    const totalRequests = entries.length;
    const uniqueIPs = new Set(entries.map(e => e.ip)).size;
    const errorCount = entries.filter(e => e.statusCode >= 400).length;
    const errorRate = totalRequests > 0 ? (errorCount / totalRequests) * 100 : 0;
    const averageResponseSize = entries.reduce((sum, e) => sum + e.responseSize, 0) / totalRequests;

    // Top endpoints
    const endpointCounts: Record<string, number> = {};
    entries.forEach(e => {
      endpointCounts[e.path] = (endpointCounts[e.path] || 0) + 1;
    });
    const topEndpoints = Object.entries(endpointCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([path, count]) => ({ path, count }));

    // Status code distribution
    const statusCodeDistribution: Record<string, number> = {};
    entries.forEach(e => {
      const status = e.statusCode.toString();
      statusCodeDistribution[status] = (statusCodeDistribution[status] || 0) + 1;
    });

    // Method distribution
    const methodDistribution: Record<string, number> = {};
    entries.forEach(e => {
      methodDistribution[e.method] = (methodDistribution[e.method] || 0) + 1;
    });

    // User agent distribution
    const userAgentDistribution: Record<string, number> = {};
    entries.forEach(e => {
      const agent = e.userAgent || 'Unknown';
      userAgentDistribution[agent] = (userAgentDistribution[agent] || 0) + 1;
    });

    // Hourly distribution
    const hourlyDistribution: Record<string, number> = {};
    entries.forEach(e => {
      const hour = new Date(e.timestamp).getHours().toString().padStart(2, '0');
      hourlyDistribution[hour] = (hourlyDistribution[hour] || 0) + 1;
    });

    // Error details
    const errorDetails: Record<string, number> = {};
    entries.filter(e => e.statusCode >= 400).forEach(e => {
      const key = `${e.statusCode}:${e.path}`;
      errorDetails[key] = (errorDetails[key] || 0) + 1;
    });

    const errorDetailsArray = Object.entries(errorDetails)
      .map(([key, count]) => {
        const [statusCode, path] = key.split(':');
        return { statusCode: parseInt(statusCode), path, count };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      totalRequests,
      uniqueIPs,
      errorRate,
      averageResponseSize,
      topEndpoints,
      statusCodeDistribution,
      methodDistribution,
      userAgentDistribution,
      hourlyDistribution,
      errorDetails: errorDetailsArray
    };
  }

  /**
   * Generate AI insights from log data
   */
  static generateAIInsights(entries: LogEntry[], statistics: LogStatistics): AIInsight {
    const healthScore = this.calculateHealthScore(statistics);
    const riskLevel = this.determineRiskLevel(statistics);
    const anomalies = this.detectAnomalies(entries, statistics);
    const securityThreats = this.detectSecurityThreats(entries);
    const performanceIssues = this.detectPerformanceIssues(entries, statistics);
    const recommendations = this.generateRecommendations(statistics, anomalies, securityThreats, performanceIssues);
    const predictions = this.generatePredictions(statistics);

    return {
      healthScore,
      riskLevel,
      anomalies,
      securityThreats,
      performanceIssues,
      recommendations,
      predictions
    };
  }

  /**
   * Calculate overall health score
   */
  private static calculateHealthScore(statistics: LogStatistics): number {
    let score = 100;

    // Deduct points for errors
    score -= statistics.errorRate * 2;

    // Deduct points for high error rates
    if (statistics.errorRate > 10) score -= 20;
    else if (statistics.errorRate > 5) score -= 10;

    // Deduct points for 5xx errors
    const serverErrors = Object.entries(statistics.statusCodeDistribution)
      .filter(([code]) => code.startsWith('5'))
      .reduce((sum, [, count]) => sum + count, 0);
    
    if (serverErrors > 0) {
      score -= (serverErrors / statistics.totalRequests) * 30;
    }

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Determine risk level based on statistics
   */
  private static determineRiskLevel(statistics: LogStatistics): 'low' | 'medium' | 'high' | 'critical' {
    if (statistics.errorRate > 20) return 'critical';
    if (statistics.errorRate > 10) return 'high';
    if (statistics.errorRate > 5) return 'medium';
    return 'low';
  }

  /**
   * Detect anomalies in log data
   */
  private static detectAnomalies(entries: LogEntry[], statistics: LogStatistics): AIInsight['anomalies'] {
    const anomalies: AIInsight['anomalies'] = [];

    // Detect unusual error spikes
    const errorEntries = entries.filter(e => e.statusCode >= 400);
    if (errorEntries.length > statistics.totalRequests * 0.1) {
      anomalies.push({
        type: 'High Error Rate',
        severity: 'high',
        description: `Error rate is ${statistics.errorRate.toFixed(1)}%, which is above normal threshold`,
        timestamp: new Date().toISOString(),
        impact: 'User experience degradation, potential system instability'
      });
    }

    // Detect unusual traffic patterns
    const hourlyCounts = Object.values(statistics.hourlyDistribution);
    const avgHourlyTraffic = hourlyCounts.reduce((a, b) => a + b, 0) / hourlyCounts.length;
    const maxHourlyTraffic = Math.max(...hourlyCounts);

    if (maxHourlyTraffic > avgHourlyTraffic * 3) {
      anomalies.push({
        type: 'Traffic Spike',
        severity: 'medium',
        description: `Traffic spike detected: ${maxHourlyTraffic} requests vs average ${avgHourlyTraffic.toFixed(0)}`,
        timestamp: new Date().toISOString(),
        impact: 'Potential performance issues, resource exhaustion'
      });
    }

    // Detect unusual response sizes
    const largeResponses = entries.filter(e => e.responseSize > 1000000); // > 1MB
    if (largeResponses.length > 0) {
      anomalies.push({
        type: 'Large Response Sizes',
        severity: 'medium',
        description: `${largeResponses.length} responses larger than 1MB detected`,
        timestamp: new Date().toISOString(),
        impact: 'Bandwidth consumption, slow response times'
      });
    }

    return anomalies;
  }

  /**
   * Detect security threats
   */
  private static detectSecurityThreats(entries: LogEntry[]): AIInsight['securityThreats'] {
    const threats: AIInsight['securityThreats'] = [];

    // Detect potential brute force attacks
    const failedLogins = entries.filter(e => 
      e.path.includes('/login') && e.statusCode === 401
    );
    
    if (failedLogins.length > 10) {
      threats.push({
        type: 'Potential Brute Force Attack',
        severity: 'high',
        description: `${failedLogins.length} failed login attempts detected`,
        recommendation: 'Implement rate limiting and account lockout policies'
      });
    }

    // Detect suspicious user agents
    const suspiciousAgents = entries.filter(e => 
      e.userAgent.includes('bot') || 
      e.userAgent.includes('crawler') ||
      e.userAgent.includes('scanner')
    );

    if (suspiciousAgents.length > 0) {
      threats.push({
        type: 'Suspicious User Agents',
        severity: 'medium',
        description: `${suspiciousAgents.length} requests from suspicious user agents`,
        recommendation: 'Review and block suspicious user agents if necessary'
      });
    }

    // Detect access to sensitive endpoints
    const sensitiveEndpoints = entries.filter(e => 
      e.path.includes('/admin') || 
      e.path.includes('/config') ||
      e.path.includes('/backup')
    );

    if (sensitiveEndpoints.length > 0) {
      threats.push({
        type: 'Sensitive Endpoint Access',
        severity: 'high',
        description: `${sensitiveEndpoints.length} requests to sensitive endpoints`,
        recommendation: 'Review access logs and implement proper authentication'
      });
    }

    return threats;
  }

  /**
   * Detect performance issues
   */
  private static detectPerformanceIssues(entries: LogEntry[], statistics: LogStatistics): AIInsight['performanceIssues'] {
    const issues: AIInsight['performanceIssues'] = [];

    // High error rates
    if (statistics.errorRate > 5) {
      issues.push({
        type: 'High Error Rate',
        description: `Error rate of ${statistics.errorRate.toFixed(1)}% indicates system instability`,
        impact: 'Poor user experience, potential data loss',
        recommendation: 'Investigate root cause and implement error handling improvements'
      });
    }

    // Large response sizes
    if (statistics.averageResponseSize > 100000) { // > 100KB
      issues.push({
        type: 'Large Response Sizes',
        description: `Average response size of ${(statistics.averageResponseSize / 1024).toFixed(1)}KB is high`,
        impact: 'Slow page loads, high bandwidth usage',
        recommendation: 'Optimize response payloads and implement compression'
      });
    }

    // Server errors
    const serverErrors = Object.entries(statistics.statusCodeDistribution)
      .filter(([code]) => code.startsWith('5'))
      .reduce((sum, [, count]) => sum + count, 0);

    if (serverErrors > 0) {
      issues.push({
        type: 'Server Errors',
        description: `${serverErrors} server errors (5xx) detected`,
        impact: 'Service unavailability, user frustration',
        recommendation: 'Investigate server-side issues and improve error handling'
      });
    }

    return issues;
  }

  /**
   * Generate actionable recommendations
   */
  private static generateRecommendations(
    statistics: LogStatistics,
    anomalies: AIInsight['anomalies'],
    threats: AIInsight['securityThreats'],
    issues: AIInsight['performanceIssues']
  ): AIInsight['recommendations'] {
    const recommendations: AIInsight['recommendations'] = [];

    // High priority recommendations based on issues
    if (statistics.errorRate > 10) {
      recommendations.push({
        category: 'Error Handling',
        title: 'Implement Comprehensive Error Monitoring',
        description: 'Set up real-time error monitoring and alerting system',
        priority: 'high',
        effort: 'medium'
      });
    }

    if (threats.some(t => t.severity === 'high')) {
      recommendations.push({
        category: 'Security',
        title: 'Enhance Security Monitoring',
        description: 'Implement security monitoring and threat detection',
        priority: 'high',
        effort: 'high'
      });
    }

    if (issues.some(i => i.type === 'Large Response Sizes')) {
      recommendations.push({
        category: 'Performance',
        title: 'Optimize Response Payloads',
        description: 'Implement response compression and payload optimization',
        priority: 'medium',
        effort: 'medium'
      });
    }

    // Medium priority recommendations
    if (statistics.uniqueIPs > 1000) {
      recommendations.push({
        category: 'Scalability',
        title: 'Implement Load Balancing',
        description: 'Consider load balancing for high traffic scenarios',
        priority: 'medium',
        effort: 'high'
      });
    }

    // Low priority recommendations
    recommendations.push({
      category: 'Monitoring',
      title: 'Set Up Comprehensive Logging',
      description: 'Implement structured logging for better analysis',
      priority: 'low',
      effort: 'low'
    });

    return recommendations;
  }

  /**
   * Generate predictions based on current data
   */
  private static generatePredictions(statistics: LogStatistics): AIInsight['predictions'] {
    const predictions: AIInsight['predictions'] = [];

    // Traffic prediction
    const totalRequests = statistics.totalRequests;
    const avgHourlyTraffic = Object.values(statistics.hourlyDistribution)
      .reduce((a, b) => a + b, 0) / 24;

    predictions.push({
      metric: 'Traffic Volume',
      prediction: `Expected ${Math.round(avgHourlyTraffic * 24)} requests per day`,
      confidence: 0.85,
      timeframe: 'Next 24 hours'
    });

    // Error rate prediction
    if (statistics.errorRate > 5) {
      predictions.push({
        metric: 'Error Rate',
        prediction: `Error rate may increase to ${(statistics.errorRate * 1.2).toFixed(1)}%`,
        confidence: 0.70,
        timeframe: 'Next 7 days'
      });
    }

    return predictions;
  }

  /**
   * Create enhanced log analysis response
   */
  static createEnhancedResponse(
    entries: LogEntry[],
    originalFilename: string,
    processingTime: number,
    inferredType?: string
  ): LogAnalysisResponse {
    const statistics = this.generateStatistics(entries);
    const aiInsights = this.generateAIInsights(entries, statistics);

    const guessType = (): string => {
      if (!entries.length) return 'unknown';
      const methods = new Set(entries.map(e => e.method.toUpperCase()));
      if ([...methods].some(m => ['TRACE','DEBUG','INFO','WARN','ERROR','FATAL'].includes(m))) return 'java';
      if ([...methods].some(m => ['DEBUG','INFO','WARNING','ERROR','CRITICAL'].includes(m))) return 'python';
      if ([...methods].some(m => ['GET','POST','PUT','DELETE','HEAD','PATCH','OPTIONS'].includes(m))) return 'apache';
      return 'custom';
    };

    const detected = inferredType || guessType();

    return {
      success: true,
      analysisId: `analysis_${Date.now()}`,
      detectedLogType: detected,
      result: {
        totalEntries: entries.length,
        timeRange: {
          start: entries[0]?.timestamp,
          end: entries[entries.length - 1]?.timestamp
        },
        logType: detected,
        entries: entries.slice(0, 100),
        summary: {
          totalEntries: entries.length,
          timeRange: {
            start: entries[0]?.timestamp,
            end: entries[entries.length - 1]?.timestamp
          },
          topItems: {
            endpoints: statistics.topEndpoints,
            statusCodes: statistics.statusCodeDistribution,
            methods: statistics.methodDistribution
          },
          statistics
        },
        aiInsights
      },
      metadata: {
        originalFilename,
        fileSize: entries.length * 200,
        processingTime,
        analyticsEnabled: {
          advanced: true,
          machineLearning: true,
          ai: true
        }
      }
    };
  }

  /**
   * Test function to verify log parsing
   */
  static testParsing() {
    const testLines = [
      '192.168.1.100 - - [28/Aug/2024:10:15:30 +0000] "GET /api/users HTTP/1.1" 200 1234 "https://example.com" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"',
      '192.168.1.101 - - [28/Aug/2024:10:15:31 +0000] "POST /api/login HTTP/1.1" 401 567 "https://example.com/login" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"',
      '192.168.1.102 - - [28/Aug/2024:10:15:32 +0000] "GET /api/products HTTP/1.1" 200 2345 "https://example.com/products" "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"'
    ];

    console.log('Testing log parsing with sample lines...');
    
    for (let i = 0; i < testLines.length; i++) {
      const entry = this.parseApacheLog(testLines[i]);
      console.log(`Line ${i + 1}:`, entry ? 'SUCCESS' : 'FAILED', entry);
    }

    const allEntries = this.parseLogFile(testLines.join('\n'), 'apache');
    console.log('Total parsed entries:', allEntries.length);
    
    return allEntries.length > 0;
  }
}
