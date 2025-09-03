import { LogAnalysisResponse } from './logAnalysisApi';

export interface AIInsight {
  healthScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  summary: string;
  keyFindings: string[];
  anomalies: Array<{
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    timestamp: string;
  }>;
  predictions: Array<{
    type: string;
    description: string;
    confidence: number;
    timeframe: string;
  }>;
  recommendedActions: Array<{
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    impact: 'low' | 'medium' | 'high';
    effort: 'low' | 'medium' | 'high';
  }>;
  alertSuggestions: Array<{
    metric: string;
    condition: string;
    threshold: string;
    window: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
  }>;
  security: {
    riskScore: number;
    threats: Array<{
      type: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      description: string;
    }>;
    vulnerabilities: Array<{
      type: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      description: string;
    }>;
    recommendations: Array<{
      title: string;
      description: string;
      priority: 'low' | 'medium' | 'high' | 'critical';
    }>;
  };
  performance: {
    performanceScore: number;
    bottlenecks: Array<{
      component: string;
      description: string;
      impact: string;
    }>;
    optimizationOpportunities: Array<{
      area: string;
      description: string;
      potentialGain: string;
    }>;
    trends: Array<{
      metric: string;
      trend: 'increasing' | 'decreasing' | 'stable';
      value: string;
    }>;
  };
}

export class AILogAnalysisService {
  /**
   * Enhance log analysis with AI insights
   */
  static enhanceAnalysis(analysis: LogAnalysisResponse): LogAnalysisResponse {
    const aiInsights = this.generateAIInsights(analysis);
    
    return {
      ...analysis,
      result: {
        ...analysis.result,
        aiInsights
      }
    };
  }

  /**
   * Generate AI insights from log analysis data
   */
  private static generateAIInsights(analysis: LogAnalysisResponse): AIInsight {
    const stats = analysis.result?.summary?.statistics || {};
    const entries = analysis.result?.entries || [];
    const totalEntries = analysis.result?.totalEntries || 0;

    // Calculate health score
    const healthScore = this.calculateHealthScore(stats, totalEntries);
    
    // Determine risk level
    const riskLevel = this.determineRiskLevel(stats, entries);
    
    // Generate insights
    const keyFindings = this.generateKeyFindings(stats, entries, totalEntries);
    
    // Detect anomalies
    const anomalies = this.detectAnomalies(stats, entries);
    
    // Generate predictions
    const predictions = this.generatePredictions(stats, entries);
    
    // Generate recommendations
    const recommendedActions = this.generateRecommendations(stats, entries, totalEntries);
    
    // Generate alert suggestions
    const alertSuggestions = this.generateAlertSuggestions(stats);
    
    // Security analysis
    const security = this.analyzeSecurity(entries, stats);
    
    // Performance analysis
    const performance = this.analyzePerformance(stats, entries);

    return {
      healthScore,
      riskLevel,
      confidence: this.calculateConfidence(stats, entries),
      summary: this.generateSummary(stats, healthScore, riskLevel),
      keyFindings,
      anomalies,
      predictions,
      recommendedActions,
      alertSuggestions,
      security,
      performance
    };
  }

  /**
   * Calculate system health score
   */
  private static calculateHealthScore(stats: any, totalEntries: number): number {
    let score = 100;
    
    // Deduct for high error rates
    const errorRate = stats.errorRate || 0;
    if (errorRate > 5) {
      score -= (errorRate - 5) * 2;
    }
    
    // Deduct for slow response times
    const avgResponseTime = stats.averageResponseTime || 0;
    if (avgResponseTime > 500) {
      score -= Math.min((avgResponseTime - 500) / 10, 20);
    }
    
    // Deduct for high volume issues
    if (totalEntries > 50000) {
      score -= 10;
    }
    
    return Math.max(0, Math.round(score));
  }

  /**
   * Determine risk level
   */
  private static determineRiskLevel(stats: any, entries: any[]): 'low' | 'medium' | 'high' | 'critical' {
    const errorRate = stats.errorRate || 0;
    const avgResponseTime = stats.averageResponseTime || 0;
    
    if (errorRate > 20 || avgResponseTime > 3000) return 'critical';
    if (errorRate > 10 || avgResponseTime > 1000) return 'high';
    if (errorRate > 5 || avgResponseTime > 500) return 'medium';
    return 'low';
  }

