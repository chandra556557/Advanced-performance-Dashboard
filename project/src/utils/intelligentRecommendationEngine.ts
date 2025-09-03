import { JMeterAnalysis } from '../types';
import { advancedMLEngine } from './advancedMLEngine';

/**
 * Intelligent Recommendation Engine
 * Provides AI-powered recommendations for performance optimization
 */
export class IntelligentRecommendationEngine {
  private knowledgeBase: Map<string, any> = new Map();
  private recommendationHistory: any[] = [];
  private contextualFactors: Map<string, any> = new Map();

  constructor() {
    this.initializeKnowledgeBase();
    this.initializeContextualFactors();
  }

  /**
   * Initialize the knowledge base with performance optimization patterns
   */
  private initializeKnowledgeBase() {
    // Response Time Optimization Patterns
    this.knowledgeBase.set('response_time_high', {
      category: 'performance',
      severity: 'high',
      patterns: [
        {
          condition: (analysis: JMeterAnalysis) => analysis.averageResponseTime > 3000,
          recommendations: [
            {
              title: 'Database Query Optimization',
              priority: 'urgent',
              impact: 'high',
              effort: 'medium',
              description: 'Optimize slow database queries that are likely causing high response times',
              actions: [
                'Analyze slow query logs',
                'Add appropriate database indexes',
                'Optimize complex JOIN operations',
                'Consider query result caching'
              ],
              expectedImprovement: '40-60% response time reduction',
              timeToImplement: '1-2 weeks',
              cost: 'low'
            },
            {
              title: 'Implement Redis Caching Layer',
              priority: 'high',
              impact: 'high',
              effort: 'medium',
              description: 'Add Redis caching for frequently accessed data',
              actions: [
                'Set up Redis cluster',
                'Implement cache-aside pattern',
                'Add cache warming strategies',
                'Monitor cache hit rates'
              ],
              expectedImprovement: '50-70% response time reduction',
              timeToImplement: '2-3 weeks',
              cost: 'medium'
            }
          ]
        }
      ]
    });

    // Error Rate Optimization Patterns
    this.knowledgeBase.set('error_rate_high', {
      category: 'reliability',
      severity: 'critical',
      patterns: [
        {
          condition: (analysis: JMeterAnalysis) => (analysis.totalErrors / analysis.totalSamples) * 100 > 5,
          recommendations: [
            {
              title: 'Implement Circuit Breaker Pattern',
              priority: 'urgent',
              impact: 'high',
              effort: 'medium',
              description: 'Prevent cascade failures by implementing circuit breakers',
              actions: [
                'Identify critical service dependencies',
                'Implement Hystrix or similar circuit breaker',
                'Configure failure thresholds',
                'Add fallback mechanisms'
              ],
              expectedImprovement: '60-80% error reduction',
              timeToImplement: '1-2 weeks',
              cost: 'low'
            },
            {
              title: 'Enhanced Error Handling and Retry Logic',
              priority: 'high',
              impact: 'medium',
              effort: 'low',
              description: 'Improve error handling with intelligent retry mechanisms',
              actions: [
                'Implement exponential backoff',
                'Add retry logic for transient failures',
                'Improve error logging and monitoring',
                'Create error classification system'
              ],
              expectedImprovement: '30-50% error reduction',
              timeToImplement: '1 week',
              cost: 'low'
            }
          ]
        }
      ]
    });

    // Throughput Optimization Patterns
    this.knowledgeBase.set('throughput_low', {
      category: 'scalability',
      severity: 'medium',
      patterns: [
        {
          condition: (analysis: JMeterAnalysis) => {
            const avgThroughput = analysis.stats?.reduce((sum, stat) => sum + (stat.throughput || 0), 0) / (analysis.stats?.length || 1);
            return avgThroughput < 20;
          },
          recommendations: [
            {
              title: 'Horizontal Scaling Implementation',
              priority: 'high',
              impact: 'high',
              effort: 'high',
              description: 'Scale out the application to handle increased load',
              actions: [
                'Implement load balancer',
                'Set up auto-scaling groups',
                'Optimize for stateless operations',
                'Implement session management'
              ],
              expectedImprovement: '100-300% throughput increase',
              timeToImplement: '3-4 weeks',
              cost: 'high'
            },
            {
              title: 'Connection Pool Optimization',
              priority: 'medium',
              impact: 'medium',
              effort: 'low',
              description: 'Optimize database and HTTP connection pools',
              actions: [
                'Tune connection pool sizes',
                'Implement connection pooling best practices',
                'Monitor connection utilization',
                'Add connection health checks'
              ],
              expectedImprovement: '20-40% throughput increase',
              timeToImplement: '3-5 days',
              cost: 'low'
            }
          ]
        }
      ]
    });

    // Memory and Resource Optimization
    this.knowledgeBase.set('resource_optimization', {
      category: 'resources',
      severity: 'medium',
      patterns: [
        {
          condition: (analysis: JMeterAnalysis) => analysis.averageResponseTime > 2000,
          recommendations: [
            {
              title: 'JVM Memory Optimization',
              priority: 'medium',
              impact: 'medium',
              effort: 'low',
              description: 'Optimize JVM memory settings and garbage collection',
              actions: [
                'Analyze GC logs',
                'Tune heap size settings',
                'Optimize GC algorithm selection',
                'Implement memory profiling'
              ],
              expectedImprovement: '15-30% performance improvement',
              timeToImplement: '1 week',
              cost: 'low'
            }
          ]
        }
      ]
    });

    // Security and Monitoring
    this.knowledgeBase.set('monitoring_enhancement', {
      category: 'monitoring',
      severity: 'low',
      patterns: [
        {
          condition: () => true, // Always applicable
          recommendations: [
            {
              title: 'Advanced Performance Monitoring',
              priority: 'low',
              impact: 'medium',
              effort: 'medium',
              description: 'Implement comprehensive performance monitoring',
              actions: [
                'Set up APM tools (New Relic, Datadog)',
                'Implement custom metrics collection',
                'Create performance dashboards',
                'Set up intelligent alerting'
              ],
              expectedImprovement: 'Better visibility and faster issue resolution',
              timeToImplement: '2-3 weeks',
              cost: 'medium'
            }
          ]
        }
      ]
    });
  }

