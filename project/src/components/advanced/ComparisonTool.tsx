import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { GitCompare, Upload, TrendingUp, TrendingDown, Minus, BarChart3, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { JMeterResult, AggregateStats } from '../../types';
import { parseJTLFile, calculateStats } from '../../utils/jtlParser';

interface TestRun {
  id: string;
  name: string;
  timestamp: number;
  results: JMeterResult[];
  stats: AggregateStats[];
  color: string;
}

interface ComparisonMetric {
  name: string;
  baseline: number;
  current: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
  unit: string;
}

export const ComparisonTool: React.FC = () => {
  const [testRuns, setTestRuns] = useState<TestRun[]>([]);
  const [selectedRuns, setSelectedRuns] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const results = await parseJTLFile(file);
      const stats = calculateStats(results);
      
      const newTestRun: TestRun = {
        id: Date.now().toString(),
        name: file.name.replace(/\.(jtl|csv)$/, ''),
        timestamp: Date.now(),
        results,
        stats,
        color: colors[testRuns.length % colors.length]
      };

      setTestRuns(prev => [...prev, newTestRun]);
      
      // Auto-select the new run if we have less than 2 selected
      if (selectedRuns.length < 2) {
        setSelectedRuns(prev => [...prev, newTestRun.id]);
      }
    } catch (error) {
      console.error('Error uploading test run:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const comparisonData = useMemo(() => {
    if (selectedRuns.length < 2) return null;

    const runs = selectedRuns.map(id => testRuns.find(run => run.id === id)).filter(Boolean) as TestRun[];
    if (runs.length < 2) return null;

    const [baseline, current] = runs;

    // Calculate comparison metrics
    const baselineStats = baseline.stats[0];
    const currentStats = current.stats[0];

    if (!baselineStats || !currentStats) return null;

    const metrics: ComparisonMetric[] = [
      {
        name: 'Average Response Time',
        baseline: baselineStats.average,
        current: currentStats.average,
        change: currentStats.average - baselineStats.average,
        changePercent: ((currentStats.average - baselineStats.average) / baselineStats.average) * 100,
        trend: currentStats.average > baselineStats.average ? 'up' : currentStats.average < baselineStats.average ? 'down' : 'stable',
        unit: 'ms'
      },
      {
        name: 'Throughput',
        baseline: baselineStats.throughput,
        current: currentStats.throughput,
        change: currentStats.throughput - baselineStats.throughput,
        changePercent: ((currentStats.throughput - baselineStats.throughput) / baselineStats.throughput) * 100,
        trend: currentStats.throughput > baselineStats.throughput ? 'up' : currentStats.throughput < baselineStats.throughput ? 'down' : 'stable',
        unit: 'req/s'
      },
      {
        name: 'Error Rate',
        baseline: baselineStats.errorRate,
        current: currentStats.errorRate,
        change: currentStats.errorRate - baselineStats.errorRate,
        changePercent: baselineStats.errorRate === 0 ? (currentStats.errorRate > 0 ? 100 : 0) : ((currentStats.errorRate - baselineStats.errorRate) / baselineStats.errorRate) * 100,
        trend: currentStats.errorRate > baselineStats.errorRate ? 'up' : currentStats.errorRate < baselineStats.errorRate ? 'down' : 'stable',
        unit: '%'
      },
      {
        name: '95th Percentile',
        baseline: baselineStats.percentile95,
        current: currentStats.percentile95,
        change: currentStats.percentile95 - baselineStats.percentile95,
        changePercent: ((currentStats.percentile95 - baselineStats.percentile95) / baselineStats.percentile95) * 100,
        trend: currentStats.percentile95 > baselineStats.percentile95 ? 'up' : currentStats.percentile95 < baselineStats.percentile95 ? 'down' : 'stable',
        unit: 'ms'
      }
    ];

    // Prepare chart data
    const maxLength = Math.min(baseline.results.length, current.results.length, 100);
    const chartData = [];

    for (let i = 0; i < maxLength; i++) {
      const baselineIndex = Math.floor((i / maxLength) * baseline.results.length);
      const currentIndex = Math.floor((i / maxLength) * current.results.length);
      
      chartData.push({
        index: i,
        [baseline.name]: baseline.results[baselineIndex]?.elapsed || 0,
        [current.name]: current.results[currentIndex]?.elapsed || 0
      });
    }

    return {
      metrics,
      chartData,
      baseline,
      current
    };
  }, [selectedRuns, testRuns]);

  const getTrendIcon = (trend: string, isGoodTrend: boolean) => {
    if (trend === 'stable') return <Minus className="w-4 h-4 text-gray-500" />;
    
    const isPositive = (trend === 'up' && isGoodTrend) || (trend === 'down' && !isGoodTrend);
    
    if (trend === 'up') {
      return <TrendingUp className={`w-4 h-4 ${isPositive ? 'text-green-500' : 'text-red-500'}`} />;
    } else {
      return <TrendingDown className={`w-4 h-4 ${isPositive ? 'text-green-500' : 'text-red-500'}`} />;
    }
  };

  const getMetricColor = (metric: ComparisonMetric) => {
    if (metric.trend === 'stable') return 'text-gray-600';
    
    // For response time and error rate, lower is better
    // For throughput, higher is better
    const isGoodMetric = metric.name === 'Throughput';
    const isImprovement = isGoodMetric ? metric.change > 0 : metric.change < 0;
    
    return isImprovement ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg">
              <GitCompare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                Performance Comparison
              </h1>
              <p className="text-gray-600">Compare test runs and analyze performance trends</p>
            </div>
          </div>
          
          <label className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 cursor-pointer">
            <Upload className="w-4 h-4" />
            {isUploading ? 'Uploading...' : 'Upload Test Run'}
            <input
              type="file"
              className="hidden"
              accept=".jtl,.csv"
              disabled={isUploading}
              onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
            />
          </label>
        </div>
      </div>

      {/* Test Runs Selection */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Test Runs ({testRuns.length})</h2>
          
          {testRuns.length === 0 ? (
            <div className="text-center py-8">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">Upload test runs to start comparing performance</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {testRuns.map((run) => (
                <motion.div
                  key={run.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedRuns.includes(run.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                  onClick={() => {
                    if (selectedRuns.includes(run.id)) {
                      setSelectedRuns(prev => prev.filter(id => id !== run.id));
                    } else if (selectedRuns.length < 2) {
                      setSelectedRuns(prev => [...prev, run.id]);
                    } else {
                      setSelectedRuns([selectedRuns[1], run.id]);
                    }
                  }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: run.color }}
                    />
                    <h3 className="font-medium text-gray-900 truncate">{run.name}</h3>
                  </div>
                  
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>Samples:</span>
                      <span>{run.results.length.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg Response:</span>
                      <span>{run.stats[0]?.average.toFixed(0)}ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Error Rate:</span>
                      <span>{run.stats[0]?.errorRate.toFixed(2)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Date:</span>
                      <span>{new Date(run.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  {selectedRuns.includes(run.id) && (
                    <div className="mt-3 flex items-center gap-2 text-blue-600">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        {selectedRuns.indexOf(run.id) === 0 ? 'Baseline' : 'Comparison'}
                      </span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Comparison Results */}
      {comparisonData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Metrics Comparison */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100">
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics Comparison</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {comparisonData.metrics.map((metric, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900 text-sm">{metric.name}</h3>
                      {getTrendIcon(metric.trend, metric.name === 'Throughput')}
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Baseline:</span>
                        <span>{metric.baseline.toFixed(2)} {metric.unit}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Current:</span>
                        <span>{metric.current.toFixed(2)} {metric.unit}</span>
                      </div>
                      <div className="flex justify-between text-sm font-medium">
                        <span className="text-gray-500">Change:</span>
                        <span className={getMetricColor(metric)}>
                          {metric.change > 0 ? '+' : ''}{metric.change.toFixed(2)} {metric.unit}
                          ({metric.changePercent > 0 ? '+' : ''}{metric.changePercent.toFixed(1)}%)
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Response Time Comparison Chart */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100">
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Response Time Comparison</h2>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={comparisonData.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="index" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey={comparisonData.baseline.name}
                    stroke={comparisonData.baseline.color}
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey={comparisonData.current.name}
                    stroke={comparisonData.current.color}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Statistical Comparison */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100">
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Statistical Comparison</h2>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Metric</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {comparisonData.baseline.name}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {comparisonData.current.name}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Difference</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {[
                      { name: 'Samples', baseline: comparisonData.baseline.stats[0].samples, current: comparisonData.current.stats[0].samples, unit: '' },
                      { name: 'Min Response Time', baseline: comparisonData.baseline.stats[0].min, current: comparisonData.current.stats[0].min, unit: 'ms' },
                      { name: 'Max Response Time', baseline: comparisonData.baseline.stats[0].max, current: comparisonData.current.stats[0].max, unit: 'ms' },
                      { name: '90th Percentile', baseline: comparisonData.baseline.stats[0].percentile90, current: comparisonData.current.stats[0].percentile90, unit: 'ms' },
                      { name: '99th Percentile', baseline: comparisonData.baseline.stats[0].percentile99, current: comparisonData.current.stats[0].percentile99, unit: 'ms' },
                    ].map((row, index) => {
                      const difference = row.current - row.baseline;
                      const percentChange = row.baseline === 0 ? 0 : (difference / row.baseline) * 100;
                      
                      return (
                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{row.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {row.baseline.toLocaleString()} {row.unit}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {row.current.toLocaleString()} {row.unit}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={difference > 0 ? 'text-red-600' : difference < 0 ? 'text-green-600' : 'text-gray-600'}>
                              {difference > 0 ? '+' : ''}{difference.toFixed(2)} {row.unit}
                              {row.baseline !== 0 && (
                                <span className="ml-1">
                                  ({percentChange > 0 ? '+' : ''}{percentChange.toFixed(1)}%)
                                </span>
                              )}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {selectedRuns.length < 2 && testRuns.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-8 h-8 text-blue-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Select Test Runs to Compare</h3>
          <p className="text-blue-700">
            Choose {2 - selectedRuns.length} more test run{2 - selectedRuns.length > 1 ? 's' : ''} to see detailed comparison analysis
          </p>
        </div>
      )}
    </div>
  );
};