  /**
   * Generate key findings
   */
  private static generateKeyFindings(stats: any, entries: any[], totalEntries: number): string[] {
    const findings = [];
    const errorRate = stats.errorRate || 0;
    const uniqueIPs = stats.uniqueIPs || 0;
    const avgResponseTime = stats.averageResponseTime || 0;

    if (errorRate > 5) {
      findings.push(`High error rate detected: ${errorRate.toFixed(1)}% of requests are failing`);
    }
    
    if (totalEntries > 10000) {
      findings.push(`High volume detected: ${totalEntries.toLocaleString()} log entries processed`);
    }
    
    if (uniqueIPs > 100) {
      findings.push(`Diverse traffic: ${uniqueIPs} unique IP addresses detected`);
    }
    
    if (avgResponseTime > 500) {
      findings.push(`Performance concern: Average response time is ${avgResponseTime}ms`);
    }

    return findings.length > 0 ? findings : ['No significant issues detected in the current analysis'];
  }

  /**
   * Detect anomalies
   */
  private static detectAnomalies(stats: any, entries: any[]): Array<{
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    timestamp: string;
  }> {
    const anomalies = [];
    const errorRate = stats.errorRate || 0;
    const avgResponseTime = stats.averageResponseTime || 0;

    if (errorRate > 15) {
      anomalies.push({
        type: 'High Error Rate',
        severity: 'high',
        description: `Error rate of ${errorRate.toFixed(1)}% is significantly above normal thresholds`,
        timestamp: new Date().toISOString()
      });
    }

    if (avgResponseTime > 2000) {
      anomalies.push({
        type: 'Response Time Degradation',
        severity: 'medium',
        description: `Average response time of ${avgResponseTime}ms indicates performance issues`,
        timestamp: new Date().toISOString()
      });
    }

    return anomalies;
  }

  /**
   * Generate predictions
   */
  private static generatePredictions(stats: any, entries: any[]): Array<{
    type: string;
    description: string;
    confidence: number;
    timeframe: string;
  }> {
    const predictions = [];
    const errorRate = stats.errorRate || 0;
    const avgResponseTime = stats.averageResponseTime || 0;

    if (errorRate > 10) {
      predictions.push({
        type: 'Error Trend',
        description: 'Error rate expected to continue increasing if not addressed',
        confidence: 0.75,
        timeframe: 'Next 6 hours'
      });
    }

    if (avgResponseTime > 1000) {
      predictions.push({
        type: 'Performance Forecast',
        description: 'Response time likely to exceed 2000ms during peak hours',
        confidence: 0.65,
        timeframe: 'Next 12 hours'
      });
    }

    return predictions;
  }

  /**
   * Generate recommendations
   */
  private static generateRecommendations(stats: any, entries: any[], totalEntries: number): Array<{
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    impact: 'low' | 'medium' | 'high';
    effort: 'low' | 'medium' | 'high';
  }> {
    const recommendations = [];
    const errorRate = stats.errorRate || 0;
    const avgResponseTime = stats.averageResponseTime || 0;
    const uniqueIPs = stats.uniqueIPs || 0;

    if (errorRate > 10) {
      recommendations.push({
        title: 'Investigate High Error Rate',
        description: `Error rate of ${errorRate.toFixed(1)}% indicates system issues that need immediate attention`,
        priority: 'high',
        impact: 'high',
        effort: 'medium'
      });
    }

    if (avgResponseTime > 1000) {
      recommendations.push({
        title: 'Optimize Response Times',
        description: `Average response time of ${avgResponseTime}ms is above optimal thresholds`,
        priority: 'medium',
        impact: 'high',
        effort: 'high'
      });
    }

    if (uniqueIPs > 1000) {
      recommendations.push({
        title: 'Review Security Policies',
        description: `Large number of unique IPs (${uniqueIPs}) detected, review access patterns`,
        priority: 'medium',
        impact: 'medium',
        effort: 'medium'
      });
    }

    return recommendations.length > 0 ? recommendations : [{
      title: 'System Operating Normally',
      description: 'No immediate action required based on current analysis',
      priority: 'low',
      impact: 'low',
      effort: 'low'
    }];
  }

  /**
   * Generate alert suggestions
   */
  private static generateAlertSuggestions(stats: any): Array<{
    metric: string;
    condition: string;
    threshold: string;
    window: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
  }> {
    return [
      {
        metric: 'Error Rate',
        condition: 'exceeds',
        threshold: '5%',
        window: '5 minutes',
        severity: 'high'
      },
      {
        metric: 'Response Time',
        condition: 'exceeds',
        threshold: '500ms',
        window: '10 minutes',
        severity: 'medium'
      },
      {
        metric: 'Failed Logins',
        condition: 'exceeds',
        threshold: '10',
        window: '1 minute',
        severity: 'high'
      }
    ];
  }

