import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import {
  GitCompare,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  Users,
  Zap,
  Target,
  BarChart3,
  PieChart,
  Download,
  Filter,
  Calendar,
  Tag
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { format } from 'date-fns';

interface EnhancedTestComparisonProps {
  tests: JMeterAnalysis[];
  testNames?: string[];
  testDates?: Date[];
  onRemoveTest?: (index: number) => void;
}

interface ComparisonMetric {
  name: string;
  values: number[];
  unit: string;
  format: (value: number) => string;
  trend?: 'up' | 'down' | 'stable';
  significance?: 'high' | 'medium' | 'low';
}

interface PerformanceScore {
  testIndex: number;
  testName: string;
  overallScore: number;
  responseTimeScore: number;
  throughputScore: number;
  errorRateScore: number;
  stabilityScore: number;
  grade: string;
}

export const EnhancedTestComparison: React.FC<EnhancedTestComparisonProps> = ({
  tests,
  testNames = [],
  testDates = [],
  onRemoveTest
}) => {
  const [activeView, setActiveView] = useState<'overview' | 'detailed' | 'trends' | 'radar' | 'scores'>('overview');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['responseTime', 'throughput', 'errorRate']);
  const [comparisonData, setComparisonData] = useState<any[]>([]);
  const [performanceScores, setPerformanceScores] = useState<PerformanceScore[]>([]);
  const [insights, setInsights] = useState<string[]>([]);

  useEffect(() => {
    if (tests.length > 0) {
      generateComparisonData();
      calculatePerformanceScores();
      generateInsights();
    }
  }, [tests]);

  const generateComparisonData = () => {
    const data = tests.map((test, index) => {
      const testName = testNames[index] || `Test ${index + 1}`;
      const testDate = testDates[index] ? format(testDates[index], 'MMM dd') : `T${index + 1}`;
      
      return {
        name: testName,
        shortName: testDate,
        index,
        responseTime: test.averageResponseTime,
        minResponseTime: Math.min(...test.results.map(r => r.elapsed)),
        maxResponseTime: Math.max(...test.results.map(r => r.elapsed)),
        p95ResponseTime: calculatePercentile(test.results.map(r => r.elapsed), 95),
        p99ResponseTime: calculatePercentile(test.results.map(r => r.elapsed), 99),
        throughput: test.stats.reduce((sum, s) => sum + s.throughput, 0) / test.stats.length,
        maxThroughput: Math.max(...test.stats.map(s => s.throughput)),
        errorRate: (test.totalErrors / test.totalSamples) * 100,
        totalSamples: test.totalSamples,
        totalErrors: test.totalErrors,
        testDuration: test.testDuration / 1000, // Convert to seconds
        maxConcurrentUsers: test.maxConcurrentUsers,
        bandwidth: test.stats.reduce((sum, s) => sum + (s.bandwidth || 0), 0) / test.stats.length,
        stdDev: test.stats.reduce((sum, s) => sum + (s.stdDev || 0), 0) / test.stats.length
      };
    });

    setComparisonData(data);
  };

  const calculatePercentile = (values: number[], percentile: number): number => {
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[index] || 0;
  };

  const calculatePerformanceScores = () => {
    if (comparisonData.length === 0) return;

    const scores = comparisonData.map((data, index) => {
      // Response Time Score (lower is better, max 100)
      const avgResponseTime = comparisonData.reduce((sum, d) => sum + d.responseTime, 0) / comparisonData.length;
      const responseTimeScore = Math.max(0, 100 - ((data.responseTime - avgResponseTime) / avgResponseTime) * 50);

      // Throughput Score (higher is better, max 100)
      const maxThroughput = Math.max(...comparisonData.map(d => d.throughput));
      const throughputScore = maxThroughput > 0 ? (data.throughput / maxThroughput) * 100 : 0;

      // Error Rate Score (lower is better, max 100)
      const errorRateScore = Math.max(0, 100 - data.errorRate * 10);

      // Stability Score (based on standard deviation, lower is better)
      const avgStdDev = comparisonData.reduce((sum, d) => sum + d.stdDev, 0) / comparisonData.length;
      const stabilityScore = avgStdDev > 0 ? Math.max(0, 100 - ((data.stdDev - avgStdDev) / avgStdDev) * 50) : 100;

      // Overall Score (weighted average)
      const overallScore = (
        responseTimeScore * 0.3 +
        throughputScore * 0.3 +
        errorRateScore * 0.25 +
        stabilityScore * 0.15
      );

      // Grade calculation
      let grade = 'F';
      if (overallScore >= 90) grade = 'A';
      else if (overallScore >= 80) grade = 'B';
      else if (overallScore >= 70) grade = 'C';
      else if (overallScore >= 60) grade = 'D';

      return {
        testIndex: index,
        testName: data.name,
        overallScore: Math.round(overallScore),
        responseTimeScore: Math.round(responseTimeScore),
        throughputScore: Math.round(throughputScore),
        errorRateScore: Math.round(errorRateScore),
        stabilityScore: Math.round(stabilityScore),
        grade
      };
    });

    setPerformanceScores(scores);
  };

  const generateInsights = () => {
    if (comparisonData.length < 2) {
      setInsights(['Need at least 2 tests to generate comparison insights.']);
      return;
    }

    const insights: string[] = [];

    // Response Time Analysis
    const responseTimes = comparisonData.map(d => d.responseTime);
    const minRT = Math.min(...responseTimes);
    const maxRT = Math.max(...responseTimes);
    const bestRTIndex = responseTimes.indexOf(minRT);
    const worstRTIndex = responseTimes.indexOf(maxRT);

    if (maxRT > minRT * 1.5) {
      insights.push(`⚡ ${comparisonData[bestRTIndex].name} has ${((maxRT - minRT) / minRT * 100).toFixed(1)}% faster response time than ${comparisonData[worstRTIndex].name}`);
    }

    // Throughput Analysis
    const throughputs = comparisonData.map(d => d.throughput);
    const maxTP = Math.max(...throughputs);
    const minTP = Math.min(...throughputs);
    const bestTPIndex = throughputs.indexOf(maxTP);
    const worstTPIndex = throughputs.indexOf(minTP);

    if (maxTP > minTP * 1.2) {
      insights.push(`🚀 ${comparisonData[bestTPIndex].name} achieves ${((maxTP - minTP) / minTP * 100).toFixed(1)}% higher throughput than ${comparisonData[worstTPIndex].name}`);
    }

    // Error Rate Analysis
    const errorRates = comparisonData.map(d => d.errorRate);
    const maxER = Math.max(...errorRates);
    const minER = Math.min(...errorRates);

    if (maxER > 5) {
      const worstERIndex = errorRates.indexOf(maxER);
      insights.push(`⚠️ ${comparisonData[worstERIndex].name} has concerning error rate of ${maxER.toFixed(2)}%`);
    }

    if (minER < 1 && maxER > minER * 2) {
      const bestERIndex = errorRates.indexOf(minER);
      insights.push(`✅ ${comparisonData[bestERIndex].name} maintains excellent error rate of ${minER.toFixed(2)}%`);
    }

    // Stability Analysis
    const stdDevs = comparisonData.map(d => d.stdDev);
    const avgStdDev = stdDevs.reduce((sum, sd) => sum + sd, 0) / stdDevs.length;
    const mostStableIndex = stdDevs.indexOf(Math.min(...stdDevs));

    if (stdDevs[mostStableIndex] < avgStdDev * 0.8) {
      insights.push(`📊 ${comparisonData[mostStableIndex].name} shows most consistent performance with lowest response time variance`);
    }

    // Trend Analysis
    if (testDates.length === tests.length && testDates.length > 2) {
      const sortedByDate = comparisonData
        .map((data, index) => ({ ...data, date: testDates[index] }))
        .sort((a, b) => a.date.getTime() - b.date.getTime());

      const recentRT = sortedByDate.slice(-2).map(d => d.responseTime);
      if (recentRT[1] < recentRT[0] * 0.9) {
        insights.push(`📈 Performance is improving - recent tests show ${((recentRT[0] - recentRT[1]) / recentRT[0] * 100).toFixed(1)}% response time improvement`);
      } else if (recentRT[1] > recentRT[0] * 1.1) {
        insights.push(`📉 Performance degradation detected - recent tests show ${((recentRT[1] - recentRT[0]) / recentRT[0] * 100).toFixed(1)}% response time increase`);
      }
    }

    setInsights(insights);
  };

  const getComparisonMetrics = (): ComparisonMetric[] => [
    {
      name: 'Average Response Time',
      values: comparisonData.map(d => d.responseTime),
      unit: 'ms',
      format: (v) => `${v.toFixed(0)}ms`,
      significance: 'high'
    },
    {
      name: '95th Percentile Response Time',
      values: comparisonData.map(d => d.p95ResponseTime),
      unit: 'ms',
      format: (v) => `${v.toFixed(0)}ms`,
      significance: 'high'
    },
    {
      name: 'Throughput',
      values: comparisonData.map(d => d.throughput),
      unit: 'req/s',
      format: (v) => `${v.toFixed(1)}/s`,
      significance: 'high'
    },
    {
      name: 'Error Rate',
      values: comparisonData.map(d => d.errorRate),
      unit: '%',
      format: (v) => `${v.toFixed(2)}%`,
      significance: 'high'
    },
    {
      name: 'Total Samples',
      values: comparisonData.map(d => d.totalSamples),
      unit: 'requests',
      format: (v) => v.toLocaleString(),
      significance: 'medium'
    },
    {
      name: 'Test Duration',
      values: comparisonData.map(d => d.testDuration),
      unit: 'seconds',
      format: (v) => `${v.toFixed(0)}s`,
      significance: 'medium'
    },
    {
      name: 'Max Concurrent Users',
      values: comparisonData.map(d => d.maxConcurrentUsers),
      unit: 'users',
      format: (v) => v.toString(),
      significance: 'medium'
    },
    {
      name: 'Standard Deviation',
      values: comparisonData.map(d => d.stdDev),
      unit: 'ms',
      format: (v) => `${v.toFixed(0)}ms`,
      significance: 'low'
    }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Performance Scores */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Scores</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {performanceScores.map((score, index) => (
            <div key={index} className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900 truncate">{score.testName}</h4>
                <span className={`px-2 py-1 text-sm font-bold rounded ${
                  score.grade === 'A' ? 'bg-green-100 text-green-800' :
                  score.grade === 'B' ? 'bg-blue-100 text-blue-800' :
                  score.grade === 'C' ? 'bg-yellow-100 text-yellow-800' :
                  score.grade === 'D' ? 'bg-orange-100 text-orange-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {score.grade}
                </span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-2">{score.overallScore}/100</div>
              <div className="space-y-1 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Response Time:</span>
                  <span>{score.responseTimeScore}/100</span>
                </div>
                <div className="flex justify-between">
                  <span>Throughput:</span>
                  <span>{score.throughputScore}/100</span>
                </div>
                <div className="flex justify-between">
                  <span>Error Rate:</span>
                  <span>{score.errorRateScore}/100</span>
                </div>
                <div className="flex justify-between">
                  <span>Stability:</span>
                  <span>{score.stabilityScore}/100</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Key Insights */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h3>
        <div className="space-y-3">
          {insights.map((insight, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-blue-600">{index + 1}</span>
              </div>
              <p className="text-sm text-gray-700">{insight}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Comparison Chart */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time vs Throughput</h3>
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="responseTime" 
              name="Response Time"
              unit="ms"
              label={{ value: 'Response Time (ms)', position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              dataKey="throughput" 
              name="Throughput"
              unit="req/s"
              label={{ value: 'Throughput (req/s)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip 
              formatter={(value, name) => [
                name === 'responseTime' ? `${value}ms` : `${value}/s`,
                name === 'responseTime' ? 'Response Time' : 'Throughput'
              ]}
              labelFormatter={(label) => `Test: ${comparisonData.find(d => d.responseTime === label)?.name || 'Unknown'}`}
            />
            <Scatter dataKey="throughput" fill="#3B82F6" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const renderDetailed = () => (
    <div className="space-y-6">
      {/* Metrics Comparison Table */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Metrics Comparison</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Metric
                </th>
                {comparisonData.map((test, index) => (
                  <th key={index} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {test.name}
                  </th>
                ))}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Best
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {getComparisonMetrics().map((metric, metricIndex) => {
                const bestIndex = metric.name.includes('Error') 
                  ? metric.values.indexOf(Math.min(...metric.values))
                  : metric.values.indexOf(Math.max(...metric.values));
                
                return (
                  <tr key={metricIndex} className={metricIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {metric.name}
                    </td>
                    {metric.values.map((value, valueIndex) => (
                      <td key={valueIndex} className={`px-6 py-4 whitespace-nowrap text-sm ${
                        valueIndex === bestIndex ? 'text-green-600 font-semibold' : 'text-gray-900'
                      }`}>
                        {metric.format(value)}
                      </td>
                    ))}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-semibold">
                      {comparisonData[bestIndex]?.name}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Response Time Distribution */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="shortName" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="responseTime" fill="#3B82F6" name="Average" />
            <Bar dataKey="p95ResponseTime" fill="#EF4444" name="95th Percentile" />
            <Bar dataKey="p99ResponseTime" fill="#F59E0B" name="99th Percentile" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const renderRadar = () => {
    const radarData = performanceScores.map(score => ({
      test: score.testName,
      'Response Time': score.responseTimeScore,
      'Throughput': score.throughputScore,
      'Error Rate': score.errorRateScore,
      'Stability': score.stabilityScore
    }));

    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Radar Chart</h3>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="test" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              {performanceScores.map((_, index) => (
                <Radar
                  key={index}
                  name={performanceScores[index].testName}
                  dataKey={performanceScores[index].testName}
                  stroke={`hsl(${index * 137.5 % 360}, 70%, 50%)`}
                  fill={`hsl(${index * 137.5 % 360}, 70%, 50%)`}
                  fillOpacity={0.1}
                />
              ))}
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderTrends = () => {
    if (testDates.length !== tests.length || testDates.length < 2) {
      return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <div className="text-center py-8">
            <TrendingUp className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Trend Analysis Unavailable</h3>
            <p className="mt-1 text-sm text-gray-500">
              Need test dates for all tests to show trend analysis.
            </p>
          </div>
        </div>
      );
    }

    const trendData = comparisonData
      .map((data, index) => ({
        ...data,
        date: testDates[index],
        dateStr: format(testDates[index], 'MMM dd, HH:mm')
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Trends Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="dateStr" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="responseTime" 
                stroke="#3B82F6" 
                name="Response Time (ms)"
                strokeWidth={2}
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="throughput" 
                stroke="#10B981" 
                name="Throughput (req/s)"
                strokeWidth={2}
              />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="errorRate" 
                stroke="#EF4444" 
                name="Error Rate (%)"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  if (tests.length === 0) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <div className="text-center py-8">
          <GitCompare className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No Tests to Compare</h3>
          <p className="mt-1 text-sm text-gray-500">
            Add test results to start comparing performance metrics.
          </p>
        </div>
      </div>
    );
  }

  const views = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'detailed', name: 'Detailed', icon: Activity },
    { id: 'trends', name: 'Trends', icon: TrendingUp },
    { id: 'radar', name: 'Radar', icon: Target },
    { id: 'scores', name: 'Scores', icon: CheckCircle }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Test Comparison</h2>
            <p className="text-sm text-gray-600">
              Comparing {tests.length} test{tests.length !== 1 ? 's' : ''} across multiple performance metrics
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={() => {
                const csvData = generateCSVExport();
                downloadCSV(csvData, 'test-comparison.csv');
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Test List */}
        <div className="mt-4 flex flex-wrap gap-2">
          {comparisonData.map((test, index) => (
            <div key={index} className="flex items-center space-x-2 bg-gray-100 px-3 py-1 rounded-full">
              <span className="text-sm font-medium text-gray-700">{test.name}</span>
              {onRemoveTest && (
                <button
                  onClick={() => onRemoveTest(index)}
                  className="text-gray-400 hover:text-red-600 transition-colors"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* View Tabs */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {views.map((view) => {
              const Icon = view.icon;
              return (
                <button
                  key={view.id}
                  onClick={() => setActiveView(view.id as any)}
                  className={`${
                    activeView === view.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{view.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeView === 'overview' && renderOverview()}
          {activeView === 'detailed' && renderDetailed()}
          {activeView === 'trends' && renderTrends()}
          {activeView === 'radar' && renderRadar()}
          {activeView === 'scores' && renderOverview()} {/* Reuse overview for scores */}
        </div>
      </div>
    </div>
  );

  function generateCSVExport(): string {
    const headers = ['Test Name', 'Date', ...getComparisonMetrics().map(m => m.name)];
    const rows = comparisonData.map((test, index) => [
      test.name,
      testDates[index] ? format(testDates[index], 'yyyy-MM-dd HH:mm:ss') : 'N/A',
      ...getComparisonMetrics().map(metric => metric.values[index])
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  function downloadCSV(csvContent: string, filename: string) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export default EnhancedTestComparison;