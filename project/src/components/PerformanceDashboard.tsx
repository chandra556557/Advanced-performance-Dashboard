import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { Activity, AlertCircle, Clock, BarChart3, TrendingUp, Users, Target, ChevronDown, ChevronUp, Download, FileDown, Lightbulb } from 'lucide-react';
import { format } from 'date-fns';
import { JMeterAnalysis } from '../types';
import { exportComprehensiveDashboardToPDF } from '../utils/comprehensivePdfExport';
import PerformanceInsights from './PerformanceInsights';
import ExportDialog from './ExportDialog';
import { AggregateDataViewer } from './AggregateDataViewer';
import SimpleHTMLExportButton from './SimpleHTMLExportButton';
import { EnhancedHTMLExportButton } from './EnhancedHTMLExportButton';
import { PerformanceFormatter, formatPerformanceSummary } from '../utils/numberFormatter';

interface PerformanceDashboardProps {
  jmeterAnalysis: JMeterAnalysis;
}

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#8b5cf6', '#06b6d4'];

const formatTimestamp = (timestamp: number, formatStr: string = 'HH:mm:ss'): string => {
  try {
    if (!timestamp) return 'N/A';
    const date = new Date(Number(timestamp));
    return isNaN(date.getTime()) ? 'N/A' : format(date, formatStr);
  } catch (error) {
    console.error('Error formatting timestamp:', error);
    return 'N/A';
  }
};

