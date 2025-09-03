const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3003/api';

export interface ErrorTaxonomyRequest {
  results: any[];
  options?: {
    includeDebuggingSamples?: boolean;
    maxSamplesPerGroup?: number;
  };
}

export interface ErrorCorrelationRequest {
  results: any[];
  options?: {
    minCorrelationThreshold?: number;
    timeWindowMs?: number;
    includeTemporalAnalysis?: boolean;
  };
}

export interface RootCauseAnalysisRequest {
  results: any[];
  correlations?: any;
  options?: {
    includeEvidence?: boolean;
    confidenceThreshold?: number;
  };
}

export interface DebuggingSamplesRequest {
  errorGroup: any;
  sampleCount?: number;
}

class ErrorAnalysisApiService {
  private async makeRequest<T>(endpoint: string, data?: any): Promise<T> {
    const url = `${API_BASE_URL}/error-analysis${endpoint}`;
    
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
      console.error(`Error Analysis API request failed:`, error);
      throw error;
    }
  }

  /**
   * Analyze error taxonomy and classification
   */
  async analyzeErrorTaxonomy(request: ErrorTaxonomyRequest) {
    return this.makeRequest('/taxonomy', request);
  }

  /**
   * Analyze error correlations and relationships
   */
  async analyzeErrorCorrelations(request: ErrorCorrelationRequest) {
    return this.makeRequest('/correlations', request);
  }

  /**
   * Perform root cause analysis
   */
  async performRootCauseAnalysis(request: RootCauseAnalysisRequest) {
    return this.makeRequest('/root-cause', request);
  }

  /**
   * Generate debugging samples with redacted data
   */
  async generateDebuggingSamples(request: DebuggingSamplesRequest) {
    return this.makeRequest('/debugging-samples', request);
  }

  /**
   * Perform comprehensive error analysis
   */
  async performComprehensiveErrorAnalysis(results: any[], options: any = {}) {
    const startTime = Date.now();
    
    try {
      // Run all analyses in parallel
      const [taxonomyResult, correlationResult, rootCauseResult] = await Promise.allSettled([
        this.analyzeErrorTaxonomy({ results, options }),
        this.analyzeErrorCorrelations({ results, options }),
        this.performRootCauseAnalysis({ results, options })
      ]);

      const processingTime = Date.now() - startTime;

      return {
        success: true,
        results: {
          taxonomy: taxonomyResult.status === 'fulfilled' ? taxonomyResult.value : null,
          correlations: correlationResult.status === 'fulfilled' ? correlationResult.value : null,
          rootCause: rootCauseResult.status === 'fulfilled' ? rootCauseResult.value : null
        },
        metadata: {
          processingTime,
          timestamp: new Date().toISOString(),
          errors: [
            taxonomyResult.status === 'rejected' ? taxonomyResult.reason.message : null,
            correlationResult.status === 'rejected' ? correlationResult.reason.message : null,
            rootCauseResult.status === 'rejected' ? rootCauseResult.reason.message : null
          ].filter(Boolean)
        }
      };
    } catch (error) {
      console.error('Comprehensive error analysis failed:', error);
      throw error;
    }
  }

  /**
   * Real-time error monitoring
   */
  async startErrorMonitoring(
    results: any[],
    callback: (errorAnalysis: any) => void,
    options: { 
      interval?: number; 
      errorThreshold?: number;
      enableTaxonomy?: boolean;
      enableCorrelations?: boolean;
    } = {}
  ) {
    const { 
      interval = 30000, // 30 seconds
      errorThreshold = 0.05, // 5% error rate threshold
      enableTaxonomy = true,
      enableCorrelations = false // Disabled by default for performance
    } = options;

    const monitor = async () => {
      try {
        const errorResults = results.filter(r => !r.success);
        const errorRate = errorResults.length / results.length;

        if (errorRate > errorThreshold) {
          const analysisPromises = [];
          
          if (enableTaxonomy) {
            analysisPromises.push(this.analyzeErrorTaxonomy({ results }));
          }
          
          if (enableCorrelations && errorResults.length >= 10) {
            analysisPromises.push(this.analyzeErrorCorrelations({ results }));
          }

          const analysisResults = await Promise.allSettled(analysisPromises);
          
          callback({
            timestamp: new Date().toISOString(),
            errorRate,
            errorCount: errorResults.length,
            analysis: {
              taxonomy: enableTaxonomy && analysisResults[0]?.status === 'fulfilled' ? analysisResults[0].value : null,
              correlations: enableCorrelations && analysisResults[1]?.status === 'fulfilled' ? analysisResults[1].value : null
            }
          });
        }
      } catch (error) {
        console.error('Error monitoring failed:', error);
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
   * Batch error analysis for large datasets
   */
  async processBatchErrorAnalysis(
    results: any[],
    batchSize: number = 1000,
    progressCallback?: (progress: number) => void
  ) {
    const batches = [];
    for (let i = 0; i < results.length; i += batchSize) {
      batches.push(results.slice(i, i + batchSize));
    }

    const analysisResults = [];
    
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      
      try {
        const result = await this.performComprehensiveErrorAnalysis(batch);
        analysisResults.push(result);
        
        if (progressCallback) {
          progressCallback((i + 1) / batches.length * 100);
        }
      } catch (error) {
        console.error(`Batch ${i + 1} error analysis failed:`, error);
        analysisResults.push({ success: false, error: error.message });
      }
    }

    return {
      success: true,
      totalBatches: batches.length,
      results: analysisResults,
      aggregatedResults: this.aggregateErrorAnalysisResults(analysisResults)
    };
  }

  /**
   * Generate error analysis insights
   */
  async generateErrorInsights(analysisResults: any) {
    const insights = {
      taxonomy: this.generateTaxonomyInsights(analysisResults.taxonomy),
      correlations: this.generateCorrelationInsights(analysisResults.correlations),
      rootCause: this.generateRootCauseInsights(analysisResults.rootCause),
      recommendations: this.generateErrorRecommendations(analysisResults)
    };

    return insights;
  }

  // Private helper methods
  private aggregateErrorAnalysisResults(results: any[]) {
    const successful = results.filter(r => r.success);
    
    if (successful.length === 0) {
      return { success: false, message: 'No successful error analysis batches' };
    }

    // Aggregate error counts by type
    const errorTypeCounts = successful.reduce((acc, result) => {
      const taxonomy = result.results?.taxonomy?.taxonomy;
      if (taxonomy?.httpStatusGroups) {
        Object.entries(taxonomy.httpStatusGroups).forEach(([type, group]: [string, any]) => {
          acc[type] = (acc[type] || 0) + group.count;
        });
      }
      return acc;
    }, {} as Record<string, number>);

    // Aggregate correlations
    const allCorrelations = successful.flatMap(r => 
      r.results?.correlations?.correlations?.errorCorrelations || []
    );

    return {
      totalErrorTypes: Object.keys(errorTypeCounts).length,
      errorTypeCounts,
      strongCorrelations: allCorrelations.filter((c: any) => c.significance === 'high').length,
      overallErrorRate: this.calculateAggregatedErrorRate(successful),
      recommendations: this.generateAggregatedErrorRecommendations(successful)
    };
  }

  private generateTaxonomyInsights(taxonomy: any) {
    if (!taxonomy?.taxonomy) return null;

    const httpGroups = taxonomy.taxonomy.httpStatusGroups || {};
    const totalErrors = Object.values(httpGroups).reduce((sum: number, group: any) => sum + group.count, 0);

    return {
      totalErrorGroups: Object.keys(httpGroups).length,
      mostCommonErrorType: this.findMostCommonErrorType(httpGroups),
      criticalIssues: taxonomy.taxonomy.severityClassification?.critical?.length || 0,
      insights: [
        `Identified ${Object.keys(httpGroups).length} distinct error categories`,
        `${totalErrors} total errors analyzed`,
        `${taxonomy.taxonomy.severityClassification?.critical?.length || 0} critical issues requiring immediate attention`
      ]
    };
  }

  private generateCorrelationInsights(correlations: any) {
    if (!correlations?.correlations) return null;

    const errorCorrelations = correlations.correlations.errorCorrelations || [];
    const systemCorrelations = correlations.correlations.systemConditionCorrelations || [];

    return {
      errorCorrelations: errorCorrelations.length,
      systemCorrelations: systemCorrelations.length,
      strongCorrelations: errorCorrelations.filter((c: any) => c.significance === 'high').length,
      insights: [
        `Found ${errorCorrelations.length} error-to-error correlations`,
        `Identified ${systemCorrelations.length} system condition correlations`,
        `${errorCorrelations.filter((c: any) => c.significance === 'high').length} high-significance correlations detected`
      ]
    };
  }

  private generateRootCauseInsights(rootCause: any) {
    if (!rootCause?.rootCauseAnalysis) return null;

    const analysis = rootCause.rootCauseAnalysis;
    const primaryCauses = analysis.primaryCauses || [];
    const systemImpact = analysis.systemImpact || {};

    return {
      primaryCauses: primaryCauses.length,
      systemHealth: systemImpact.overallHealthScore || 100,
      businessImpact: systemImpact.businessImpact || 'low',
      insights: [
        `Identified ${primaryCauses.length} primary root causes`,
        `System health score: ${(systemImpact.overallHealthScore || 100).toFixed(0)}%`,
        `Business impact level: ${systemImpact.businessImpact || 'low'}`
      ]
    };
  }

  private generateErrorRecommendations(analysisResults: any) {
    const recommendations = [];

    // High error rate recommendation
    if (analysisResults.taxonomy?.metadata?.errorRate > 5) {
      recommendations.push({
        type: 'performance',
        priority: 'high',
        title: 'High Error Rate Detected',
        description: 'Error rate exceeds acceptable threshold',
        actions: [
          'Investigate most common error types',
          'Check system resource utilization',
          'Review application error handling'
        ]
      });
    }

    // Correlation-based recommendations
    if (analysisResults.correlations?.correlations?.errorCorrelations?.length > 3) {
      recommendations.push({
        type: 'analysis',
        priority: 'medium',
        title: 'Strong Error Correlations Found',
        description: 'Multiple error types are correlated, suggesting common root causes',
        actions: [
          'Investigate correlated error patterns',
          'Look for shared system dependencies',
          'Implement targeted monitoring'
        ]
      });
    }

    return recommendations;
  }

  private findMostCommonErrorType(httpGroups: Record<string, any>): string {
    let maxCount = 0;
    let mostCommon = 'none';

    Object.entries(httpGroups).forEach(([type, group]) => {
      if (group.count > maxCount) {
        maxCount = group.count;
        mostCommon = type;
      }
    });

    return mostCommon;
  }

  private calculateAggregatedErrorRate(results: any[]): number {
    let totalErrors = 0;
    let totalSamples = 0;

    results.forEach(result => {
      const metadata = result.results?.taxonomy?.metadata;
      if (metadata) {
        totalErrors += metadata.totalErrors || 0;
        totalSamples += metadata.totalErrors / (metadata.errorRate / 100) || 0;
      }
    });

    return totalSamples > 0 ? (totalErrors / totalSamples) * 100 : 0;
  }

  private generateAggregatedErrorRecommendations(results: any[]) {
    const allRecommendations = results.flatMap(r => 
      r.results?.rootCause?.rootCauseAnalysis?.recommendations || []
    );

    // Group by category and prioritize
    const grouped = allRecommendations.reduce((acc: any, rec: any) => {
      if (!acc[rec.category]) acc[rec.category] = [];
      acc[rec.category].push(rec);
      return acc;
    }, {});

    return Object.entries(grouped).map(([category, recs]: [string, any[]]) => ({
      category,
      count: recs.length,
      highPriority: recs.filter(r => r.priority === 'immediate' || r.priority === 'urgent').length,
      recommendations: recs.slice(0, 3) // Top 3 per category
    }));
  }
}

export const errorAnalysisApi = new ErrorAnalysisApiService();