  /**
   * Initialize contextual factors that influence recommendations
   */
  private initializeContextualFactors() {
    this.contextualFactors.set('application_type', {
      'web_application': {
        responseTimeThreshold: 1000,
        throughputExpectation: 50,
        errorRateThreshold: 2
      },
      'api_service': {
        responseTimeThreshold: 500,
        throughputExpectation: 100,
        errorRateThreshold: 1
      },
      'microservice': {
        responseTimeThreshold: 200,
        throughputExpectation: 200,
        errorRateThreshold: 0.5
      }
    });

    this.contextualFactors.set('business_criticality', {
      'critical': {
        priorityMultiplier: 2,
        budgetFlexibility: 'high',
        timelineUrgency: 'immediate'
      },
      'important': {
        priorityMultiplier: 1.5,
        budgetFlexibility: 'medium',
        timelineUrgency: 'urgent'
      },
      'standard': {
        priorityMultiplier: 1,
        budgetFlexibility: 'low',
        timelineUrgency: 'normal'
      }
    });
  }

  /**
   * Generate intelligent recommendations based on analysis
   */
  async generateRecommendations(
    analysis: JMeterAnalysis,
    context?: {
      applicationType?: string;
      businessCriticality?: string;
      budget?: string;
      timeline?: string;
      technicalConstraints?: string[];
    }
  ): Promise<any> {
    const recommendations = [];
    const insights = await this.analyzePerformancePatterns(analysis);
    
    // Apply ML-based pattern recognition
    const mlClassification = await advancedMLEngine.classifyPerformance(analysis);
    const mlAnomalies = await advancedMLEngine.detectAnomalies(analysis);
    
    // Generate recommendations based on patterns
    for (const [patternKey, patternData] of this.knowledgeBase.entries()) {
      for (const pattern of patternData.patterns) {
        if (pattern.condition(analysis)) {
          const contextualizedRecommendations = this.contextualizeRecommendations(
            pattern.recommendations,
            context,
            insights
          );
          recommendations.push(...contextualizedRecommendations);
        }
      }
    }

    // Add ML-based recommendations
    const mlRecommendations = this.generateMLBasedRecommendations(mlClassification, mlAnomalies, analysis);
    recommendations.push(...mlRecommendations);

    // Prioritize and rank recommendations
    const prioritizedRecommendations = this.prioritizeRecommendations(recommendations, context);

    // Generate implementation roadmap
    const roadmap = this.generateImplementationRoadmap(prioritizedRecommendations);

    // Calculate ROI estimates
    const roiAnalysis = this.calculateROIEstimates(prioritizedRecommendations, analysis);

    const result = {
      summary: {
        totalRecommendations: prioritizedRecommendations.length,
        urgentRecommendations: prioritizedRecommendations.filter(r => r.priority === 'urgent').length,
        estimatedImpact: this.calculateOverallImpact(prioritizedRecommendations),
        implementationTimeline: roadmap.totalTimeline,
        estimatedCost: roiAnalysis.totalCost
      },
      recommendations: prioritizedRecommendations,
      insights: insights,
      mlAnalysis: {
        classification: mlClassification,
        anomalies: mlAnomalies
      },
      roadmap: roadmap,
      roiAnalysis: roiAnalysis,
      contextualFactors: context,
      generatedAt: new Date().toISOString()
    };

    // Store in history
    this.recommendationHistory.push({
      timestamp: Date.now(),
      analysis: analysis,
      recommendations: result,
      context: context
    });

    return result;
  }

