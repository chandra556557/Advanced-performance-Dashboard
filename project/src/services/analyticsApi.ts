const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3003/api';

export interface AnomalyDetectionRequest {
  entries: any[];
  logType: string;
  options?: {
    algorithms?: string[];
    threshold?: number;
    realTime?: boolean;
  };
}

export interface CorrelationAnalysisRequest {
  entries: any[];
  logType: string;
  options?: {
    methods?: string[];
    threshold?: number;
    includeNonLinear?: boolean;
  };
}

export interface PatternAnalysisRequest {
  entries: any[];
  logType: string;
  options?: {
    patternTypes?: string[];
    timeWindow?: number;
    minSupport?: number;
  };
}

export interface PredictionRequest {
  entries: any[];
  logType: string;
  options?: {
    predictionTypes?: string[];
    timeHorizon?: number;
    confidence?: number;
  };
}

export interface SecurityAnalysisRequest {
  entries: any[];
  logType: string;
  options?: {
    threatTypes?: string[];
    riskThreshold?: number;
    includeCompliance?: boolean;
  };
}

export interface ComprehensiveAnalysisRequest {
  entries: any[];
  logType: string;
  options?: {
    enabledAnalytics?: string[];
    realTime?: boolean;
    detailedResults?: boolean;
  };
}

