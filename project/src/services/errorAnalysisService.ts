import { JMeterAnalysis, JMeterResult, ErrorAnalysis } from '../types';

export interface ErrorTaxonomy {
  httpStatusGroups: Record<string, ErrorGroup>;
  endpointGroups: Record<string, ErrorGroup>;
  messagePatterns: Record<string, ErrorGroup>;
  temporalPatterns: TemporalErrorPattern[];
  severityClassification: SeverityClassification;
}

export interface ErrorGroup {
  category: string;
  count: number;
  percentage: number;
  samples: JMeterResult[];
  patterns: string[];
  commonCauses: string[];
  debuggingSamples: DebuggingSample[];
}

export interface TemporalErrorPattern {
  pattern: string;
  timeWindows: Array<{
    startTime: number;
    endTime: number;
    errorCount: number;
    errorRate: number;
  }>;
  frequency: 'sporadic' | 'periodic' | 'burst' | 'continuous';
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface SeverityClassification {
  critical: ErrorGroup[];    // 5xx errors, timeouts
  high: ErrorGroup[];        // 4xx client errors, auth failures
  medium: ErrorGroup[];      // Rate limiting, temporary failures
  low: ErrorGroup[];         // Warnings, minor issues
}

export interface DebuggingSample {
  id: string;
  timestamp: number;
  request: RedactedRequest;
  response: RedactedResponse;
  context: ErrorContext;
  suggestedActions: string[];
}

export interface RedactedRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
  size: number;
}

export interface RedactedResponse {
  statusCode: string;
  statusMessage: string;
  headers: Record<string, string>;
  body?: string;
  size: number;
  responseTime: number;
}

export interface ErrorContext {
  threadName: string;
  activeThreads: number;
  systemLoad: number;
  precedingErrors: number;
  timeFromTestStart: number;
}

export interface ErrorCorrelationMatrix {
  correlations: ErrorCorrelation[];
  systemConditionCorrelations: SystemConditionCorrelation[];
  temporalCorrelations: TemporalCorrelation[];
  causalChains: CausalChain[];
}

export interface ErrorCorrelation {
  errorType1: string;
  errorType2: string;
  correlationCoefficient: number;
  cooccurrenceRate: number;
  significance: 'low' | 'medium' | 'high';
  description: string;
}

export interface SystemConditionCorrelation {
  condition: string;
  errorTypes: string[];
  correlationStrength: number;
  threshold: number;
  description: string;
}

export interface TemporalCorrelation {
  pattern: string;
  lagTime: number; // milliseconds
  strength: number;
  description: string;
}

export interface CausalChain {
  id: string;
  rootCause: string;
  intermediateSteps: string[];
  finalError: string;
  confidence: number;
  evidence: string[];
}

export interface FailureMode {
  id: string;
  name: string;
  description: string;
  indicators: string[];
  commonCauses: string[];
  affectedEndpoints: string[];
  typicalDuration: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  mitigationSteps: string[];
  preventionStrategies: string[];
}

export interface RootCauseAnalysis {
  primaryCauses: RootCause[];
  contributingFactors: ContributingFactor[];
  errorPropagation: ErrorPropagation[];
  systemImpact: SystemImpact;
  recommendations: RootCauseRecommendation[];
}

export interface RootCause {
  id: string;
  category: 'infrastructure' | 'application' | 'network' | 'database' | 'external';
  description: string;
  confidence: number;
  affectedErrors: string[];
  evidence: Evidence[];
  timeframe: { start: number; end: number };
}

export interface ContributingFactor {
  factor: string;
  impact: number; // 0-1 scale
  description: string;
  correlatedErrors: string[];
}

export interface ErrorPropagation {
  source: string;
  targets: string[];
  propagationTime: number;
  amplificationFactor: number;
}

export interface SystemImpact {
  overallHealthScore: number;
  affectedUserPercentage: number;
  businessImpact: 'low' | 'medium' | 'high' | 'critical';
  recoveryTime: number;
}

export interface Evidence {
  type: 'metric' | 'log' | 'pattern' | 'correlation';
  description: string;
  strength: number;
  timestamp: number;
}

export interface RootCauseRecommendation {
  priority: 'immediate' | 'urgent' | 'normal' | 'low';
  category: string;
  title: string;
  description: string;
  actions: string[];
  estimatedEffort: string;
  expectedImpact: string;
}

export class ErrorAnalysisService {
  private sensitivePatterns = [
    /password/gi,
    /token/gi,
    /key/gi,
    /secret/gi,
    /auth/gi,
    /session/gi,
    /\b\d{4}-\d{4}-\d{4}-\d{4}\b/g, // Credit card patterns
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, // Email patterns
    /\b\d{3}-\d{2}-\d{4}\b/g // SSN patterns
  ];

  /**
   * Perform comprehensive error analysis
   */
  analyzeErrors(analysis: JMeterAnalysis): {
    taxonomy: ErrorTaxonomy;
    correlationMatrix: ErrorCorrelationMatrix;
    failureModes: FailureMode[];
    rootCauseAnalysis: RootCauseAnalysis;
  } {
    const errorResults = analysis.results.filter(result => !result.success);
    
    if (errorResults.length === 0) {
      return this.getEmptyAnalysis();
    }

    const taxonomy = this.createErrorTaxonomy(errorResults, analysis);
    const correlationMatrix = this.analyzeErrorCorrelations(errorResults, analysis);
    const failureModes = this.identifyFailureModes(errorResults, taxonomy);
    const rootCauseAnalysis = this.performRootCauseAnalysis(errorResults, correlationMatrix, analysis);

    return {
      taxonomy,
      correlationMatrix,
      failureModes,
      rootCauseAnalysis
    };
  }

  /**
   * Create comprehensive error taxonomy
   */
  private createErrorTaxonomy(errorResults: JMeterResult[], analysis: JMeterAnalysis): ErrorTaxonomy {
    // Group by HTTP status codes
    const httpStatusGroups = this.groupByHttpStatus(errorResults);
    
    // Group by endpoints
    const endpointGroups = this.groupByEndpoint(errorResults);
    
    // Group by message patterns
    const messagePatterns = this.groupByMessagePatterns(errorResults);
    
    // Analyze temporal patterns
    const temporalPatterns = this.analyzeTemporalPatterns(errorResults, analysis);
    
    // Classify by severity
    const severityClassification = this.classifyBySeverity(httpStatusGroups, messagePatterns);

    return {
      httpStatusGroups,
      endpointGroups,
      messagePatterns,
      temporalPatterns,
      severityClassification
    };
  }