  /**
   * Analyze performance patterns using statistical methods
   */
  private async analyzePerformancePatterns(analysis: JMeterAnalysis): Promise<any> {
    const patterns = {
      responseTimePattern: this.analyzeResponseTimePattern(analysis),
      errorPattern: this.analyzeErrorPattern(analysis),
      throughputPattern: this.analyzeThroughputPattern(analysis),
      loadPattern: this.analyzeLoadPattern(analysis),
      stabilityPattern: this.analyzeStabilityPattern(analysis)
    };

    return {
      patterns,
      overallHealth: this.calculateOverallHealth(patterns),
      criticalIssues: this.identifyCriticalIssues(patterns),
      performanceTrends: this.identifyPerformanceTrends(analysis)
    };
  }

  /**
   * Analyze response time patterns
   */
  private analyzeResponseTimePattern(analysis: JMeterAnalysis): any {
    const avgResponseTime = analysis.averageResponseTime;
    const responseTimeData = analysis.responseTimeData || [];
    
    let trend = 'stable';
    let variability = 'low';
    
    if (responseTimeData.length > 10) {
      const firstHalf = responseTimeData.slice(0, Math.floor(responseTimeData.length / 2));
      const secondHalf = responseTimeData.slice(Math.floor(responseTimeData.length / 2));
      
      const firstAvg = firstHalf.reduce((sum, d) => sum + d.responseTime, 0) / firstHalf.length;
      const secondAvg = secondHalf.reduce((sum, d) => sum + d.responseTime, 0) / secondHalf.length;
      
      const change = ((secondAvg - firstAvg) / firstAvg) * 100;
      
      if (change > 20) trend = 'degrading';
      else if (change < -20) trend = 'improving';
      
      // Calculate variability
      const responseTimes = responseTimeData.map(d => d.responseTime);
      const mean = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
      const variance = responseTimes.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / responseTimes.length;
      const cv = Math.sqrt(variance) / mean;
      
      if (cv > 0.5) variability = 'high';
      else if (cv > 0.2) variability = 'medium';
    }

    return {
      average: avgResponseTime,
      trend,
      variability,
      classification: avgResponseTime < 500 ? 'excellent' : 
                     avgResponseTime < 1000 ? 'good' : 
                     avgResponseTime < 2000 ? 'fair' : 'poor',
      issues: this.identifyResponseTimeIssues(avgResponseTime, trend, variability)
    };
  }