export const PerformanceDashboard: React.FC<PerformanceDashboardProps> = React.memo(({ jmeterAnalysis }) => {
  const [expandedSection, setExpandedSection] = useState<string | null>('aggregateAnalysis');
  const [isExporting, setIsExporting] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const testName = jmeterAnalysis.stats[0]?.label || 'test';
      const timestamp = format(new Date(), 'yyyy-MM-dd_HH-mm-ss');
      const filename = `jmeter-comprehensive-report_${testName}_${timestamp}.pdf`;
      
      await exportComprehensiveDashboardToPDF(jmeterAnalysis, {
        filename,
        quality: 0.95,
        scale: 1.5,
        orientation: 'landscape',
        includeTitle: true,
        includeTimestamp: true,
        sectionSpacing: 15
      });
      
    } catch (error) {
      console.error('Failed to export comprehensive PDF:', error);
    } finally {
      setIsExporting(false);
    }
  };

  // Memoized calculations for performance
  const chartData = useMemo(() => {
    if (!jmeterAnalysis) return null;

    // Sample data for charts to avoid performance issues with large datasets
    const maxDataPoints = 100;
    const sampleInterval = Math.max(1, Math.floor(jmeterAnalysis.responseTimeData.length / maxDataPoints));

    const responseTimeChartData = jmeterAnalysis.responseTimeData
      .filter((_, index) => index % sampleInterval === 0)
      .map((item) => ({
        time: formatTimestamp(item.timestamp),
        responseTime: item.responseTime,
        success: item.success ? 1 : 0
      }));

    const throughputChartData = jmeterAnalysis.throughputData.map((item) => ({
      time: formatTimestamp(item.timestamp),
      throughput: Math.round(item.throughput * 100) / 100,
      activeThreads: item.activeThreads
    }));

    const errorChartData = jmeterAnalysis.errorAnalysis.slice(0, 10).map(error => ({
      name: error.errorCode || 'Unknown',
      count: error.count,
      percentage: Math.round(error.percentage * 100) / 100
    }));

    const labelStatsData = jmeterAnalysis.stats.map(stat => ({
      name: stat.label.length > 20 ? stat.label.substring(0, 20) + '...' : stat.label,
      fullName: stat.label,
      average: Math.round(stat.average),
      median: Math.round(stat.median),
      p90: Math.round(stat.percentile90),
      p95: Math.round(stat.percentile95),
      p99: Math.round(stat.percentile99),
      throughput: Math.round(stat.throughput * 100) / 100,
      errorRate: Math.round(stat.errorRate * 100) / 100,
      samples: stat.samples
    }));

    return {
      responseTimeChartData,
      throughputChartData,
      errorChartData,
      labelStatsData
    };
  }, [jmeterAnalysis]);

  if (!jmeterAnalysis || !chartData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading CSV dashboard...</p>
        </div>
      </div>
    );
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6 space-y-6" data-dashboard="main">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100" data-section="header">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                JMeter Performance Dashboard
              </h1>
              <p className="text-gray-600">
                Test Duration: {formatDuration(jmeterAnalysis.testDuration)} | 
                Started: {formatTimestamp(jmeterAnalysis.testStartTime, 'MMM dd, yyyy HH:mm:ss')}
              </p>
            </div>
          </div>
          
          {/* Export Buttons */}
          <div className="flex flex-wrap gap-2">
            {/* Enhanced HTML Export Button - Featured */}
            <EnhancedHTMLExportButton 
              analysis={jmeterAnalysis}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium"
            />
            
            <button
              onClick={() => setShowExportDialog(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <FileDown className="w-4 h-4" />
              Export Data
            </button>
            
            {/* Simple HTML Export Button */}
            <SimpleHTMLExportButton 
              jmeterAnalysis={jmeterAnalysis}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            />
            
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:from-blue-600 hover:to-indigo-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              <Download className={`w-4 h-4 ${isExporting ? 'animate-bounce' : ''}`} />
              {isExporting ? 'Exporting...' : 'Export PDF'}
            </button>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" data-section="overview">
        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Samples</p>
              <p className="text-3xl font-bold text-blue-600">{jmeterAnalysis.totalSamples.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-1">Requests processed</p>
            </div>
            <div className="p-3 bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg">
              <Target className="text-white w-8 h-8" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Avg Response Time</p>
              <p className="text-3xl font-bold text-green-600">{PerformanceFormatter.responseTime(jmeterAnalysis.averageResponseTime)}</p>
              <p className="text-sm text-gray-500 mt-1">Overall average</p>
            </div>
            <div className="p-3 bg-gradient-to-r from-green-400 to-green-600 rounded-lg">
              <Clock className="text-white w-8 h-8" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Error Rate</p>
              <p className="text-3xl font-bold text-red-600">
                {formatPerformanceSummary.overallErrorRate(jmeterAnalysis.totalErrors, jmeterAnalysis.totalSamples)}
              </p>
              <p className="text-sm text-gray-500 mt-1">{jmeterAnalysis.totalErrors} errors</p>
            </div>
            <div className="p-3 bg-gradient-to-r from-red-400 to-red-600 rounded-lg">
              <AlertCircle className="text-white w-8 h-8" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Max Users</p>
              <p className="text-3xl font-bold text-purple-600">{jmeterAnalysis.maxConcurrentUsers}</p>
              <p className="text-sm text-gray-500 mt-1">Peak concurrent</p>
            </div>
            <div className="p-3 bg-gradient-to-r from-purple-400 to-purple-600 rounded-lg">
              <Users className="text-white w-8 h-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Aggregate Data Analysis */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100" data-section="aggregate-analysis">
        <div className="p-6">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('aggregateAnalysis')}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Aggregate Data Analysis</h2>
            </div>
            {expandedSection === 'aggregateAnalysis' ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </div>
          {expandedSection === 'aggregateAnalysis' && (
            <div className="mt-6">
              <AggregateDataViewer jmeterAnalysis={jmeterAnalysis} />
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Aggregate Statistics Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100" data-section="aggregate-stats">
        <div className="p-6">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('aggregateStats')}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-lg">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Detailed Performance Statistics</h2>
            </div>
            {expandedSection === 'aggregateStats' ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </div>
          {expandedSection === 'aggregateStats' && (
            <div className="mt-6">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Label</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Samples</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average (ms)</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Median (ms)</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">90% Line</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">95% Line</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">99% Line</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Min/Max</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Error %</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Throughput</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {chartData.labelStatsData.map((stat, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900" title={stat.fullName}>
                            {stat.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 font-semibold">
                            {stat.samples.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {stat.average}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {stat.median}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {stat.p90}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {stat.p95}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {stat.p99}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {jmeterAnalysis.stats.find(s => s.label === stat.fullName)?.min || 0} / {jmeterAnalysis.stats.find(s => s.label === stat.fullName)?.max || 0}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className={`text-sm font-medium ${stat.errorRate > 5 ? 'text-red-600' : stat.errorRate > 1 ? 'text-yellow-600' : 'text-green-600'}`}>
                            {stat.errorRate}%
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {stat.throughput} req/s
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Summary Statistics */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-800 mb-2">Performance Summary</h4>
                  <div className="space-y-1">
                    <p className="text-sm text-blue-700">
                      <span className="font-medium">Best Response Time:</span> {Math.min(...jmeterAnalysis.stats.map(s => s.average))}ms
                    </p>
                    <p className="text-sm text-blue-700">
                      <span className="font-medium">Worst Response Time:</span> {Math.max(...jmeterAnalysis.stats.map(s => s.average))}ms
                    </p>
                    <p className="text-sm text-blue-700">
                      <span className="font-medium">Total Requests:</span> {jmeterAnalysis.stats.reduce((sum, s) => sum + s.samples, 0).toLocaleString()}
                    </p>
                  </div>
                </div>
                
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-green-800 mb-2">Throughput Analysis</h4>
                  <div className="space-y-1">
                    <p className="text-sm text-green-700">
                      <span className="font-medium">Total Throughput:</span> {jmeterAnalysis.stats.reduce((sum, s) => sum + s.throughput, 0).toFixed(2)} req/s
                    </p>
                    <p className="text-sm text-green-700">
                      <span className="font-medium">Average per Endpoint:</span> {(jmeterAnalysis.stats.reduce((sum, s) => sum + s.throughput, 0) / jmeterAnalysis.stats.length).toFixed(2)} req/s
                    </p>
                    <p className="text-sm text-green-700">
                      <span className="font-medium">Peak Throughput:</span> {Math.max(...jmeterAnalysis.stats.map(s => s.throughput)).toFixed(2)} req/s
                    </p>
                  </div>
                </div>
                
                <div className="bg-red-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-red-800 mb-2">Error Analysis</h4>
                  <div className="space-y-1">
                    <p className="text-sm text-red-700">
                      <span className="font-medium">Overall Error Rate:</span> {((jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100).toFixed(2)}%
                    </p>
                    <p className="text-sm text-red-700">
                      <span className="font-medium">Highest Error Rate:</span> {Math.max(...jmeterAnalysis.stats.map(s => s.errorRate)).toFixed(2)}%
                    </p>
                    <p className="text-sm text-red-700">
                      <span className="font-medium">Endpoints with Errors:</span> {jmeterAnalysis.stats.filter(s => s.errorRate > 0).length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Response Time Chart */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100" data-section="response-time">
        <div className="p-6">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('responseTime')}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-400 to-purple-500 rounded-lg">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Response Time Over Time</h2>
            </div>
            {expandedSection === 'responseTime' ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </div>
          {expandedSection === 'responseTime' && (
            <div className="mt-6">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={chartData.responseTimeChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      name === 'responseTime' ? `${value}ms` : value,
                      name === 'responseTime' ? 'Response Time' : 'Success'
                    ]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="responseTime" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    dot={false}
                    name="Response Time"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Throughput Chart */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100" data-section="throughput">
        <div className="p-6">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('throughput')}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-green-400 to-blue-500 rounded-lg">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Throughput & Active Threads</h2>
            </div>
            {expandedSection === 'throughput' ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </div>
          {expandedSection === 'throughput' && (
            <div className="mt-6">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={chartData.throughputChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="time" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      name === 'throughput' ? `${value} req/s` : `${value} threads`,
                      name === 'throughput' ? 'Throughput' : 'Active Threads'
                    ]}
                  />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="throughput" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    dot={false}
                    name="Throughput"
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="activeThreads" 
                    stroke="#f59e0b" 
                    strokeWidth={2}
                    dot={false}
                    name="Active Threads"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Request Statistics Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100" data-section="statistics">
        <div className="p-6">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('stats')}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-lg">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Request Statistics</h2>
            </div>
            {expandedSection === 'stats' ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </div>
          {expandedSection === 'stats' && (
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Label</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Samples</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Median</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">90% Line</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">95% Line</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">99% Line</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Throughput</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Error %</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {chartData.labelStatsData.map((stat, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900" title={stat.fullName}>
                        {stat.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.samples.toLocaleString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.average}ms</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.median}ms</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.p90}ms</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.p95}ms</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.p99}ms</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.throughput}/s</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          stat.errorRate > 5 ? 'bg-red-100 text-red-800' : 
                          stat.errorRate > 1 ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-green-100 text-green-800'
                        }`}>
                          {stat.errorRate}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Error Analysis */}
      {jmeterAnalysis.errorAnalysis.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100" data-section="errors">
          <div className="p-6">
            <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('errors')}>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-red-400 to-pink-500 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Error Analysis</h2>
              </div>
              {expandedSection === 'errors' ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
            </div>
            {expandedSection === 'errors' && (
              <div className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={chartData.errorChartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percentage }) => `${name} (${percentage}%)`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="count"
                        >
                          {chartData.errorChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => [value.toLocaleString(), 'Count']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-lg font-medium text-gray-900">Top Errors</h3>
                    {jmeterAnalysis.errorAnalysis.slice(0, 5).map((error, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{error.errorCode || 'Unknown'}</p>
                          <p className="text-xs text-gray-500 truncate">{error.errorMessage}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-red-600">{error.count}</p>
                          <p className="text-xs text-gray-500">{error.percentage.toFixed(2)}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Performance Insights Section */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden" data-section="insights">
        <button
          onClick={() => toggleSection('insights')}
          className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors duration-200"
        >
          <div className="flex items-center">
            <Lightbulb className="w-6 h-6 text-yellow-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">Performance Insights & Recommendations</h2>
          </div>
          {expandedSection === 'insights' ? (
            <ChevronUp className="w-5 h-5 text-gray-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-500" />
          )}
        </button>
        
        {expandedSection === 'insights' && (
          <div className="p-6 border-t border-gray-100">
            <PerformanceInsights jmeterAnalysis={jmeterAnalysis} />
          </div>
        )}
      </div>

      {/* Export Dialog */}
      <ExportDialog
        isOpen={showExportDialog}
        onClose={() => setShowExportDialog(false)}
        jmeterAnalysis={jmeterAnalysis}
      />
    </div>
  );
});