  /**
   * Group errors by HTTP status codes
   */
  private groupByHttpStatus(errorResults: JMeterResult[]): Record<string, ErrorGroup> {
    const groups: Record<string, ErrorGroup> = {};
    const total = errorResults.length;

    // Group by status code categories
    const statusCategories = {
      '4xx_client_errors': errorResults.filter(r => r.responseCode.startsWith('4')),
      '5xx_server_errors': errorResults.filter(r => r.responseCode.startsWith('5')),
      'timeout_errors': errorResults.filter(r => r.responseCode === 'Non HTTP response code: java.net.SocketTimeoutException' || r.responseMessage.toLowerCase().includes('timeout')),
      'connection_errors': errorResults.filter(r => r.responseMessage.toLowerCase().includes('connection') || r.responseCode.includes('Connection')),
      'other_errors': errorResults.filter(r => !r.responseCode.startsWith('4') && !r.responseCode.startsWith('5') && !r.responseMessage.toLowerCase().includes('timeout') && !r.responseMessage.toLowerCase().includes('connection'))
    };

    Object.entries(statusCategories).forEach(([category, errors]) => {
      if (errors.length > 0) {
        const patterns = this.extractErrorPatterns(errors);
        const commonCauses = this.identifyCommonCauses(category, errors);
        const debuggingSamples = this.createDebuggingSamples(errors.slice(0, 5));

        groups[category] = {
          category,
          count: errors.length,
          percentage: (errors.length / total) * 100,
          samples: errors,
          patterns,
          commonCauses,
          debuggingSamples
        };
      }
    });

    return groups;
  }

  /**
   * Group errors by endpoint/label
   */
  private groupByEndpoint(errorResults: JMeterResult[]): Record<string, ErrorGroup> {
    const groups: Record<string, ErrorGroup> = {};
    const total = errorResults.length;

    const endpointGroups = errorResults.reduce((acc, result) => {
      const endpoint = this.normalizeEndpoint(result.label);
      if (!acc[endpoint]) acc[endpoint] = [];
      acc[endpoint].push(result);
      return acc;
    }, {} as Record<string, JMeterResult[]>);

    Object.entries(endpointGroups).forEach(([endpoint, errors]) => {
      const patterns = this.extractErrorPatterns(errors);
      const commonCauses = this.identifyEndpointSpecificCauses(endpoint, errors);
      const debuggingSamples = this.createDebuggingSamples(errors.slice(0, 3));

      groups[endpoint] = {
        category: endpoint,
        count: errors.length,
        percentage: (errors.length / total) * 100,
        samples: errors,
        patterns,
        commonCauses,
        debuggingSamples
      };
    });

    return groups;
  }

  /**
   * Group errors by message patterns
   */
  private groupByMessagePatterns(errorResults: JMeterResult[]): Record<string, ErrorGroup> {
    const groups: Record<string, ErrorGroup> = {};
    const total = errorResults.length;

    const patternGroups = errorResults.reduce((acc, result) => {
      const pattern = this.extractMessagePattern(result.responseMessage);
      if (!acc[pattern]) acc[pattern] = [];
      acc[pattern].push(result);
      return acc;
    }, {} as Record<string, JMeterResult[]>);

    Object.entries(patternGroups).forEach(([pattern, errors]) => {
      if (errors.length >= 2) { // Only include patterns with multiple occurrences
        const commonCauses = this.identifyPatternSpecificCauses(pattern, errors);
        const debuggingSamples = this.createDebuggingSamples(errors.slice(0, 3));

        groups[pattern] = {
          category: pattern,
          count: errors.length,
          percentage: (errors.length / total) * 100,
          samples: errors,
          patterns: [pattern],
          commonCauses,
          debuggingSamples
        };
      }
    });

    return groups;
  }

  /**
   * Analyze temporal error patterns
   */
  private analyzeTemporalPatterns(errorResults: JMeterResult[], analysis: JMeterAnalysis): TemporalErrorPattern[] {
    const patterns: TemporalErrorPattern[] = [];
    const windowSize = 60000; // 1-minute windows
    
    const timeWindows = this.createErrorTimeWindows(errorResults, analysis, windowSize);
    
    // Detect burst patterns
    const burstPattern = this.detectBurstPattern(timeWindows);
    if (burstPattern) patterns.push(burstPattern);
    
    // Detect periodic patterns
    const periodicPattern = this.detectPeriodicPattern(timeWindows);
    if (periodicPattern) patterns.push(periodicPattern);
    
    // Detect escalating patterns
    const escalatingPattern = this.detectEscalatingPattern(timeWindows);
    if (escalatingPattern) patterns.push(escalatingPattern);

    return patterns;
  }

  /**
   * Create debugging samples with redacted sensitive data
   */
  private createDebuggingSamples(errorResults: JMeterResult[]): DebuggingSample[] {
    return errorResults.map((result, index) => ({
      id: `debug-${Date.now()}-${index}`,
      timestamp: result.timeStamp,
      request: this.createRedactedRequest(result),
      response: this.createRedactedResponse(result),
      context: this.createErrorContext(result),
      suggestedActions: this.generateSuggestedActions(result)
    }));
  }

  /**
   * Create redacted request data
   */
  private createRedactedRequest(result: JMeterResult): RedactedRequest {
    const url = this.redactSensitiveData(result.url || result.label);
    
    return {
      method: this.extractHttpMethod(result.label),
      url,
      headers: this.createSampleHeaders(),
      body: this.redactSensitiveData(this.generateSampleRequestBody(result)),
      size: result.sentBytes || 0
    };
  }

  /**
   * Create redacted response data
   */
  private createRedactedResponse(result: JMeterResult): RedactedResponse {
    return {
      statusCode: result.responseCode,
      statusMessage: result.responseMessage,
      headers: this.createSampleResponseHeaders(result),
      body: this.redactSensitiveData(this.generateSampleResponseBody(result)),
      size: result.bytes,
      responseTime: result.elapsed
    };
  }