class AnalyticsApiService {
  private async makeRequest<T>(endpoint: string, data?: any): Promise<T> {
    const url = `${API_BASE_URL}/analytics${endpoint}`;
    
    const options: RequestInit = {
      method: data ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(url, options);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Analytics API request failed:`, error);
      throw error;
    }
  }

  /**
   * Perform real-time anomaly detection
   */
  async detectAnomalies(request: AnomalyDetectionRequest) {
    return this.makeRequest('/anomalies/detect', request);
  }

  /**
   * Analyze correlations between log attributes
   */
  async analyzeCorrelations(request: CorrelationAnalysisRequest) {
    return this.makeRequest('/correlations/analyze', request);
  }

  /**
   * Identify patterns in log data
   */
  async identifyPatterns(request: PatternAnalysisRequest) {
    return this.makeRequest('/patterns/identify', request);
  }

  /**
   * Generate predictive insights
   */
  async generatePredictions(request: PredictionRequest) {
    return this.makeRequest('/predictions/generate', request);
  }

  /**
   * Perform security analysis
   */
  async analyzeSecurityThreats(request: SecurityAnalysisRequest) {
    return this.makeRequest('/security/analyze', request);
  }

  /**
   * Perform comprehensive analytics (all methods)
   */
  async performComprehensiveAnalysis(request: ComprehensiveAnalysisRequest) {
    return this.makeRequest('/comprehensive', request);
  }

  /**
   * Check analytics service health
   */
  async checkHealth() {
    return this.makeRequest('/health');
  }

  /**
   * Real-time anomaly monitoring
   */
  async startAnomalyMonitoring(
    entries: any[], 
    logType: string, 
    callback: (anomalies: any) => void,
    options: { interval?: number; threshold?: number } = {}
  ) {
    const { interval = 30000, threshold = 0.7 } = options; // 30 seconds default

    const monitor = async () => {
      try {
        const result = await this.detectAnomalies({
          entries,
          logType,
          options: { threshold, realTime: true }
        });

        if (result.success && result.anomalies) {
          callback(result.anomalies);
        }
      } catch (error) {
        console.error('Anomaly monitoring failed:', error);
      }
    };

    // Initial check
    await monitor();

    // Set up periodic monitoring
    const intervalId = setInterval(monitor, interval);

    // Return cleanup function
    return () => clearInterval(intervalId);
  }

  /**
   * Batch analytics processing for large datasets
   */
  async processBatchAnalytics(
    entries: any[], 
    logType: string, 
    batchSize: number = 1000,
    progressCallback?: (progress: number) => void
  ) {
    const batches = [];
    for (let i = 0; i < entries.length; i += batchSize) {
      batches.push(entries.slice(i, i + batchSize));
    }

    const results = [];
    
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      
      try {
        const result = await this.performComprehensiveAnalysis({
          entries: batch,
          logType,
          options: { detailedResults: false }
        });
        
        results.push(result);
        
        if (progressCallback) {
          progressCallback((i + 1) / batches.length * 100);
        }
      } catch (error) {
        console.error(`Batch ${i + 1} processing failed:`, error);
        results.push({ success: false, error: error.message });
      }
    }

    return {
      success: true,
      totalBatches: batches.length,
      results,
      aggregatedResults: this.aggregateBatchResults(results)
    };
  }

  /**
   * Stream analytics for real-time processing
   */
  async createAnalyticsStream(
    logType: string,
    options: {
      bufferSize?: number;
      flushInterval?: number;
      enabledAnalytics?: string[];
    } = {}
  ) {
    const { 
      bufferSize = 100, 
      flushInterval = 10000, // 10 seconds
      enabledAnalytics = ['anomalies', 'correlations']
    } = options;

    let buffer: any[] = [];
    let lastFlush = Date.now();

    const flush = async () => {
      if (buffer.length === 0) return null;

      const entries = [...buffer];
      buffer = [];

      try {
        const requests = [];
        
        if (enabledAnalytics.includes('anomalies')) {
          requests.push(this.detectAnomalies({ entries, logType }));
        }
        
        if (enabledAnalytics.includes('correlations')) {
          requests.push(this.analyzeCorrelations({ entries, logType }));
        }
        
        if (enabledAnalytics.includes('patterns')) {
          requests.push(this.identifyPatterns({ entries, logType }));
        }

        const results = await Promise.allSettled(requests);
        
        return {
          timestamp: new Date().toISOString(),
          entriesProcessed: entries.length,
          results: results.map((result, index) => ({
            type: enabledAnalytics[index],
            success: result.status === 'fulfilled',
            data: result.status === 'fulfilled' ? result.value : null,
            error: result.status === 'rejected' ? result.reason.message : null
          }))
        };
      } catch (error) {
        console.error('Stream flush failed:', error);
        return { error: error.message };
      }
    };

    return {
      add: (entry: any) => {
        buffer.push(entry);
        
        // Auto-flush if buffer is full or interval exceeded
        if (buffer.length >= bufferSize || Date.now() - lastFlush >= flushInterval) {
          lastFlush = Date.now();
          return flush();
        }
        
        return null;
      },
      flush,
      getBufferSize: () => buffer.length,
      close: () => {
        return flush(); // Final flush
      }
    };
  }

  /**
   * Get analytics insights and recommendations
   */
  async getInsights(analysisResults: any) {
    const insights = {
      anomalies: this.generateAnomalyInsights(analysisResults.anomalies),
      correlations: this.generateCorrelationInsights(analysisResults.correlations),
      patterns: this.generatePatternInsights(analysisResults.patterns),
      security: this.generateSecurityInsights(analysisResults.security),
      recommendations: this.generateRecommendations(analysisResults)
    };

    return insights;
  }

  // Private helper methods
  private aggregateBatchResults(results: any[]) {
    const successful = results.filter(r => r.success);
    
    if (successful.length === 0) {
      return { success: false, message: 'No successful batches' };
    }

    // Aggregate anomalies
    const allAnomalies = successful
      .flatMap(r => r.results?.advanced?.anomalyDetection?.anomalies || []);
    
    // Aggregate correlations
    const allCorrelations = successful
      .flatMap(r => r.results?.correlations?.strongestCorrelations || []);

    return {
      totalAnomalies: allAnomalies.length,
      highRiskAnomalies: allAnomalies.filter(a => a.severity === 'high').length,
      strongCorrelations: allCorrelations.length,
      overallRiskScore: this.calculateOverallRisk(allAnomalies),
      recommendations: this.generateAggregatedRecommendations(successful)
    };
  }

  private generateAnomalyInsights(anomalies: any) {
    if (!anomalies) return null;

    return {
      totalAnomalies: anomalies.consensus?.length || 0,
      riskLevel: anomalies.riskAssessment || 'low',
      topAnomalies: anomalies.consensus?.slice(0, 5) || [],
      insights: [
        `Detected ${anomalies.consensus?.length || 0} anomalies using multiple algorithms`,
        `Risk assessment: ${anomalies.riskAssessment || 'low'}`,
        `Confidence level: ${Math.round((anomalies.confidence || 0.5) * 100)}%`
      ]
    };
  }

  private generateCorrelationInsights(correlations: any) {
    if (!correlations) return null;

    return {
      strongCorrelations: correlations.strongestCorrelations?.length || 0,
      causalRelationships: correlations.causalRelationships?.length || 0,
      insights: [
        `Found ${correlations.strongestCorrelations?.length || 0} strong correlations`,
        `Identified ${correlations.causalRelationships?.length || 0} causal relationships`,
        'Use correlations to optimize system performance and predict issues'
      ]
    };
  }

  private generatePatternInsights(patterns: any) {
    if (!patterns) return null;

    return {
      recurringPatterns: patterns.recurringPatterns?.length || 0,
      seasonalPatterns: patterns.seasonalPatterns?.length || 0,
      insights: [
        `Identified ${patterns.recurringPatterns?.length || 0} recurring patterns`,
        `Found ${patterns.seasonalPatterns?.length || 0} seasonal patterns`,
        'Patterns can help predict system behavior and optimize resources'
      ]
    };
  }

  private generateSecurityInsights(security: any) {
    if (!security) return null;

    return {
      threats: security.threatDetection?.threats?.length || 0,
      vulnerabilities: security.vulnerabilityAssessment?.vulnerabilities?.length || 0,
      riskLevel: security.threatDetection?.riskLevel || 'low',
      insights: [
        `Detected ${security.threatDetection?.threats?.length || 0} potential threats`,
        `Found ${security.vulnerabilityAssessment?.vulnerabilities?.length || 0} vulnerabilities`,
        `Overall security risk: ${security.threatDetection?.riskLevel || 'low'}`
      ]
    };
  }

  private generateRecommendations(analysisResults: any) {
    const recommendations = [];

    // Anomaly-based recommendations
    if (analysisResults.anomalies?.riskAssessment === 'high') {
      recommendations.push({
        type: 'security',
        priority: 'high',
        title: 'High-Risk Anomalies Detected',
        description: 'Immediate investigation required for detected anomalies',
        actions: ['Review anomaly details', 'Check system security', 'Verify data integrity']
      });
    }

    // Correlation-based recommendations
    if (analysisResults.correlations?.strongestCorrelations?.length > 5) {
      recommendations.push({
        type: 'optimization',
        priority: 'medium',
        title: 'Strong Correlations Found',
        description: 'Leverage correlations for system optimization',
        actions: ['Analyze correlation patterns', 'Implement predictive measures', 'Optimize correlated components']
      });
    }

    // Pattern-based recommendations
    if (analysisResults.patterns?.recurringPatterns?.length > 0) {
      recommendations.push({
        type: 'efficiency',
        priority: 'low',
        title: 'Recurring Patterns Identified',
        description: 'Use patterns to improve system efficiency',
        actions: ['Schedule based on patterns', 'Optimize resource allocation', 'Implement pattern-based alerts']
      });
    }

    return recommendations;
  }

  private calculateOverallRisk(anomalies: any[]) {
    if (!anomalies || anomalies.length === 0) return 0;

    const highRisk = anomalies.filter(a => a.severity === 'high').length;
    const mediumRisk = anomalies.filter(a => a.severity === 'medium').length;
    const total = anomalies.length;

    return (highRisk * 1.0 + mediumRisk * 0.5) / total;
  }

  private generateAggregatedRecommendations(results: any[]) {
    // Aggregate recommendations from all successful batches
    const allRecommendations = results
      .flatMap(r => r.results?.advanced?.recommendations || []);

    // Group by type and prioritize
    const grouped = allRecommendations.reduce((acc, rec) => {
      if (!acc[rec.type]) acc[rec.type] = [];
      acc[rec.type].push(rec);
      return acc;
    }, {});

    return Object.entries(grouped).map(([type, recs]: [string, any[]]) => ({
      type,
      count: recs.length,
      highPriority: recs.filter(r => r.priority === 'high').length,
      recommendations: recs.slice(0, 3) // Top 3 per type
    }));
  }
}

export const analyticsApi = new AnalyticsApiService();