  /**
   * Analyze error patterns
   */
  private analyzeErrorPattern(analysis: JMeterAnalysis): any {
    const errorRate = (analysis.totalErrors / analysis.totalSamples) * 100;
    const errorDistribution = this.analyzeErrorDistribution(analysis);
    
    return {
      rate: errorRate,
      distribution: errorDistribution,
      classification: errorRate === 0 ? 'excellent' :
                     errorRate < 1 ? 'good' :
                     errorRate < 5 ? 'fair' : 'poor',
      criticalEndpoints: this.identifyCriticalErrorEndpoints(analysis),
      patterns: this.identifyErrorPatterns(analysis)
    };
  }

  /**
   * Analyze throughput patterns
   */
  private analyzeThroughputPattern(analysis: JMeterAnalysis): any {
    const avgThroughput = analysis.stats?.reduce((sum, stat) => sum + (stat.throughput || 0), 0) / (analysis.stats?.length || 1);
    const throughputData = analysis.throughputData || [];
    
    let stability = 'stable';
    if (throughputData.length > 5) {
      const throughputValues = throughputData.map(d => d.throughput);
      const mean = throughputValues.reduce((a, b) => a + b, 0) / throughputValues.length;
      const variance = throughputValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / throughputValues.length;
      const cv = Math.sqrt(variance) / mean;
      
      if (cv > 0.3) stability = 'unstable';
      else if (cv > 0.1) stability = 'variable';
    }

    return {
      average: avgThroughput,
      stability,
      classification: avgThroughput > 100 ? 'excellent' :
                     avgThroughput > 50 ? 'good' :
                     avgThroughput > 20 ? 'fair' : 'poor',
      bottlenecks: this.identifyThroughputBottlenecks(analysis)
    };
  }

  /**
   * Analyze load patterns
   */
  private analyzeLoadPattern(analysis: JMeterAnalysis): any {
    const maxUsers = analysis.maxConcurrentUsers || 0;
    const timeSeriesData = analysis.timeSeriesData || [];
    
    let loadDistribution = 'unknown';
    if (timeSeriesData.length > 0) {
      const userCounts = timeSeriesData.map(d => d.activeThreads || 0);
      const maxLoad = Math.max(...userCounts);
      const avgLoad = userCounts.reduce((a, b) => a + b, 0) / userCounts.length;
      
      if (avgLoad / maxLoad > 0.8) loadDistribution = 'sustained';
      else if (avgLoad / maxLoad > 0.5) loadDistribution = 'variable';
      else loadDistribution = 'spiky';
    }

    return {
      maxConcurrentUsers: maxUsers,
      distribution: loadDistribution,
      scalabilityIndicators: this.analyzeScalabilityIndicators(analysis)
    };
  }

  /**
   * Analyze stability patterns
   */
  private analyzeStabilityPattern(analysis: JMeterAnalysis): any {
    const timeSeriesData = analysis.timeSeriesData || [];
    
    if (timeSeriesData.length === 0) {
      return { score: 0, issues: ['Insufficient data for stability analysis'] };
    }

    let stabilityScore = 100;
    const issues = [];

    // Check for response time stability
    const responseTimes = timeSeriesData.map(d => d.responseTime || 0);
    const rtMean = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
    const rtVariance = responseTimes.reduce((sum, val) => sum + Math.pow(val - rtMean, 2), 0) / responseTimes.length;
    const rtCV = Math.sqrt(rtVariance) / rtMean;

    if (rtCV > 0.5) {
      stabilityScore -= 30;
      issues.push('High response time variability detected');
    }

    // Check for error spikes
    const errorRates = timeSeriesData.map(d => ((d.errorCount || 0) / (d.sampleCount || 1)) * 100);
    const maxErrorRate = Math.max(...errorRates);
    if (maxErrorRate > 10) {
      stabilityScore -= 40;
      issues.push('Error rate spikes detected');
    }

    return {
      score: Math.max(0, stabilityScore),
      issues,
      classification: stabilityScore > 80 ? 'stable' : 
                     stabilityScore > 60 ? 'moderately_stable' : 'unstable'
    };
  }