  /**
   * Redact sensitive information from text
   */
  private redactSensitiveData(text: string): string {
    if (!text) return text;

    let redacted = text;
    
    this.sensitivePatterns.forEach(pattern => {
      redacted = redacted.replace(pattern, '[REDACTED]');
    });

    // Redact potential API keys, tokens, and IDs
    redacted = redacted.replace(/[a-zA-Z0-9]{32,}/g, '[REDACTED_TOKEN]');
    redacted = redacted.replace(/Bearer\s+[^\s]+/gi, 'Bearer [REDACTED]');
    redacted = redacted.replace(/\b\d{10,}\b/g, '[REDACTED_ID]');

    return redacted;
  }

  /**
   * Analyze error correlations
   */
  private analyzeErrorCorrelations(errorResults: JMeterResult[], analysis: JMeterAnalysis): ErrorCorrelationMatrix {
    const correlations = this.calculateErrorCorrelations(errorResults);
    const systemConditionCorrelations = this.analyzeSystemConditionCorrelations(errorResults, analysis);
    const temporalCorrelations = this.analyzeTemporalCorrelations(errorResults);
    const causalChains = this.identifyCausalChains(errorResults, correlations);

    return {
      correlations,
      systemConditionCorrelations,
      temporalCorrelations,
      causalChains
    };
  }

  /**
   * Calculate correlations between different error types
   */
  private calculateErrorCorrelations(errorResults: JMeterResult[]): ErrorCorrelation[] {
    const errorTypes = [...new Set(errorResults.map(r => r.responseCode))];
    const correlations: ErrorCorrelation[] = [];

    for (let i = 0; i < errorTypes.length; i++) {
      for (let j = i + 1; j < errorTypes.length; j++) {
        const type1 = errorTypes[i];
        const type2 = errorTypes[j];
        
        const type1Errors = errorResults.filter(r => r.responseCode === type1);
        const type2Errors = errorResults.filter(r => r.responseCode === type2);
        
        const correlation = this.calculateCooccurrence(type1Errors, type2Errors);
        
        if (correlation.correlationCoefficient > 0.3) {
          correlations.push({
            errorType1: type1,
            errorType2: type2,
            correlationCoefficient: correlation.correlationCoefficient,
            cooccurrenceRate: correlation.cooccurrenceRate,
            significance: correlation.correlationCoefficient > 0.7 ? 'high' : 
                         correlation.correlationCoefficient > 0.5 ? 'medium' : 'low',
            description: `${type1} and ${type2} errors co-occur ${(correlation.cooccurrenceRate * 100).toFixed(1)}% of the time`
          });
        }
      }
    }

    return correlations.sort((a, b) => b.correlationCoefficient - a.correlationCoefficient);
  }

  /**
   * Analyze correlations with system conditions
   */
  private analyzeSystemConditionCorrelations(errorResults: JMeterResult[], analysis: JMeterAnalysis): SystemConditionCorrelation[] {
    const correlations: SystemConditionCorrelation[] = [];

    // Correlation with thread count
    const threadCorrelation = this.analyzeThreadCountCorrelation(errorResults, analysis);
    if (threadCorrelation) correlations.push(threadCorrelation);

    // Correlation with response time
    const responseTimeCorrelation = this.analyzeResponseTimeCorrelation(errorResults, analysis);
    if (responseTimeCorrelation) correlations.push(responseTimeCorrelation);

    // Correlation with system load
    const loadCorrelation = this.analyzeLoadCorrelation(errorResults, analysis);
    if (loadCorrelation) correlations.push(loadCorrelation);

    return correlations;
  }

  /**
   * Identify common failure modes
   */
  identifyFailureModes(errorResults: JMeterResult[], taxonomy: ErrorTaxonomy): FailureMode[] {
    const failureModes: FailureMode[] = [];

    // Cascade failure mode
    if (this.detectCascadeFailure(errorResults)) {
      failureModes.push({
        id: 'cascade-failure',
        name: 'Cascade Failure',
        description: 'Initial failures trigger additional failures in dependent systems',
        indicators: ['Increasing error rate over time', 'Multiple error types appearing simultaneously'],
        commonCauses: ['Resource exhaustion', 'Dependency failures', 'Circuit breaker activation'],
        affectedEndpoints: [...new Set(errorResults.map(r => r.label))],
        typicalDuration: '5-30 minutes',
        severity: 'critical',
        mitigationSteps: [
          'Implement circuit breakers',
          'Add proper timeout handling',
          'Implement graceful degradation',
          'Monitor dependency health'
        ],
        preventionStrategies: [
          'Load testing with realistic scenarios',
          'Dependency health monitoring',
          'Resource capacity planning',
          'Chaos engineering practices'
        ]
      });
    }

    // Resource exhaustion mode
    if (this.detectResourceExhaustion(errorResults, taxonomy)) {
      failureModes.push({
        id: 'resource-exhaustion',
        name: 'Resource Exhaustion',
        description: 'System runs out of critical resources under load',
        indicators: ['Timeout errors', '503 Service Unavailable', 'Memory/CPU related errors'],
        commonCauses: ['Insufficient capacity', 'Memory leaks', 'Database connection pool exhaustion'],
        affectedEndpoints: this.getResourceIntensiveEndpoints(errorResults),
        typicalDuration: 'Until load decreases or resources are freed',
        severity: 'high',
        mitigationSteps: [
          'Scale resources vertically or horizontally',
          'Implement resource monitoring and alerting',
          'Optimize resource-intensive operations',
          'Implement proper connection pooling'
        ],
        preventionStrategies: [
          'Capacity planning and monitoring',
          'Regular performance testing',
          'Resource optimization',
          'Auto-scaling configuration'
        ]
      });
    }

    // Authentication/Authorization failures
    if (this.detectAuthFailures(errorResults)) {
      failureModes.push({
        id: 'auth-failure',
        name: 'Authentication/Authorization Failure',
        description: 'Systematic authentication or authorization issues',
        indicators: ['401 Unauthorized', '403 Forbidden', 'Token-related errors'],
        commonCauses: ['Token expiration', 'Invalid credentials', 'Permission configuration issues'],
        affectedEndpoints: this.getAuthProtectedEndpoints(errorResults),
        typicalDuration: 'Until credentials are refreshed or permissions fixed',
        severity: 'medium',
        mitigationSteps: [
          'Verify authentication configuration',
          'Check token expiration and refresh logic',
          'Validate user permissions',
          'Review security policies'
        ],
        preventionStrategies: [
          'Implement proper token refresh mechanisms',
          'Monitor authentication metrics',
          'Regular security audits',
          'Automated credential management'
        ]
      });
    }

    return failureModes;
  }

