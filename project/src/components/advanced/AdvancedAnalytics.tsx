import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, Target, Zap, AlertCircle, CheckCircle, BarChart3, PieChart, Activity, Clock, AlertTriangle } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart as RechartsPieChart, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ScatterChart, Scatter } from 'recharts';
import { JMeterAnalysis } from '../../types';

interface AdvancedAnalyticsProps {
  jmeterAnalysis: JMeterAnalysis | null;
}

interface PredictiveInsight {
  type: 'performance' | 'capacity' | 'reliability' | 'optimization';
  title: string;
  description: string;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
  recommendation: string;
  metrics?: Record<string, number>;
}

interface AnomalyDetection {
  timestamp: number;
  metric: string;
  value: number;
  expected: number;
  severity: 'high' | 'medium' | 'low';
  description: string;
}

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

export const AdvancedAnalytics: React.FC<AdvancedAnalyticsProps> = ({ jmeterAnalysis }) => {
  const [selectedAnalysis, setSelectedAnalysis] = useState<string>('predictive');

  if (!jmeterAnalysis) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Data Available</h2>
          <p className="text-gray-600">Upload JMeter test results to view advanced analytics.</p>
        </div>
      </div>
    );
  }

  // Advanced Analytics Calculations
  const advancedMetrics = useMemo(() => {
    if (!jmeterAnalysis || !jmeterAnalysis.results || jmeterAnalysis.results.length === 0) return null;
    
    const results = jmeterAnalysis.results;

    // Performance Trend Analysis
    const timeWindows = 10;
    const windowSize = Math.floor(results.length / timeWindows);
    const trendData = [];
    
    for (let i = 0; i < timeWindows; i++) {
      const start = i * windowSize;
      const end = Math.min(start + windowSize, results.length);
      const windowResults = results.slice(start, end);
      
      if (windowResults.length > 0) {
        const avgResponseTime = windowResults.reduce((acc, r) => acc + r.elapsed, 0) / windowResults.length;
        const errorRate = (windowResults.filter(r => !r.success).length / windowResults.length) * 100;
        const throughput = windowResults.length / ((windowResults[windowResults.length - 1].timeStamp - windowResults[0].timeStamp) / 1000);
        
        trendData.push({
          window: i + 1,
          responseTime: avgResponseTime,
          errorRate,
          throughput: throughput || 0,
          timestamp: windowResults[0].timeStamp
        });
      }
    }

    // Correlation Analysis
    const correlationData = results.map(r => ({
      responseTime: r.elapsed,
      bytes: r.bytes / 1024, // KB
      threads: r.allThreads || 1,
      success: r.success ? 1 : 0
    }));

    // Capacity Planning
    const maxThroughput = Math.max(...trendData.map(t => t.throughput));
    const avgResponseTime = results.reduce((acc, r) => acc + r.elapsed, 0) / results.length;
    const p95ResponseTime = jmeterAnalysis.stats?.[0]?.percentile95 || 0;
    
    // Bottleneck Detection
    const bottlenecks = [];
    if (avgResponseTime > 1000) bottlenecks.push('High Response Time');
    if (p95ResponseTime > 2000) bottlenecks.push('P95 Latency');
    if (maxThroughput < 50) bottlenecks.push('Low Throughput');

    return {
      trendData,
      correlationData,
      maxThroughput,
      avgResponseTime,
      bottlenecks,
      capacityUtilization: Math.min((maxThroughput / 200) * 100, 100) // Assuming 200 req/s max capacity
    };
  }, [jmeterAnalysis]);

  // Predictive Insights
  const predictiveInsights = useMemo((): PredictiveInsight[] => {
    if (!advancedMetrics) return [];

    const insights: PredictiveInsight[] = [];

    // Performance Prediction
    const trend = advancedMetrics.trendData;
    if (trend.length >= 3) {
      const recentTrend = trend.slice(-3);
      const responseTimeTrend = recentTrend.map(t => t.responseTime);
      const isIncreasing = responseTimeTrend[2] > responseTimeTrend[0];
      
      if (isIncreasing) {
        insights.push({
          type: 'performance',
          title: 'Performance Degradation Predicted',
          description: 'Response times show an upward trend that may continue',
          confidence: 78,
          impact: 'high',
          recommendation: 'Consider scaling resources or optimizing slow endpoints',
          metrics: { 'Trend Slope': (responseTimeTrend[2] - responseTimeTrend[0]) / 2 }
        });
      }
    }

    // Capacity Planning
    if (advancedMetrics.capacityUtilization > 70) {
      insights.push({
        type: 'capacity',
        title: 'Capacity Threshold Approaching',
        description: 'System is operating at high capacity utilization',
        confidence: 85,
        impact: 'medium',
        recommendation: 'Plan for horizontal scaling within the next sprint',
        metrics: { 'Utilization': advancedMetrics.capacityUtilization }
      });
    }

    // Reliability Analysis
    if (jmeterAnalysis?.results) {
      const results = jmeterAnalysis.results;
      const errorRate = ((results.length - results.filter(r => r.success).length) / results.length) * 100;
      if (errorRate > 1) {
        insights.push({
          type: 'reliability',
          title: 'Reliability Risk Detected',
          description: 'Error rate exceeds acceptable thresholds',
          confidence: 92,
          impact: 'high',
          recommendation: 'Implement circuit breakers and improve error handling',
          metrics: { 'Error Rate': errorRate }
        });
      }
    }

    // Optimization Opportunities
    if (advancedMetrics.bottlenecks.length > 0) {
      insights.push({
        type: 'optimization',
        title: 'Performance Bottlenecks Identified',
        description: `${advancedMetrics.bottlenecks.length} bottlenecks detected`,
        confidence: 88,
        impact: 'medium',
        recommendation: 'Focus optimization efforts on identified bottlenecks',
        metrics: { 'Bottlenecks': advancedMetrics.bottlenecks.length }
      });
    }

    return insights;
  }, [advancedMetrics, jmeterAnalysis]);

  // Anomaly Detection
  const anomalies = useMemo((): AnomalyDetection[] => {
    if (!jmeterAnalysis?.results || jmeterAnalysis.results.length < 10) return [];

    const results = jmeterAnalysis.results;
    const anomalies: AnomalyDetection[] = [];
    const windowSize = 10;

    for (let i = windowSize; i < results.length; i++) {
      const window = results.slice(i - windowSize, i);
      const current = results[i];
      
      const avgResponseTime = window.reduce((acc, r) => acc + r.elapsed, 0) / window.length;
      const stdDev = Math.sqrt(window.reduce((acc, r) => acc + Math.pow(r.elapsed - avgResponseTime, 2), 0) / window.length);
      
      const threshold = avgResponseTime + (2 * stdDev); // 2 standard deviations
      
      if (current.elapsed > threshold) {
        anomalies.push({
          timestamp: current.timeStamp,
          metric: 'Response Time',
          value: current.elapsed,
          expected: avgResponseTime,
          severity: current.elapsed > threshold * 1.5 ? 'high' : 'medium',
          description: `Response time spike: ${current.elapsed}ms vs expected ${avgResponseTime.toFixed(0)}ms`
        });
      }
    }

    return anomalies.slice(-20); // Keep last 20 anomalies
  }, [jmeterAnalysis]);

  if (!advancedMetrics) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 text-center">
        <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Advanced Analytics</h2>
        <p className="text-gray-600">Upload performance data to see advanced insights</p>
      </div>
    );
  }

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'performance': return <TrendingUp className="w-5 h-5" />;
      case 'capacity': return <BarChart3 className="w-5 h-5" />;
      case 'reliability': return <CheckCircle className="w-5 h-5" />;
      case 'optimization': return <Zap className="w-5 h-5" />;
      default: return <Brain className="w-5 h-5" />;
    }
  };

  const getInsightColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'from-red-400 to-red-600';
      case 'medium': return 'from-yellow-400 to-yellow-600';
      case 'low': return 'from-green-400 to-green-600';
      default: return 'from-blue-400 to-blue-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Advanced Analytics
            </h1>
            <p className="text-gray-600">AI-powered insights and predictive analysis</p>
          </div>
        </div>

        {/* Analysis Type Selector */}
        <div className="flex gap-2 overflow-x-auto">
          {[
            { id: 'predictive', name: 'Predictive Insights', icon: Brain },
            { id: 'trends', name: 'Performance Trends', icon: TrendingUp },
            { id: 'correlations', name: 'Correlations', icon: Target },
            { id: 'anomalies', name: 'Anomaly Detection', icon: AlertTriangle }
          ].map((type) => {
            const Icon = type.icon;
            return (
              <button
                key={type.id}
                onClick={() => setSelectedAnalysis(type.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                  selectedAnalysis === type.id
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium whitespace-nowrap">{type.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Analysis Content */}
      <motion.div
        key={selectedAnalysis}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {selectedAnalysis === 'predictive' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {predictiveInsights.map((insight, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg p-6 border border-gray-100"
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 bg-gradient-to-r ${getInsightColor(insight.impact)} rounded-lg`}>
                    {getInsightIcon(insight.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{insight.title}</h3>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                        {insight.confidence}% confidence
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-3">{insight.description}</p>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                      <p className="text-blue-800 text-sm font-medium">Recommendation:</p>
                      <p className="text-blue-700 text-sm">{insight.recommendation}</p>
                    </div>
                    {insight.metrics && (
                      <div className="flex gap-4">
                        {Object.entries(insight.metrics).map(([key, value]) => (
                          <div key={key} className="text-center">
                            <p className="text-xs text-gray-500">{key}</p>
                            <p className="font-semibold text-gray-900">{value.toFixed(1)}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {selectedAnalysis === 'trends' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Trend Analysis</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={advancedMetrics.trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="window" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="responseTime" stroke="#3b82f6" strokeWidth={3} name="Response Time (ms)" />
                  <Line yAxisId="right" type="monotone" dataKey="throughput" stroke="#10b981" strokeWidth={3} name="Throughput (req/s)" />
                  <Line yAxisId="right" type="monotone" dataKey="errorRate" stroke="#ef4444" strokeWidth={3} name="Error Rate (%)" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900">Capacity Utilization</h4>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">{advancedMetrics.capacityUtilization.toFixed(1)}%</p>
                  <p className="text-sm text-gray-500">Current utilization</p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-r from-green-400 to-green-600 rounded-lg">
                    <Activity className="w-5 h-5 text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900">Max Throughput</h4>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">{advancedMetrics.maxThroughput.toFixed(1)}</p>
                  <p className="text-sm text-gray-500">req/sec</p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-r from-red-400 to-red-600 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900">Bottlenecks</h4>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-red-600">{advancedMetrics.bottlenecks.length}</p>
                  <p className="text-sm text-gray-500">identified</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedAnalysis === 'correlations' && (
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Correlations</h3>
            <ResponsiveContainer width="100%" height={400}>
              <ScatterChart data={advancedMetrics.correlationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="bytes" name="Response Size (KB)" />
                <YAxis dataKey="responseTime" name="Response Time (ms)" />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter name="Requests" fill="#3b82f6" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        )}

        {selectedAnalysis === 'anomalies' && (
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Anomaly Detection</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {anomalies.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                  <p className="text-gray-600">No anomalies detected in the current dataset</p>
                </div>
              ) : (
                anomalies.map((anomaly, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 rounded-lg border-l-4 ${
                      anomaly.severity === 'high' 
                        ? 'bg-red-50 border-red-500'
                        : 'bg-yellow-50 border-yellow-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={`font-medium ${
                          anomaly.severity === 'high' ? 'text-red-800' : 'text-yellow-800'
                        }`}>
                          {anomaly.description}
                        </p>
                        <p className={`text-sm ${
                          anomaly.severity === 'high' ? 'text-red-600' : 'text-yellow-600'
                        }`}>
                          Deviation: {((anomaly.value - anomaly.expected) / anomaly.expected * 100).toFixed(1)}%
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          anomaly.severity === 'high' 
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {anomaly.severity} severity
                        </span>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(anomaly.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};