  /**
   * Contextualize recommendations based on provided context
   */
  private contextualizeRecommendations(recommendations: any[], context: any, insights: any): any[] {
    return recommendations.map(rec => {
      const contextualizedRec = { ...rec };
      
      // Adjust priority based on business criticality
      if (context?.businessCriticality) {
        const criticalityFactor = this.contextualFactors.get('business_criticality')[context.businessCriticality];
        if (criticalityFactor) {
          contextualizedRec.adjustedPriority = this.adjustPriority(rec.priority, criticalityFactor.priorityMultiplier);
        }
      }

      // Adjust recommendations based on budget constraints
      if (context?.budget === 'low' && rec.cost === 'high') {
        contextualizedRec.alternatives = this.findLowCostAlternatives(rec);
      }

      // Add context-specific implementation notes
      contextualizedRec.contextualNotes = this.generateContextualNotes(rec, context, insights);

      return contextualizedRec;
    });
  }

  /**
   * Generate ML-based recommendations
   */
  private generateMLBasedRecommendations(classification: any, anomalies: any, analysis: JMeterAnalysis): any[] {
    const recommendations = [];

    // Recommendations based on ML classification
    if (classification.class === 'poor') {
      recommendations.push({
        title: 'ML-Identified Performance Optimization',
        priority: 'urgent',
        impact: 'high',
        effort: 'medium',
        description: `ML analysis indicates poor performance with ${classification.confidence * 100}% confidence`,
        actions: classification.recommendations || [
          'Implement comprehensive performance profiling',
          'Optimize identified bottlenecks',
          'Consider architectural improvements'
        ],
        mlInsight: true,
        confidence: classification.confidence,
        expectedImprovement: '30-50% performance improvement',
        timeToImplement: '2-4 weeks',
        cost: 'medium'
      });
    }

    // Recommendations based on anomalies
    if (anomalies.anomalies && anomalies.anomalies.length > 0) {
      const criticalAnomalies = anomalies.anomalies.filter((a: any) => a.severity === 'critical');
      if (criticalAnomalies.length > 0) {
        recommendations.push({
          title: 'Critical Anomaly Resolution',
          priority: 'urgent',
          impact: 'high',
          effort: 'high',
          description: `ML detected ${criticalAnomalies.length} critical performance anomalies`,
          actions: [
            'Investigate anomaly root causes',
            'Implement anomaly detection monitoring',
            'Create automated response procedures',
            'Enhance system resilience'
          ],
          mlInsight: true,
          anomalies: criticalAnomalies,
          expectedImprovement: 'Prevent performance degradation',
          timeToImplement: '1-2 weeks',
          cost: 'medium'
        });
      }
    }

    return recommendations;
  }

  /**
   * Prioritize recommendations based on impact, effort, and context
   */
  private prioritizeRecommendations(recommendations: any[], context: any): any[] {
    return recommendations
      .map(rec => ({
        ...rec,
        priorityScore: this.calculatePriorityScore(rec, context)
      }))
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }

  /**
   * Calculate priority score for recommendations
   */
  private calculatePriorityScore(recommendation: any, context: any): number {
    let score = 0;

    // Priority weight
    const priorityWeights = { urgent: 100, high: 75, medium: 50, low: 25 };
    score += priorityWeights[recommendation.priority as keyof typeof priorityWeights] || 0;

    // Impact weight
    const impactWeights = { high: 50, medium: 30, low: 10 };
    score += impactWeights[recommendation.impact as keyof typeof impactWeights] || 0;

    // Effort weight (inverse - lower effort = higher score)
    const effortWeights = { low: 30, medium: 20, high: 10 };
    score += effortWeights[recommendation.effort as keyof typeof effortWeights] || 0;

    // Cost consideration
    if (context?.budget === 'low' && recommendation.cost === 'high') {
      score -= 25;
    }

    // ML insight bonus
    if (recommendation.mlInsight) {
      score += 20;
    }

    return score;
  }

  /**
   * Generate implementation roadmap
   */
  private generateImplementationRoadmap(recommendations: any[]): any {
    const phases = {
      immediate: [], // 0-1 weeks
      shortTerm: [], // 1-4 weeks
      mediumTerm: [], // 1-3 months
      longTerm: []   // 3+ months
    };

    recommendations.forEach(rec => {
      const timeToImplement = rec.timeToImplement || '2 weeks';
      
      if (timeToImplement.includes('day') || timeToImplement.includes('1 week')) {
        phases.immediate.push(rec);
      } else if (timeToImplement.includes('week') && !timeToImplement.includes('month')) {
        phases.shortTerm.push(rec);
      } else if (timeToImplement.includes('month') && parseInt(timeToImplement) <= 3) {
        phases.mediumTerm.push(rec);
      } else {
        phases.longTerm.push(rec);
      }
    });

    return {
      phases,
      totalTimeline: this.calculateTotalTimeline(recommendations),
      dependencies: this.identifyDependencies(recommendations),
      milestones: this.generateMilestones(phases)
    };
  }

  /**
   * Calculate ROI estimates for recommendations
   */
  private calculateROIEstimates(recommendations: any[], analysis: JMeterAnalysis): any {
    let totalCost = 0;
    let totalBenefit = 0;

    const costEstimates = {
      low: 5000,
      medium: 25000,
      high: 100000
    };

    recommendations.forEach(rec => {
      const cost = costEstimates[rec.cost as keyof typeof costEstimates] || 10000;
      totalCost += cost;

      // Estimate benefit based on expected improvement
      const currentPerformanceCost = this.estimatePerformanceCost(analysis);
      const improvementPercent = this.parseImprovementPercent(rec.expectedImprovement);
      const benefit = currentPerformanceCost * (improvementPercent / 100);
      totalBenefit += benefit;
    });

    return {
      totalCost,
      totalBenefit,
      netBenefit: totalBenefit - totalCost,
      roi: totalCost > 0 ? ((totalBenefit - totalCost) / totalCost) * 100 : 0,
      paybackPeriod: totalBenefit > 0 ? totalCost / (totalBenefit / 12) : 'N/A', // months
      riskFactors: this.identifyROIRiskFactors(recommendations)
    };
  }

  // Helper methods
  private calculateOverallHealth(patterns: any): string {
    const scores = [
      patterns.responseTimePattern.classification,
      patterns.errorPattern.classification,
      patterns.throughputPattern.classification,
      patterns.stabilityPattern.classification
    ];

    const excellentCount = scores.filter(s => s === 'excellent').length;
    const goodCount = scores.filter(s => s === 'good').length;
    const poorCount = scores.filter(s => s === 'poor').length;

    if (excellentCount >= 3) return 'excellent';
    if (goodCount >= 2 && poorCount === 0) return 'good';
    if (poorCount >= 2) return 'poor';
    return 'fair';
  }

  private identifyCriticalIssues(patterns: any): string[] {
    const issues = [];
    
    if (patterns.responseTimePattern.classification === 'poor') {
      issues.push('Critical response time performance');
    }
    if (patterns.errorPattern.classification === 'poor') {
      issues.push('High error rate affecting reliability');
    }
    if (patterns.throughputPattern.classification === 'poor') {
      issues.push('Low throughput limiting scalability');
    }
    if (patterns.stabilityPattern.classification === 'unstable') {
      issues.push('System instability detected');
    }

    return issues;
  }