  /**
   * Perform root cause analysis
   */
  private performRootCauseAnalysis(
    errorResults: JMeterResult[], 
    correlationMatrix: ErrorCorrelationMatrix, 
    analysis: JMeterAnalysis
  ): RootCauseAnalysis {
    const primaryCauses = this.identifyPrimaryCauses(errorResults, correlationMatrix, analysis);
    const contributingFactors = this.identifyContributingFactors(errorResults, analysis);
    const errorPropagation = this.analyzeErrorPropagation(errorResults, correlationMatrix);
    const systemImpact = this.assessSystemImpact(errorResults, analysis);
    const recommendations = this.generateRootCauseRecommendations(primaryCauses, contributingFactors);

    return {
      primaryCauses,
      contributingFactors,
      errorPropagation,
      systemImpact,
      recommendations
    };
  }

  /**
   * Identify primary root causes
   */
  private identifyPrimaryCauses(
    errorResults: JMeterResult[], 
    correlationMatrix: ErrorCorrelationMatrix, 
    analysis: JMeterAnalysis
  ): RootCause[] {
    const causes: RootCause[] = [];

    // Infrastructure-related causes
    if (this.hasInfrastructureIssues(errorResults)) {
      causes.push({
        id: 'infrastructure-capacity',
        category: 'infrastructure',
        description: 'Infrastructure capacity limitations causing performance degradation',
        confidence: this.calculateInfrastructureConfidence(errorResults, analysis),
        affectedErrors: this.getInfrastructureRelatedErrors(errorResults),
        evidence: this.gatherInfrastructureEvidence(errorResults, analysis),
        timeframe: this.getErrorTimeframe(errorResults)
      });
    }

    // Application-related causes
    if (this.hasApplicationIssues(errorResults)) {
      causes.push({
        id: 'application-logic',
        category: 'application',
        description: 'Application logic or configuration issues',
        confidence: this.calculateApplicationConfidence(errorResults),
        affectedErrors: this.getApplicationRelatedErrors(errorResults),
        evidence: this.gatherApplicationEvidence(errorResults),
        timeframe: this.getErrorTimeframe(errorResults)
      });
    }

    // Database-related causes
    if (this.hasDatabaseIssues(errorResults)) {
      causes.push({
        id: 'database-performance',
        category: 'database',
        description: 'Database performance or connectivity issues',
        confidence: this.calculateDatabaseConfidence(errorResults),
        affectedErrors: this.getDatabaseRelatedErrors(errorResults),
        evidence: this.gatherDatabaseEvidence(errorResults),
        timeframe: this.getErrorTimeframe(errorResults)
      });
    }

    return causes.sort((a, b) => b.confidence - a.confidence);
  }

  // Helper methods for pattern detection and analysis
  private extractErrorPatterns(errors: JMeterResult[]): string[] {
    const patterns = new Set<string>();
    
    errors.forEach(error => {
      // Extract common patterns from response messages
      const message = error.responseMessage.toLowerCase();
      
      if (message.includes('timeout')) patterns.add('timeout_pattern');
      if (message.includes('connection')) patterns.add('connection_pattern');
      if (message.includes('refused')) patterns.add('connection_refused_pattern');
      if (message.includes('not found')) patterns.add('not_found_pattern');
      if (message.includes('unauthorized')) patterns.add('auth_pattern');
      if (message.includes('forbidden')) patterns.add('permission_pattern');
      if (message.includes('server error')) patterns.add('server_error_pattern');
      if (message.includes('bad request')) patterns.add('bad_request_pattern');
    });

    return Array.from(patterns);
  }

  private identifyCommonCauses(category: string, errors: JMeterResult[]): string[] {
    const causes: string[] = [];

    switch (category) {
      case '4xx_client_errors':
        causes.push('Invalid request parameters', 'Authentication issues', 'Missing required headers');
        break;
      case '5xx_server_errors':
        causes.push('Server overload', 'Application bugs', 'Database connectivity issues');
        break;
      case 'timeout_errors':
        causes.push('Network latency', 'Server processing delays', 'Resource contention');
        break;
      case 'connection_errors':
        causes.push('Network connectivity', 'Firewall issues', 'Service unavailability');
        break;
    }

    return causes;
  }

  private normalizeEndpoint(label: string): string {
    // Remove HTTP method prefix and normalize endpoint
    return label.replace(/^(GET|POST|PUT|DELETE|PATCH)\s+/i, '')
                .replace(/\?.*$/, '') // Remove query parameters
                .replace(/\/\d+/g, '/{id}'); // Replace IDs with placeholder
  }

  private extractMessagePattern(message: string): string {
    const normalized = message.toLowerCase();
    
    if (normalized.includes('timeout')) return 'timeout_error';
    if (normalized.includes('connection refused')) return 'connection_refused';
    if (normalized.includes('not found')) return 'not_found';
    if (normalized.includes('unauthorized')) return 'unauthorized';
    if (normalized.includes('forbidden')) return 'forbidden';
    if (normalized.includes('server error')) return 'server_error';
    if (normalized.includes('bad request')) return 'bad_request';
    
    return 'other_error';
  }

  private extractHttpMethod(label: string): string {
    const match = label.match(/^(GET|POST|PUT|DELETE|PATCH)/i);
    return match ? match[1].toUpperCase() : 'GET';
  }

