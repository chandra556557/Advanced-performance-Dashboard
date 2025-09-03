import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Lightbulb, 
  TrendingUp, 
  AlertTriangle, 
  Target, 
  Zap,
  Shield,
  Activity,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { calculatePerformanceScore, detectBottlenecks } from '../utils/performanceScoring';

interface AIInsightsProps {
  results?: JMeterResult[];
  stats?: AggregateStats[];
  logAnalysis?: LogAnalysis | null;
}

interface Insight {
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  description: string;
  recommendation?: string;
  metric?: string;
  icon: React.ReactNode;
}

export const AIInsights: React.FC<AIInsightsProps> = ({ results, stats, logAnalysis }) => {
  const generatePerformanceInsights = (): Insight[] => {
    if (!results || !stats || results.length === 0) return [];

    const insights: Insight[] = [];
    const totalRequests = results.length;
    const errorRate = ((totalRequests - results.filter(r => r.success).length) / totalRequests) * 100;
    const avgResponseTime = results.reduce((acc, curr) => acc + curr.elapsed, 0) / totalRequests;
    const p95ResponseTime = stats[0]?.percentile95 || 0;
    const throughput = stats[0]?.throughput || 0;

    // Performance Score Analysis
    let performanceScore = 100;
    if (errorRate > 1) performanceScore -= Math.min(errorRate * 10, 40);
    if (avgResponseTime > 1000) performanceScore -= Math.min((avgResponseTime - 1000) / 100, 30);
    if (p95ResponseTime > 2000) performanceScore -= Math.min((p95ResponseTime - 2000) / 200, 20);

    if (performanceScore >= 85) {
      insights.push({
        type: 'success',
        title: 'Excellent Performance',
        description: `Your application shows excellent performance with a score of ${performanceScore.toFixed(0)}/100`,
        recommendation: 'Maintain current optimization strategies and monitor for any degradation.',
        metric: `${performanceScore.toFixed(0)}/100`,
        icon: <CheckCircle className="w-5 h-5" />
      });
    } else if (performanceScore >= 70) {
      insights.push({
        type: 'warning',
        title: 'Good Performance with Room for Improvement',
        description: `Performance score: ${performanceScore.toFixed(0)}/100. Some optimization opportunities exist.`,
        recommendation: 'Focus on reducing response times and error rates for better user experience.',
        metric: `${performanceScore.toFixed(0)}/100`,
        icon: <TrendingUp className="w-5 h-5" />
      });
    } else {
      insights.push({
        type: 'error',
        title: 'Performance Issues Detected',
        description: `Critical performance issues found. Score: ${performanceScore.toFixed(0)}/100`,
        recommendation: 'Immediate optimization required. Review error patterns and response times.',
        metric: `${performanceScore.toFixed(0)}/100`,
        icon: <TrendingDown className="w-5 h-5" />
      });
    }

    // Error Rate Analysis
    if (errorRate === 0) {
      insights.push({
        type: 'success',
        title: 'Zero Error Rate',
        description: 'Perfect reliability - no errors detected in your test run.',
        recommendation: 'Excellent! Consider stress testing to find breaking points.',
        metric: '0%',
        icon: <CheckCircle className="w-5 h-5" />
      });
    } else if (errorRate < 1) {
      insights.push({
        type: 'info',
        title: 'Low Error Rate',
        description: 'Very good error rate within acceptable limits.',
        metric: `${errorRate.toFixed(2)}%`,
        icon: <CheckCircle className="w-5 h-5" />
      });
    } else if (errorRate < 5) {
      insights.push({
        type: 'warning',
        title: 'Moderate Error Rate',
        description: 'Error rate is elevated and should be investigated.',
        recommendation: 'Review error patterns and implement retry mechanisms where appropriate.',
        metric: `${errorRate.toFixed(2)}%`,
        icon: <AlertTriangle className="w-5 h-5" />
      });
    } else {
      insights.push({
        type: 'error',
        title: 'High Error Rate',
        description: 'Critical error rate detected - immediate attention required.',
        recommendation: 'Investigate root causes immediately. Check server capacity and error logs.',
        metric: `${errorRate.toFixed(2)}%`,
        icon: <AlertTriangle className="w-5 h-5" />
      });
    }

    // Response Time Analysis
    if (avgResponseTime < 200) {
      insights.push({
        type: 'success',
        title: 'Excellent Response Times',
        description: 'Response times are excellent for optimal user experience.',
        metric: `${avgResponseTime.toFixed(0)}ms avg`,
        icon: <Zap className="w-5 h-5" />
      });
    } else if (avgResponseTime < 1000) {
      insights.push({
        type: 'info',
        title: 'Good Response Times',
        description: 'Response times are within acceptable range.',
        metric: `${avgResponseTime.toFixed(0)}ms avg`,
        icon: <Clock className="w-5 h-5" />
      });
    } else if (avgResponseTime < 3000) {
      insights.push({
        type: 'warning',
        title: 'Slow Response Times',
        description: 'Response times may impact user experience.',
        recommendation: 'Consider caching, database optimization, or scaling resources.',
        metric: `${avgResponseTime.toFixed(0)}ms avg`,
        icon: <Clock className="w-5 h-5" />
      });
    } else {
      insights.push({
        type: 'error',
        title: 'Very Slow Response Times',
        description: 'Response times are critically slow.',
        recommendation: 'Urgent optimization needed. Check for bottlenecks and resource constraints.',
        metric: `${avgResponseTime.toFixed(0)}ms avg`,
        icon: <Clock className="w-5 h-5" />
      });
    }

    // Throughput Analysis
    if (throughput > 100) {
      insights.push({
        type: 'success',
        title: 'High Throughput',
        description: 'Excellent request handling capacity.',
        metric: `${throughput.toFixed(1)} req/sec`,
        icon: <Activity className="w-5 h-5" />
      });
    } else if (throughput > 50) {
      insights.push({
        type: 'info',
        title: 'Moderate Throughput',
        description: 'Good throughput for most applications.',
        metric: `${throughput.toFixed(1)} req/sec`,
        icon: <Activity className="w-5 h-5" />
      });
    } else {
      insights.push({
        type: 'warning',
        title: 'Low Throughput',
        description: 'Throughput may be insufficient for high-load scenarios.',
        recommendation: 'Consider horizontal scaling or performance optimization.',
        metric: `${throughput.toFixed(1)} req/sec`,
        icon: <Activity className="w-5 h-5" />
      });
    }

    return insights;
  };

  const generateLogInsights = (): Insight[] => {
    if (!logAnalysis) return [];

    const insights: Insight[] = [];
    const { entries, errorCount, warningCount } = logAnalysis;
    const totalEntries = entries.length;
    const errorRate = (errorCount / totalEntries) * 100;
    const warningRate = (warningCount / totalEntries) * 100;

    // Log Health Analysis
    if (errorCount === 0) {
      insights.push({
        type: 'success',
        title: 'Clean Log Analysis',
        description: 'No errors detected in your application logs.',
        recommendation: 'Excellent application stability. Continue monitoring.',
        metric: '0 errors',
        icon: <CheckCircle className="w-5 h-5" />
      });
    } else if (errorRate < 1) {
      insights.push({
        type: 'info',
        title: 'Low Error Rate in Logs',
        description: 'Minimal errors detected - within normal range.',
        metric: `${errorCount} errors (${errorRate.toFixed(1)}%)`,
        icon: <CheckCircle className="w-5 h-5" />
      });
    } else if (errorRate < 5) {
      insights.push({
        type: 'warning',
        title: 'Moderate Error Activity',
        description: 'Some errors detected that warrant investigation.',
        recommendation: 'Review error patterns and implement preventive measures.',
        metric: `${errorCount} errors (${errorRate.toFixed(1)}%)`,
        icon: <AlertTriangle className="w-5 h-5" />
      });
    } else {
      insights.push({
        type: 'error',
        title: 'High Error Activity',
        description: 'Significant error activity detected in logs.',
        recommendation: 'Immediate investigation required. Check for systemic issues.',
        metric: `${errorCount} errors (${errorRate.toFixed(1)}%)`,
        icon: <AlertTriangle className="w-5 h-5" />
      });
    }

    // Warning Analysis
    if (warningCount > 0) {
      if (warningRate > 10) {
        insights.push({
          type: 'warning',
          title: 'High Warning Activity',
          description: 'Elevated warning levels may indicate potential issues.',
          recommendation: 'Review warnings to prevent them from becoming errors.',
          metric: `${warningCount} warnings (${warningRate.toFixed(1)}%)`,
          icon: <AlertTriangle className="w-5 h-5" />
        });
      } else {
        insights.push({
          type: 'info',
          title: 'Normal Warning Activity',
          description: 'Warning levels are within expected range.',
          metric: `${warningCount} warnings (${warningRate.toFixed(1)}%)`,
          icon: <AlertTriangle className="w-5 h-5" />
        });
      }
    }

    // Source Distribution Analysis
    const sources = Object.keys(logAnalysis.sourceDistribution);
    if (sources.length > 10) {
      insights.push({
        type: 'info',
        title: 'Complex Application Architecture',
        description: `Detected ${sources.length} different log sources.`,
        recommendation: 'Consider log aggregation strategies for better monitoring.',
        metric: `${sources.length} sources`,
        icon: <Target className="w-5 h-5" />
      });
    }

    return insights;
  };

  const allInsights = [
    ...generatePerformanceInsights(),
    ...generateLogInsights()
  ];

  if (allInsights.length === 0) {
    return null;
  }

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-50 border-green-200 text-green-800';
      case 'warning': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'error': return 'bg-red-50 border-red-200 text-red-800';
      default: return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'success': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'error': return 'text-red-600';
      default: return 'text-blue-600';
    }
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl shadow-lg p-6 border border-purple-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">AI Performance Insights</h2>
          <p className="text-sm text-gray-600">Intelligent analysis and recommendations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allInsights.map((insight, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border-2 transition-all duration-200 hover:shadow-md ${getInsightColor(insight.type)}`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-1 rounded ${getIconColor(insight.type)}`}>
                {insight.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-sm">{insight.title}</h3>
                  {insight.metric && (
                    <span className="text-xs font-mono bg-white bg-opacity-50 px-2 py-1 rounded">
                      {insight.metric}
                    </span>
                  )}
                </div>
                <p className="text-xs mb-2 opacity-90">{insight.description}</p>
                {insight.recommendation && (
                  <div className="text-xs bg-white bg-opacity-30 p-2 rounded border-l-2 border-current">
                    <strong>Recommendation:</strong> {insight.recommendation}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};