  private identifyPerformanceTrends(analysis: JMeterAnalysis): any {
    // Simplified trend analysis
    return {
      responseTime: 'stable',
      throughput: 'stable',
      errorRate: 'stable',
      overall: 'stable'
    };
  }

  private identifyResponseTimeIssues(avgResponseTime: number, trend: string, variability: string): string[] {
    const issues = [];
    
    if (avgResponseTime > 3000) issues.push('Response time exceeds acceptable limits');
    if (trend === 'degrading') issues.push('Response time is degrading over time');
    if (variability === 'high') issues.push('High response time variability');

    return issues;
  }

  private analyzeErrorDistribution(analysis: JMeterAnalysis): any {
    const errorsByEndpoint = analysis.stats?.map(stat => ({
      endpoint: stat.label,
      errors: stat.errorCount || 0,
      errorRate: stat.errorRate || 0
    })) || [];

    return {
      byEndpoint: errorsByEndpoint,
      topErrorEndpoints: errorsByEndpoint
        .sort((a, b) => b.errors - a.errors)
        .slice(0, 5)
    };
  }

  private identifyCriticalErrorEndpoints(analysis: JMeterAnalysis): any[] {
    return analysis.stats?.filter(stat => (stat.errorRate || 0) > 5) || [];
  }

  private identifyErrorPatterns(analysis: JMeterAnalysis): string[] {
    const patterns = [];
    const errorRate = (analysis.totalErrors / analysis.totalSamples) * 100;
    
    if (errorRate > 10) patterns.push('High overall error rate');
    if (errorRate > 0 && errorRate < 1) patterns.push('Sporadic errors');
    
    return patterns;
  }

  private identifyThroughputBottlenecks(analysis: JMeterAnalysis): string[] {
    const bottlenecks = [];
    const avgThroughput = analysis.stats?.reduce((sum, stat) => sum + (stat.throughput || 0), 0) / (analysis.stats?.length || 1);
    
    if (avgThroughput < 10) bottlenecks.push('Very low throughput indicates severe bottlenecks');
    if (avgThroughput < 50) bottlenecks.push('Moderate throughput limitations');

    return bottlenecks;
  }

  private analyzeScalabilityIndicators(analysis: JMeterAnalysis): any {
    return {
      userCapacity: analysis.maxConcurrentUsers || 0,
      responseTimeUnderLoad: analysis.averageResponseTime,
      errorRateUnderLoad: (analysis.totalErrors / analysis.totalSamples) * 100,
      scalabilityScore: this.calculateScalabilityScore(analysis)
    };
  }

  private calculateScalabilityScore(analysis: JMeterAnalysis): number {
    let score = 100;
    
    const errorRate = (analysis.totalErrors / analysis.totalSamples) * 100;
    if (errorRate > 5) score -= 40;
    else if (errorRate > 2) score -= 20;
    
    if (analysis.averageResponseTime > 3000) score -= 30;
    else if (analysis.averageResponseTime > 1000) score -= 15;

    return Math.max(0, score);
  }

  private adjustPriority(priority: string, multiplier: number): string {
    const priorities = ['low', 'medium', 'high', 'urgent'];
    const currentIndex = priorities.indexOf(priority);
    const newIndex = Math.min(priorities.length - 1, Math.floor(currentIndex * multiplier));
    return priorities[newIndex];
  }

  private findLowCostAlternatives(recommendation: any): any[] {
    // Simplified alternative generation
    return [
      {
        title: `Budget-friendly ${recommendation.title}`,
        description: 'Scaled-down version with lower cost',
        cost: 'low',
        impact: 'medium',
        effort: 'medium'
      }
    ];
  }

  private generateContextualNotes(recommendation: any, context: any, insights: any): string[] {
    const notes = [];
    
    if (context?.technicalConstraints?.includes('legacy_system')) {
      notes.push('Consider legacy system compatibility');
    }
    
    if (context?.timeline === 'urgent') {
      notes.push('Fast-track implementation recommended');
    }

    return notes;
  }