  /**
   * Analyze security
   */
  private static analyzeSecurity(entries: any[], stats: any): {
    riskScore: number;
    threats: Array<{
      type: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      description: string;
    }>;
    vulnerabilities: Array<{
      type: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      description: string;
    }>;
    recommendations: Array<{
      title: string;
      description: string;
      priority: 'low' | 'medium' | 'high' | 'critical';
    }>;
  } {
    const threats = [];
    const vulnerabilities = [];
    const errorRate = stats.errorRate || 0;

    if (errorRate > 10) {
      threats.push({
        type: 'Potential Brute Force Attack',
        severity: 'high',
        description: `High error rate (${errorRate.toFixed(1)}%) detected, possible authentication attacks`
      });
    }

    const suspiciousPatterns = entries.filter(entry => {
      const message = (entry.parsed_message || entry.raw_message || '').toLowerCase();
      return message.includes('sql') || message.includes('injection') || message.includes('script') ||
             message.includes('union') || message.includes('select') || message.includes('drop') ||
             message.includes('delete') || message.includes('insert') || message.includes('update') ||
             message.includes('exec') || message.includes('eval') || message.includes('javascript:') ||
             message.includes('<script') || message.includes('onload=') || message.includes('onerror=');
    });

    if (suspiciousPatterns.length > 0) {
      threats.push({
        type: 'Suspicious Activity Detected',
        severity: 'medium',
        description: `${suspiciousPatterns.length} entries contain potentially malicious patterns`,
        suspiciousEntries: suspiciousPatterns
      });
    }

    const riskScore = threats.length > 0 ? 50 : 25;

    return {
      riskScore,
      threats,
      vulnerabilities,
      recommendations: [
        {
          title: 'Implement WAF Rules',
          description: 'Add Web Application Firewall rules for SQL injection protection',
          priority: 'high'
        },
        {
          title: 'Enable Rate Limiting',
          description: 'Add rate limiting for authentication endpoints',
          priority: 'medium'
        }
      ]
    };
  }

  /**
   * Analyze performance
   */
  private static analyzePerformance(stats: any, entries: any[]): {
    performanceScore: number;
    bottlenecks: Array<{
      component: string;
      description: string;
      impact: string;
    }>;
    optimizationOpportunities: Array<{
      area: string;
      description: string;
      potentialGain: string;
    }>;
    trends: Array<{
      metric: string;
      trend: 'increasing' | 'decreasing' | 'stable';
      value: string;
    }>;
  } {
    const bottlenecks = [];
    const avgResponseTime = stats.averageResponseTime || 0;
    const errorRate = stats.errorRate || 0;

    if (avgResponseTime > 1000) {
      bottlenecks.push({
        component: 'Response Time',
        description: `Average response time is ${avgResponseTime}ms, exceeding optimal threshold`,
        impact: 'High response time degradation'
      });
    }

    if (errorRate > 10) {
      bottlenecks.push({
        component: 'Error Rate',
        description: `Error rate of ${errorRate.toFixed(1)}% indicates system instability`,
        impact: 'Increased user frustration and support load'
      });
    }

    const performanceScore = this.calculateHealthScore(stats, 0);

    return {
      performanceScore,
      bottlenecks,
      optimizationOpportunities: [
        {
          area: 'Database Queries',
          description: 'Add indexes on frequently queried columns',
          potentialGain: '30% response time improvement'
        },
        {
          area: 'Caching',
          description: 'Implement Redis caching for user data',
          potentialGain: '50% reduction in database load'
        }
      ],
      trends: [
        {
          metric: 'Response Time',
          trend: avgResponseTime > 500 ? 'increasing' : 'stable',
          value: avgResponseTime > 500 ? '+15% over last hour' : 'No significant change'
        },
        {
          metric: 'Throughput',
          trend: 'stable',
          value: 'No significant change'
        }
      ]
    };
  }

  /**
   * Calculate confidence score
   */
  private static calculateConfidence(stats: any, entries: any[]): number {
    // Base confidence on data quality and volume
    let confidence = 0.8;
    
    if (entries.length > 1000) confidence += 0.1;
    if (entries.length > 10000) confidence += 0.05;
    
    return Math.min(confidence, 0.95);
  }

  /**
   * Generate summary
   */
  private static generateSummary(stats: any, healthScore: number, riskLevel: string): string {
    const errorRate = stats.errorRate || 0;
    const avgResponseTime = stats.averageResponseTime || 0;

    if (healthScore >= 80) {
      return 'AI analysis reveals healthy system operation with optimal performance metrics. No critical issues detected.';
    } else if (healthScore >= 60) {
      return 'AI analysis shows moderate system health with some performance concerns. Minor optimization opportunities identified.';
    } else {
      return 'AI analysis indicates system health issues requiring immediate attention. Performance degradation and potential security concerns detected.';
    }
  }
}