  private createSampleHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'User-Agent': 'JMeter-Test-Agent',
      'Accept': 'application/json',
      'Authorization': '[REDACTED]'
    };
  }

  private createSampleResponseHeaders(result: JMeterResult): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'Content-Length': result.bytes.toString(),
      'Server': 'Application-Server',
      'Date': new Date(result.timeStamp).toISOString()
    };
  }

  private generateSampleRequestBody(result: JMeterResult): string {
    if (result.label.toLowerCase().includes('post') || result.label.toLowerCase().includes('put')) {
      return '{"data": "[REDACTED]", "id": "[REDACTED_ID]"}';
    }
    return '';
  }

  private generateSampleResponseBody(result: JMeterResult): string {
    if (result.responseCode.startsWith('4') || result.responseCode.startsWith('5')) {
      return `{"error": "${this.redactSensitiveData(result.responseMessage)}", "code": "${result.responseCode}"}`;
    }
    return '{"status": "success", "data": "[REDACTED]"}';
  }

  private createErrorContext(result: JMeterResult): ErrorContext {
    return {
      threadName: result.threadName,
      activeThreads: result.allThreads || 1,
      systemLoad: this.estimateSystemLoad(result),
      precedingErrors: 0, // Would need to calculate from preceding results
      timeFromTestStart: result.timeStamp
    };
  }

  private generateSuggestedActions(result: JMeterResult): string[] {
    const actions: string[] = [];
    const code = result.responseCode;
    const message = result.responseMessage.toLowerCase();

    if (code.startsWith('4')) {
      actions.push('Verify request parameters and headers');
      actions.push('Check authentication credentials');
      actions.push('Validate API endpoint and method');
    }

    if (code.startsWith('5')) {
      actions.push('Check server logs for detailed error information');
      actions.push('Monitor server resource utilization');
      actions.push('Verify database connectivity and performance');
    }

    if (message.includes('timeout')) {
      actions.push('Increase timeout values if appropriate');
      actions.push('Investigate network latency');
      actions.push('Optimize server-side processing time');
    }

    if (message.includes('connection')) {
      actions.push('Check network connectivity');
      actions.push('Verify firewall and security group settings');
      actions.push('Monitor service availability');
    }

    return actions;
  }

  // Additional helper methods
  private createErrorTimeWindows(errorResults: JMeterResult[], analysis: JMeterAnalysis, windowSize: number) {
    const windows = [];
    const startTime = analysis.testStartTime;
    const endTime = analysis.testEndTime;

    for (let time = startTime; time < endTime; time += windowSize) {
      const windowEnd = Math.min(time + windowSize, endTime);
      const windowErrors = errorResults.filter(e => e.timeStamp >= time && e.timeStamp < windowEnd);
      const totalRequests = analysis.results.filter(r => r.timeStamp >= time && r.timeStamp < windowEnd).length;

      windows.push({
        startTime: time,
        endTime: windowEnd,
        errorCount: windowErrors.length,
        errorRate: totalRequests > 0 ? (windowErrors.length / totalRequests) * 100 : 0,
        errors: windowErrors
      });
    }

    return windows;
  }

  private detectBurstPattern(timeWindows: any[]): TemporalErrorPattern | null {
    const highErrorWindows = timeWindows.filter(w => w.errorRate > 10);
    
    if (highErrorWindows.length >= 2) {
      return {
        pattern: 'error_burst',
        timeWindows: highErrorWindows.map(w => ({
          startTime: w.startTime,
          endTime: w.endTime,
          errorCount: w.errorCount,
          errorRate: w.errorRate
        })),
        frequency: 'burst',
        severity: highErrorWindows.some(w => w.errorRate > 50) ? 'critical' : 'high'
      };
    }

    return null;
  }

  private detectPeriodicPattern(timeWindows: any[]): TemporalErrorPattern | null {
    // Simplified periodic pattern detection
    const errorRates = timeWindows.map(w => w.errorRate);
    const avgErrorRate = errorRates.reduce((sum, rate) => sum + rate, 0) / errorRates.length;
    
    const periodicWindows = timeWindows.filter(w => w.errorRate > avgErrorRate * 2);
    
    if (periodicWindows.length >= 3) {
      return {
        pattern: 'periodic_errors',
        timeWindows: periodicWindows.map(w => ({
          startTime: w.startTime,
          endTime: w.endTime,
          errorCount: w.errorCount,
          errorRate: w.errorRate
        })),
        frequency: 'periodic',
        severity: 'medium'
      };
    }

    return null;
  }

  private detectEscalatingPattern(timeWindows: any[]): TemporalErrorPattern | null {
    if (timeWindows.length < 3) return null;

    const errorRates = timeWindows.map(w => w.errorRate);
    let increasingTrend = 0;

    for (let i = 1; i < errorRates.length; i++) {
      if (errorRates[i] > errorRates[i - 1]) {
        increasingTrend++;
      }
    }

    if (increasingTrend / (errorRates.length - 1) > 0.7) {
      return {
        pattern: 'escalating_errors',
        timeWindows: timeWindows.map(w => ({
          startTime: w.startTime,
          endTime: w.endTime,
          errorCount: w.errorCount,
          errorRate: w.errorRate
        })),
        frequency: 'continuous',
        severity: 'high'
      };
    }

    return null;
  }

  private calculateCooccurrence(errors1: JMeterResult[], errors2: JMeterResult[]) {
    const timeWindow = 5000; // 5 seconds
    let cooccurrences = 0;

    errors1.forEach(e1 => {
      const hasCooccurrence = errors2.some(e2 => 
        Math.abs(e1.timeStamp - e2.timeStamp) <= timeWindow
      );
      if (hasCooccurrence) cooccurrences++;
    });

    const cooccurrenceRate = errors1.length > 0 ? cooccurrences / errors1.length : 0;
    const correlationCoefficient = Math.min(1, cooccurrenceRate * 2); // Simplified correlation

    return { correlationCoefficient, cooccurrenceRate };
  }

  private analyzeThreadCountCorrelation(errorResults: JMeterResult[], analysis: JMeterAnalysis): SystemConditionCorrelation | null {
    const highThreadErrors = errorResults.filter(e => (e.allThreads || 0) > analysis.maxConcurrentUsers * 0.8);
    
    if (highThreadErrors.length > errorResults.length * 0.3) {
      return {
        condition: 'High Thread Count',
        errorTypes: [...new Set(highThreadErrors.map(e => e.responseCode))],
        correlationStrength: highThreadErrors.length / errorResults.length,
        threshold: analysis.maxConcurrentUsers * 0.8,
        description: `${((highThreadErrors.length / errorResults.length) * 100).toFixed(1)}% of errors occur when thread count exceeds ${Math.round(analysis.maxConcurrentUsers * 0.8)}`
      };
    }

    return null;
  }

  private analyzeResponseTimeCorrelation(errorResults: JMeterResult[], analysis: JMeterAnalysis): SystemConditionCorrelation | null {
    const slowErrors = errorResults.filter(e => e.elapsed > analysis.averageResponseTime * 2);
    
    if (slowErrors.length > errorResults.length * 0.4) {
      return {
        condition: 'High Response Time',
        errorTypes: [...new Set(slowErrors.map(e => e.responseCode))],
        correlationStrength: slowErrors.length / errorResults.length,
        threshold: analysis.averageResponseTime * 2,
        description: `${((slowErrors.length / errorResults.length) * 100).toFixed(1)}% of errors correlate with response times above ${Math.round(analysis.averageResponseTime * 2)}ms`
      };
    }

    return null;
  }

  private analyzeLoadCorrelation(errorResults: JMeterResult[], analysis: JMeterAnalysis): SystemConditionCorrelation | null {
    // Analyze correlation with system load (simplified)
    const timeSeriesData = analysis.timeSeriesData;
    if (timeSeriesData.length === 0) return null;

    const avgLoad = timeSeriesData.reduce((sum, d) => sum + d.activeThreads, 0) / timeSeriesData.length;
    const highLoadThreshold = avgLoad * 1.5;

    const highLoadErrors = errorResults.filter(e => {
      const nearestTimePoint = timeSeriesData.find(d => Math.abs(d.timestamp - e.timeStamp) < 5000);
      return nearestTimePoint && nearestTimePoint.activeThreads > highLoadThreshold;
    });

    if (highLoadErrors.length > errorResults.length * 0.3) {
      return {
        condition: 'High System Load',
        errorTypes: [...new Set(highLoadErrors.map(e => e.responseCode))],
        correlationStrength: highLoadErrors.length / errorResults.length,
        threshold: highLoadThreshold,
        description: `${((highLoadErrors.length / errorResults.length) * 100).toFixed(1)}% of errors occur during high system load periods`
      };
    }

    return null;
  }

  private analyzeTemporalCorrelations(errorResults: JMeterResult[]): TemporalCorrelation[] {
    const correlations: TemporalCorrelation[] = [];
    
    // Analyze error clustering in time
    const sortedErrors = errorResults.sort((a, b) => a.timeStamp - b.timeStamp);
    const clusters = this.findErrorClusters(sortedErrors);
    
    if (clusters.length > 1) {
      correlations.push({
        pattern: 'error_clustering',
        lagTime: 0,
        strength: clusters.length / 10, // Normalize by expected number of clusters
        description: `Errors tend to cluster in time, with ${clusters.length} distinct error clusters identified`
      });
    }

    return correlations;
  }

  private identifyCausalChains(errorResults: JMeterResult[], correlations: ErrorCorrelation[]): CausalChain[] {
    const chains: CausalChain[] = [];

    // Look for error sequences that suggest causal relationships
    correlations.forEach(correlation => {
      if (correlation.significance === 'high' && correlation.correlationCoefficient > 0.8) {
        chains.push({
          id: `chain-${correlation.errorType1}-${correlation.errorType2}`,
          rootCause: correlation.errorType1,
          intermediateSteps: ['System stress increases', 'Resource contention'],
          finalError: correlation.errorType2,
          confidence: correlation.correlationCoefficient,
          evidence: [
            `Strong correlation (${(correlation.correlationCoefficient * 100).toFixed(1)}%)`,
            `Co-occurrence rate: ${(correlation.cooccurrenceRate * 100).toFixed(1)}%`
          ]
        });
      }
    });

    return chains;
  }

  private identifyContributingFactors(errorResults: JMeterResult[], analysis: JMeterAnalysis): ContributingFactor[] {
    const factors: ContributingFactor[] = [];

    // High concurrency factor
    const highConcurrencyErrors = errorResults.filter(e => (e.allThreads || 0) > analysis.maxConcurrentUsers * 0.7);
    if (highConcurrencyErrors.length > 0) {
      factors.push({
        factor: 'High Concurrency',
        impact: highConcurrencyErrors.length / errorResults.length,
        description: 'High thread count contributes to error occurrence',
        correlatedErrors: [...new Set(highConcurrencyErrors.map(e => e.responseCode))]
      });
    }

    // Response time factor
    const slowRequests = errorResults.filter(e => e.elapsed > analysis.averageResponseTime * 3);
    if (slowRequests.length > 0) {
      factors.push({
        factor: 'Slow Response Times',
        impact: slowRequests.length / errorResults.length,
        description: 'Slow response times often precede or accompany errors',
        correlatedErrors: [...new Set(slowRequests.map(e => e.responseCode))]
      });
    }

    return factors.sort((a, b) => b.impact - a.impact);
  }

  private analyzeErrorPropagation(errorResults: JMeterResult[], correlationMatrix: ErrorCorrelationMatrix): ErrorPropagation[] {
    const propagations: ErrorPropagation[] = [];

    correlationMatrix.correlations.forEach(correlation => {
      if (correlation.significance === 'high') {
        propagations.push({
          source: correlation.errorType1,
          targets: [correlation.errorType2],
          propagationTime: 5000, // Estimated 5 seconds
          amplificationFactor: correlation.correlationCoefficient
        });
      }
    });

    return propagations;
  }

  private assessSystemImpact(errorResults: JMeterResult[], analysis: JMeterAnalysis): SystemImpact {
    const errorRate = errorResults.length / analysis.totalSamples;
    const avgResponseTime = errorResults.reduce((sum, e) => sum + e.elapsed, 0) / errorResults.length;
    
    const healthScore = Math.max(0, 100 - (errorRate * 100) - (avgResponseTime / 100));
    const affectedUserPercentage = Math.min(100, errorRate * 100 * 2); // Estimate user impact
    
    let businessImpact: 'low' | 'medium' | 'high' | 'critical';
    if (errorRate > 0.1) businessImpact = 'critical';
    else if (errorRate > 0.05) businessImpact = 'high';
    else if (errorRate > 0.02) businessImpact = 'medium';
    else businessImpact = 'low';

    return {
      overallHealthScore: healthScore,
      affectedUserPercentage,
      businessImpact,
      recoveryTime: this.estimateRecoveryTime(errorResults)
    };
  }

  private generateRootCauseRecommendations(
    primaryCauses: RootCause[], 
    contributingFactors: ContributingFactor[]
  ): RootCauseRecommendation[] {
    const recommendations: RootCauseRecommendation[] = [];

    primaryCauses.forEach(cause => {
      switch (cause.category) {
        case 'infrastructure':
          recommendations.push({
            priority: cause.confidence > 0.8 ? 'immediate' : 'urgent',
            category: 'Infrastructure',
            title: 'Scale Infrastructure Resources',
            description: 'Increase infrastructure capacity to handle load',
            actions: [
              'Scale up server instances',
              'Implement load balancing',
              'Monitor resource utilization',
              'Set up auto-scaling policies'
            ],
            estimatedEffort: '1-2 weeks',
            expectedImpact: 'Reduce infrastructure-related errors by 70-90%'
          });
          break;

        case 'application':
          recommendations.push({
            priority: 'urgent',
            category: 'Application',
            title: 'Fix Application Logic Issues',
            description: 'Address application-level bugs and configuration issues',
            actions: [
              'Review application logs for detailed error information',
              'Fix identified bugs in application code',
              'Optimize application configuration',
              'Implement proper error handling'
            ],
            estimatedEffort: '2-4 weeks',
            expectedImpact: 'Reduce application errors by 60-80%'
          });
          break;

        case 'database':
          recommendations.push({
            priority: 'urgent',
            category: 'Database',
            title: 'Optimize Database Performance',
            description: 'Address database performance and connectivity issues',
            actions: [
              'Optimize database queries and indexes',
              'Increase database connection pool size',
              'Monitor database performance metrics',
              'Consider database scaling options'
            ],
            estimatedEffort: '1-3 weeks',
            expectedImpact: 'Reduce database-related errors by 50-70%'
          });
          break;
      }
    });

    return recommendations;
  }

  // Detection helper methods
  private detectCascadeFailure(errorResults: JMeterResult[]): boolean {
    const sortedErrors = errorResults.sort((a, b) => a.timeStamp - b.timeStamp);
    const timeWindow = 30000; // 30 seconds
    
    let cascadeCount = 0;
    for (let i = 0; i < sortedErrors.length - 5; i++) {
      const windowErrors = sortedErrors.slice(i, i + 5);
      const timeSpan = windowErrors[4].timeStamp - windowErrors[0].timeStamp;
      
      if (timeSpan <= timeWindow) {
        cascadeCount++;
      }
    }
    
    return cascadeCount > sortedErrors.length * 0.1;
  }

  private detectResourceExhaustion(errorResults: JMeterResult[], taxonomy: ErrorTaxonomy): boolean {
    const timeoutErrors = taxonomy.httpStatusGroups['timeout_errors']?.count || 0;
    const serverErrors = taxonomy.httpStatusGroups['5xx_server_errors']?.count || 0;
    
    return (timeoutErrors + serverErrors) > errorResults.length * 0.3;
  }

  private detectAuthFailures(errorResults: JMeterResult[]): boolean {
    const authErrors = errorResults.filter(e => 
      e.responseCode === '401' || e.responseCode === '403' || 
      e.responseMessage.toLowerCase().includes('unauthorized') ||
      e.responseMessage.toLowerCase().includes('forbidden')
    );
    
    return authErrors.length > errorResults.length * 0.2;
  }

  private hasInfrastructureIssues(errorResults: JMeterResult[]): boolean {
    return errorResults.some(e => 
      e.responseCode.startsWith('5') || 
      e.responseMessage.toLowerCase().includes('timeout') ||
      e.responseMessage.toLowerCase().includes('connection')
    );
  }

  private hasApplicationIssues(errorResults: JMeterResult[]): boolean {
    return errorResults.some(e => 
      e.responseCode.startsWith('4') && 
      !['401', '403'].includes(e.responseCode)
    );
  }

  private hasDatabaseIssues(errorResults: JMeterResult[]): boolean {
    return errorResults.some(e => 
      e.responseMessage.toLowerCase().includes('database') ||
      e.responseMessage.toLowerCase().includes('sql') ||
      e.responseMessage.toLowerCase().includes('connection pool')
    );
  }

  private calculateInfrastructureConfidence(errorResults: JMeterResult[], analysis: JMeterAnalysis): number {
    const infraErrors = errorResults.filter(e => 
      e.responseCode.startsWith('5') || 
      e.responseMessage.toLowerCase().includes('timeout')
    );
    return Math.min(0.95, infraErrors.length / errorResults.length);
  }

  private calculateApplicationConfidence(errorResults: JMeterResult[]): number {
    const appErrors = errorResults.filter(e => 
      e.responseCode.startsWith('4') && !['401', '403'].includes(e.responseCode)
    );
    return Math.min(0.95, appErrors.length / errorResults.length);
  }

  private calculateDatabaseConfidence(errorResults: JMeterResult[]): number {
    const dbErrors = errorResults.filter(e => 
      e.responseMessage.toLowerCase().includes('database') ||
      e.responseMessage.toLowerCase().includes('sql')
    );
    return Math.min(0.95, dbErrors.length / errorResults.length);
  }

  private getInfrastructureRelatedErrors(errorResults: JMeterResult[]): string[] {
    return [...new Set(errorResults
      .filter(e => e.responseCode.startsWith('5') || e.responseMessage.toLowerCase().includes('timeout'))
      .map(e => e.responseCode))];
  }

  private getApplicationRelatedErrors(errorResults: JMeterResult[]): string[] {
    return [...new Set(errorResults
      .filter(e => e.responseCode.startsWith('4') && !['401', '403'].includes(e.responseCode))
      .map(e => e.responseCode))];
  }

  private getDatabaseRelatedErrors(errorResults: JMeterResult[]): string[] {
    return [...new Set(errorResults
      .filter(e => e.responseMessage.toLowerCase().includes('database') || e.responseMessage.toLowerCase().includes('sql'))
      .map(e => e.responseCode))];
  }

  private gatherInfrastructureEvidence(errorResults: JMeterResult[], analysis: JMeterAnalysis): Evidence[] {
    return [
      {
        type: 'metric',
        description: `${errorResults.filter(e => e.responseCode.startsWith('5')).length} server errors detected`,
        strength: 0.8,
        timestamp: Date.now()
      },
      {
        type: 'pattern',
        description: 'Error rate increases with concurrent thread count',
        strength: 0.7,
        timestamp: Date.now()
      }
    ];
  }

  private gatherApplicationEvidence(errorResults: JMeterResult[]): Evidence[] {
    return [
      {
        type: 'metric',
        description: `${errorResults.filter(e => e.responseCode.startsWith('4')).length} client errors detected`,
        strength: 0.7,
        timestamp: Date.now()
      }
    ];
  }

  private gatherDatabaseEvidence(errorResults: JMeterResult[]): Evidence[] {
    return [
      {
        type: 'log',
        description: 'Database-related error messages in responses',
        strength: 0.8,
        timestamp: Date.now()
      }
    ];
  }

  private getErrorTimeframe(errorResults: JMeterResult[]): { start: number; end: number } {
    const timestamps = errorResults.map(e => e.timeStamp);
    return {
      start: Math.min(...timestamps),
      end: Math.max(...timestamps)
    };
  }

  private estimateSystemLoad(result: JMeterResult): number {
    // Simplified system load estimation based on available metrics
    return Math.min(100, (result.allThreads || 1) * 10);
  }

  private estimateRecoveryTime(errorResults: JMeterResult[]): number {
    // Estimate recovery time based on error patterns
    const errorDuration = Math.max(...errorResults.map(e => e.timeStamp)) - 
                         Math.min(...errorResults.map(e => e.timeStamp));
    return Math.max(300000, errorDuration * 0.5); // At least 5 minutes
  }

  private findErrorClusters(sortedErrors: JMeterResult[]): Array<{ start: number; end: number; count: number }> {
    const clusters = [];
    const clusterThreshold = 10000; // 10 seconds
    
    let currentCluster = { start: sortedErrors[0]?.timeStamp || 0, end: 0, count: 0 };
    
    for (let i = 0; i < sortedErrors.length; i++) {
      const error = sortedErrors[i];
      
      if (i === 0 || error.timeStamp - sortedErrors[i - 1].timeStamp <= clusterThreshold) {
        currentCluster.end = error.timeStamp;
        currentCluster.count++;
      } else {
        if (currentCluster.count >= 3) {
          clusters.push({ ...currentCluster });
        }
        currentCluster = { start: error.timeStamp, end: error.timeStamp, count: 1 };
      }
    }
    
    if (currentCluster.count >= 3) {
      clusters.push(currentCluster);
    }
    
    return clusters;
  }

  private getResourceIntensiveEndpoints(errorResults: JMeterResult[]): string[] {
    const endpointErrors = errorResults.reduce((acc, error) => {
      const endpoint = this.normalizeEndpoint(error.label);
      acc[endpoint] = (acc[endpoint] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(endpointErrors)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([endpoint]) => endpoint);
  }

  private getAuthProtectedEndpoints(errorResults: JMeterResult[]): string[] {
    const authErrors = errorResults.filter(e => 
      e.responseCode === '401' || e.responseCode === '403'
    );
    
    return [...new Set(authErrors.map(e => this.normalizeEndpoint(e.label)))];
  }

  private classifyBySeverity(
    httpStatusGroups: Record<string, ErrorGroup>, 
    messagePatterns: Record<string, ErrorGroup>
  ): SeverityClassification {
    const critical: ErrorGroup[] = [];
    const high: ErrorGroup[] = [];
    const medium: ErrorGroup[] = [];
    const low: ErrorGroup[] = [];

    // Classify HTTP status groups
    Object.values(httpStatusGroups).forEach(group => {
      if (group.category === '5xx_server_errors' || group.category === 'timeout_errors') {
        critical.push(group);
      } else if (group.category === '4xx_client_errors') {
        high.push(group);
      } else if (group.category === 'connection_errors') {
        medium.push(group);
      } else {
        low.push(group);
      }
    });

    // Classify message patterns
    Object.values(messagePatterns).forEach(group => {
      if (group.patterns.some(p => p.includes('server_error') || p.includes('timeout'))) {
        critical.push(group);
      } else if (group.patterns.some(p => p.includes('unauthorized') || p.includes('forbidden'))) {
        high.push(group);
      } else {
        medium.push(group);
      }
    });

    return { critical, high, medium, low };
  }

  private identifyEndpointSpecificCauses(endpoint: string, errors: JMeterResult[]): string[] {
    const causes: string[] = [];
    
    if (endpoint.includes('/api/')) {
      causes.push('API endpoint configuration issues');
    }
    
    if (endpoint.includes('/auth')) {
      causes.push('Authentication service problems');
    }
    
    if (endpoint.includes('/upload')) {
      causes.push('File upload size or timeout issues');
    }
    
    if (errors.some(e => e.elapsed > 10000)) {
      causes.push('Slow endpoint processing');
    }

    return causes;
  }

  private identifyPatternSpecificCauses(pattern: string, errors: JMeterResult[]): string[] {
    const causes: string[] = [];
    
    switch (pattern) {
      case 'timeout_error':
        causes.push('Network latency', 'Server overload', 'Database query timeout');
        break;
      case 'connection_refused':
        causes.push('Service unavailable', 'Port not open', 'Firewall blocking');
        break;
      case 'unauthorized':
        causes.push('Invalid credentials', 'Token expiration', 'Permission denied');
        break;
      case 'server_error':
        causes.push('Application bugs', 'Resource exhaustion', 'Configuration errors');
        break;
    }

    return causes;
  }

  private getEmptyAnalysis() {
    return {
      taxonomy: {
        httpStatusGroups: {},
        endpointGroups: {},
        messagePatterns: {},
        temporalPatterns: [],
        severityClassification: { critical: [], high: [], medium: [], low: [] }
      },
      correlationMatrix: {
        correlations: [],
        systemConditionCorrelations: [],
        temporalCorrelations: [],
        causalChains: []
      },
      failureModes: [],
      rootCauseAnalysis: {
        primaryCauses: [],
        contributingFactors: [],
        errorPropagation: [],
        systemImpact: {
          overallHealthScore: 100,
          affectedUserPercentage: 0,
          businessImpact: 'low',
          recoveryTime: 0
        },
        recommendations: []
      }
    };
  }
} 