  private calculateOverallImpact(recommendations: any[]): string {
    const highImpactCount = recommendations.filter(r => r.impact === 'high').length;
    const totalCount = recommendations.length;
    
    if (highImpactCount / totalCount > 0.6) return 'high';
    if (highImpactCount / totalCount > 0.3) return 'medium';
    return 'low';
  }

  private calculateTotalTimeline(recommendations: any[]): string {
    // Simplified timeline calculation
    const maxWeeks = Math.max(...recommendations.map(r => {
      const timeStr = r.timeToImplement || '2 weeks';
      const weeks = parseInt(timeStr.match(/\d+/)?.[0] || '2');
      return timeStr.includes('month') ? weeks * 4 : weeks;
    }));

    return maxWeeks > 12 ? `${Math.ceil(maxWeeks / 4)} months` : `${maxWeeks} weeks`;
  }

  private identifyDependencies(recommendations: any[]): any[] {
    // Simplified dependency identification
    return recommendations.map(rec => ({
      recommendation: rec.title,
      dependencies: [],
      blockers: []
    }));
  }

  private generateMilestones(phases: any): any[] {
    const milestones = [];
    
    if (phases.immediate.length > 0) {
      milestones.push({
        name: 'Quick Wins Completed',
        timeline: '1 week',
        deliverables: phases.immediate.map((r: any) => r.title)
      });
    }

    if (phases.shortTerm.length > 0) {
      milestones.push({
        name: 'Short-term Improvements',
        timeline: '1 month',
        deliverables: phases.shortTerm.map((r: any) => r.title)
      });
    }

    return milestones;
  }

  private estimatePerformanceCost(analysis: JMeterAnalysis): number {
    // Simplified performance cost estimation
    const errorRate = (analysis.totalErrors / analysis.totalSamples) * 100;
    const responseTime = analysis.averageResponseTime;
    
    let cost = 0;
    
    // Cost of errors (lost revenue, support costs)
    cost += errorRate * 1000; // $1000 per % error rate
    
    // Cost of slow response times (user abandonment)
    if (responseTime > 3000) cost += 50000;
    else if (responseTime > 1000) cost += 20000;
    
    return cost;
  }

  private parseImprovementPercent(improvementStr: string): number {
    const match = improvementStr.match(/(\d+)/);
    return match ? parseInt(match[1]) : 20; // Default 20% improvement
  }

  private identifyROIRiskFactors(recommendations: any[]): string[] {
    const risks = [];
    
    const highEffortCount = recommendations.filter(r => r.effort === 'high').length;
    if (highEffortCount > 2) {
      risks.push('Multiple high-effort implementations may delay ROI');
    }

    const highCostCount = recommendations.filter(r => r.cost === 'high').length;
    if (highCostCount > 1) {
      risks.push('High upfront costs may impact cash flow');
    }

    return risks;
  }

  /**
   * Get recommendation history
   */
  getRecommendationHistory(limit: number = 10): any[] {
    return this.recommendationHistory
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }

  /**
   * Update knowledge base with new patterns
   */
  updateKnowledgeBase(patternKey: string, pattern: any): void {
    if (this.knowledgeBase.has(patternKey)) {
      const existing = this.knowledgeBase.get(patternKey);
      existing.patterns.push(pattern);
    } else {
      this.knowledgeBase.set(patternKey, {
        category: pattern.category || 'general',
        severity: pattern.severity || 'medium',
        patterns: [pattern]
      });
    }
  }

  /**
   * Export knowledge base for analysis
   */
  exportKnowledgeBase(): any {
    return {
      knowledgeBase: Object.fromEntries(this.knowledgeBase.entries()),
      contextualFactors: Object.fromEntries(this.contextualFactors.entries()),
      recommendationHistory: this.recommendationHistory,
      exportedAt: new Date().toISOString()
    };
  }
}

export const intelligentRecommendationEngine = new IntelligentRecommendationEngine();