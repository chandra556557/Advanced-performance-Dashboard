import React, { useState, useMemo, useCallback } from 'react';
import { 
  GitCompare, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  BarChart3,
  Clock,
  Zap,
  AlertTriangle,
  Users,
  Target,
  Plus,
  X,
  Calendar
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { JMeterAnalysis } from '../types';
import { calculatePerformanceScore } from '../utils/performanceScoring';

interface TestComparisonProps {
  tests: Array<{
    id: string;
    name: string;
    date: Date;
    analysis: JMeterAnalysis;
  }>;
  onAddTest: () => void;
  onRemoveTest: (id: string) => void;
}

interface ComparisonMetric {
  name: string;
  values: Array<{
    testName: string;
    value: number;
    change?: number;
    changeType?: 'improvement' | 'degradation' | 'neutral';
  }>;
  unit: string;
  higherIsBetter: boolean;
}

const TestComparison: React.FC<TestComparisonProps> = ({ tests, onAddTest, onRemoveTest }) => {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([
    'responseTime',
    'throughput',
    'errorRate',
    'performanceScore'
  ]);

  // Helper function to calculate throughput
  const calculateAverageThroughput = useCallback((analysis: JMeterAnalysis) => {
    if (!analysis.stats || analysis.stats.length === 0) return 0;
    const totalThroughput = analysis.stats.reduce((sum, stat) => sum + (stat.throughput || 0), 0);
    return Math.round((totalThroughput / analysis.stats.length) * 10) / 10;
  }, []);

  // Helper function to calculate error rate
  const calculateErrorRate = useCallback((analysis: JMeterAnalysis) => {
    if (analysis.totalSamples === 0) return 0;
    return Math.round((analysis.totalErrors / analysis.totalSamples * 100) * 100) / 100;
  }, []);

  const comparisonData = useMemo(() => {
    if (tests.length === 0) return [];

    // Define metric extractors for better maintainability
    const metricExtractors = {
      responseTime: (test: any) => Math.round(test.analysis.averageResponseTime || 0),
      throughput: (test: any) => calculateAverageThroughput(test.analysis),
      errorRate: (test: any) => calculateErrorRate(test.analysis),
      totalSamples: (test: any) => test.analysis.totalSamples || 0,
      performanceScore: (test: any) => calculatePerformanceScore(test.analysis).overall,
      concurrentUsers: (test: any) => test.analysis.maxConcurrentUsers || 0
    };

    // Define metrics configuration
    const metricsConfig = [
      { key: 'responseTime', name: 'Average Response Time', unit: 'ms', higherIsBetter: false },
      { key: 'throughput', name: 'Throughput', unit: 'req/s', higherIsBetter: true },
      { key: 'errorRate', name: 'Error Rate', unit: '%', higherIsBetter: false },
      { key: 'totalSamples', name: 'Total Samples', unit: '', higherIsBetter: true },
      { key: 'performanceScore', name: 'Performance Score', unit: '/100', higherIsBetter: true },
      { key: 'concurrentUsers', name: 'Max Concurrent Users', unit: '', higherIsBetter: true }
    ];

    // Generate metrics data
    const metrics: ComparisonMetric[] = metricsConfig.map(config => ({
      name: config.name,
      values: tests.map(test => ({
        testName: test.name,
        value: metricExtractors[config.key as keyof typeof metricExtractors](test)
      })),
      unit: config.unit,
      higherIsBetter: config.higherIsBetter
    }));

    // Calculate changes compared to first test
    if (tests.length > 1) {
      metrics.forEach(metric => {
        const baseValue = metric.values[0].value;
        metric.values.forEach((value, index) => {
          if (index > 0) {
            const change = ((value.value - baseValue) / baseValue) * 100;
            value.change = Math.round(change * 10) / 10;
            
            if (Math.abs(change) < 5) {
              value.changeType = 'neutral';
            } else if (metric.higherIsBetter) {
              value.changeType = change > 0 ? 'improvement' : 'degradation';
            } else {
              value.changeType = change < 0 ? 'improvement' : 'degradation';
            }
          }
        });
      });
    }

    return metrics;
  }, [tests]);

  const chartData = useMemo(() => {
    if (tests.length === 0) return [];
    
    return tests.map(test => ({
      name: test.name,
      responseTime: Math.round(test.analysis.averageResponseTime || 0),
      throughput: calculateAverageThroughput(test.analysis),
      errorRate: calculateErrorRate(test.analysis),
      performanceScore: calculatePerformanceScore(test.analysis).overall,
      date: test.date.toLocaleDateString()
    }));
  }, [tests, calculateAverageThroughput, calculateErrorRate]);

  const getChangeIcon = (changeType?: string) => {
    switch (changeType) {
      case 'improvement':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'degradation':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  const getChangeColor = (changeType?: string) => {
    switch (changeType) {
      case 'improvement':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      case 'degradation':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const MetricCard: React.FC<{ metric: ComparisonMetric }> = ({ metric }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{metric.name}</h3>
      <div className="space-y-3">
        {metric.values.map((value, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center">
              <span className="font-medium text-gray-900 dark:text-white">{value.testName}</span>
              {value.change !== undefined && (
                <div className="ml-3 flex items-center">
                  {getChangeIcon(value.changeType)}
                  <span className={`ml-1 text-sm px-2 py-1 rounded-full ${getChangeColor(value.changeType)}`}>
                    {value.change > 0 ? '+' : ''}{value.change}%
                  </span>
                </div>
              )}
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {value.value.toLocaleString()}{metric.unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  if (tests.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
        <GitCompare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Tests to Compare</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Upload multiple test results to compare their performance metrics and identify trends.
        </p>
        <button
          onClick={onAddTest}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mx-auto"
        >
          <Plus className="w-5 h-5" />
          Add Test Results
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-3 bg-gradient-to-r from-purple-400 to-pink-500 rounded-lg mr-4">
              <GitCompare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Test Comparison</h2>
              <p className="text-gray-600 dark:text-gray-300">
                Comparing {tests.length} test{tests.length !== 1 ? 's' : ''} • 
                Baseline: {tests[0]?.name}
              </p>
            </div>
          </div>
          
          <button
            onClick={onAddTest}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Test
          </button>
        </div>
      </div>

      {/* Test List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Test Results</h3>
        <div className="space-y-3">
          {tests.map((test, index) => (
            <div key={test.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-3 ${index === 0 ? 'bg-blue-500' : 'bg-gray-400'}`} />
                <div>
                  <span className="font-medium text-gray-900 dark:text-white">{test.name}</span>
                  {index === 0 && (
                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 text-xs rounded-full">
                      Baseline
                    </span>
                  )}
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mt-1">
                    <Calendar className="w-4 h-4 mr-1" />
                    {test.date.toLocaleDateString()} • {test.analysis.totalSamples.toLocaleString()} samples
                  </div>
                </div>
              </div>
              
              {tests.length > 1 && (
                <button
                  onClick={() => onRemoveTest(test.id)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Comparison Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Metrics Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Performance Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis dataKey="name" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip />
              <Legend />
              <Bar dataKey="performanceScore" fill="#3B82F6" name="Performance Score" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Response Time Trend */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Response Time Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis dataKey="name" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip formatter={(value: number) => [`${value}ms`, 'Response Time']} />
              <Line 
                type="monotone" 
                dataKey="responseTime" 
                stroke="#EF4444" 
                strokeWidth={3}
                dot={{ fill: '#EF4444', strokeWidth: 2, r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Metrics Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {comparisonData.map((metric, index) => (
          <MetricCard key={index} metric={metric} />
        ))}
      </div>

      {/* Summary Insights */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Comparison Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-green-600 dark:text-green-400 mb-2">Improvements</h4>
            <div className="space-y-2">
              {comparisonData.map(metric => 
                metric.values.filter(v => v.changeType === 'improvement').map((value, idx) => (
                  <div key={`${metric.name}-${idx}`} className="flex items-center text-sm">
                    <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {metric.name} improved by {Math.abs(value.change || 0)}% in {value.testName}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-red-600 dark:text-red-400 mb-2">Regressions</h4>
            <div className="space-y-2">
              {comparisonData.map(metric => 
                metric.values.filter(v => v.changeType === 'degradation').map((value, idx) => (
                  <div key={`${metric.name}-${idx}`} className="flex items-center text-sm">
                    <TrendingDown className="w-4 h-4 text-red-500 mr-2" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {metric.name} degraded by {Math.abs(value.change || 0)}% in {value.testName}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Metric Card Component
interface MetricCardProps {
  metric: ComparisonMetric;
}

// Map of metric names to their icons - memoized outside component
const metricIconMap = {
  'Average Response Time': (props: any) => <Clock {...props} className="w-5 h-5 text-blue-500" />,
  'Throughput': (props: any) => <Zap {...props} className="w-5 h-5 text-green-500" />,
  'Error Rate': (props: any) => <AlertTriangle {...props} className="w-5 h-5 text-red-500" />,
  'Total Samples': (props: any) => <BarChart3 {...props} className="w-5 h-5 text-purple-500" />,
  'Performance Score': (props: any) => <Target {...props} className="w-5 h-5 text-indigo-500" />,
  'Max Concurrent Users': (props: any) => <Users {...props} className="w-5 h-5 text-orange-500" />,
  'default': (props: any) => <BarChart3 {...props} className="w-5 h-5 text-gray-500" />
};

// Change type color mapping - defined once outside component
const changeTypeColorMap = {
  'improvement': 'text-green-500',
  'degradation': 'text-red-500',
  'neutral': 'text-gray-500',
  'default': 'text-gray-500'
};

const MetricCard: React.FC<MetricCardProps> = React.memo(({ metric }) => {
  // Get the appropriate icon component
  const IconComponent = metricIconMap[metric.name as keyof typeof metricIconMap] || metricIconMap.default;
  
  // Function to get color class based on change type
  const getChangeColor = useCallback((changeType?: string) => {
    if (!changeType) return changeTypeColorMap.default;
    return changeTypeColorMap[changeType as keyof typeof changeTypeColorMap] || changeTypeColorMap.default;
  }, []);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center mb-4">
        <IconComponent />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white ml-2">{metric.name}</h3>
      </div>
      
      <div className="space-y-4">
        {metric.values.map((value, index) => (
          <div key={`${metric.name}-${index}-${value.testName}`} className="flex items-center justify-between">
            <div className="flex items-center">
              {index === 0 && (
                <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center mr-2">
                  <span className="text-xs font-medium text-blue-800 dark:text-blue-200">B</span>
                </div>
              )}
              <span className="text-gray-700 dark:text-gray-300 truncate max-w-[120px]" title={value.testName}>
                {value.testName}
              </span>
            </div>
            
            <div className="flex items-center">
              <span className="font-medium text-gray-900 dark:text-white">
                {value.value.toLocaleString()}{metric.unit}
              </span>
              
              {value.change !== undefined && (
                <span className={`ml-2 text-sm ${getChangeColor(value.changeType)}`}>
                  {value.change > 0 ? '+' : ''}{value.change}%
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

export default TestComparison;