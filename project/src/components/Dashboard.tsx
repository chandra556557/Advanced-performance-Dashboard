import React, { useState, useMemo, useRef, useCallback, lazy, Suspense } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { Activity, AlertCircle, Clock, Upload, Download, ChevronDown, ChevronUp, BarChart3, Layers, Users, FileText, Search, Filter, FileDown } from 'lucide-react';
import { format } from 'date-fns';
import { JMeterResult, AggregateStats, LogAnalysis } from '../types';
import { calculateTimeSeriesData } from '../utils/jtlParser';
import { exportDashboardToPDF, exportLogAnalysisToPDF, exportDashboardContentToPDF } from '../utils/pdfExporter';
import { exportEnterprisePDF } from '../utils/enterprisePdfExporter';

interface DashboardProps {
  results: JMeterResult[];
  stats: AggregateStats[];
  logAnalysis: LogAnalysis | null;
}

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#6366f1', '#ec4899'];

export const Dashboard: React.FC<DashboardProps> = ({ results, stats, logAnalysis }) => {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [logFilter, setLogFilter] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [isExporting, setIsExporting] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const toggleSection = useCallback((section: string) => {
    if (section === 'all') {
      setExpandedSection('all');
    } else {
      setExpandedSection(expandedSection === section ? null : section);
    }
  }, [expandedSection]);

  const handleExportPDF = useCallback(async () => {
    setIsExporting(true);
    try {
      if (logAnalysis) {
        await exportLogAnalysisToPDF(logAnalysis, {
          filename: `log-analysis-${new Date().toISOString().split('T')[0]}.pdf`,
          title: 'Log Analysis Report'
        });
      } else if (results.length > 0) {
        // Expand all sections to ensure charts are visible for PDF capture
        setExpandedSection('all');
        
                     // Wait longer for charts to render completely
             await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Force a re-render to ensure charts are fully rendered
        const chartElements = document.querySelectorAll('[data-chart]');
        console.log(`Found ${chartElements.length} chart elements before export`);
        
        // Use enterprise PDF export with all charts and no page limit
        await exportEnterprisePDF(results, stats, logAnalysis, {
          filename: `comprehensive-performance-report-${new Date().toISOString().split('T')[0]}.pdf`,
          title: 'Comprehensive Performance Analysis Report',
          companyName: 'Performance Analysis Team',
          includeCharts: true,
          includeData: true,
          reportType: 'detailed'
        });
        
        // Reset expanded section
        setExpandedSection('hits');
      } else {
        alert('No data available to export. Please upload a file first.');
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert(`Failed to export PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsExporting(false);
    }
  }, [logAnalysis, results, stats, setExpandedSection]);

  // Render log analysis dashboard if log data is present
  if (logAnalysis) {
    const filteredEntries = useMemo(() => {
      return logAnalysis.entries.filter(entry => {
        const matchesSearch = !logFilter || 
          (entry.message && entry.message.toLowerCase().includes(logFilter.toLowerCase())) ||
          (entry.source && entry.source.toLowerCase().includes(logFilter.toLowerCase()));
        
        const matchesLevel = levelFilter === 'ALL' || entry.level === levelFilter;
        
        return matchesSearch && matchesLevel;
      });
    }, [logAnalysis.entries, logFilter, levelFilter]);

    const timeDistributionData = useMemo(() => {
      return Object.entries(logAnalysis.timeDistribution)
        .sort(([a], [b]) => parseInt(a) - parseInt(b))
        .map(([hour, count]) => ({
          hour: `${hour.padStart(2, '0')}:00`,
          count
        }));
    }, [logAnalysis.timeDistribution]);

    const sourceDistributionData = useMemo(() => {
      return Object.entries(logAnalysis.sourceDistribution)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10) // Top 10 sources
        .map(([source, count]) => ({
          name: source.length > 20 ? source.substring(0, 20) + '...' : source,
          value: count,
          fullName: source
        }));
    }, [logAnalysis.sourceDistribution]);

    const logLevelData = useMemo(() => {
      return [
        { name: 'Errors', value: logAnalysis.errorCount, color: '#ef4444' },
        { name: 'Warnings', value: logAnalysis.warningCount, color: '#f59e0b' },
        { name: 'Info', value: logAnalysis.entries.length - logAnalysis.errorCount - logAnalysis.warningCount, color: '#10b981' }
      ].filter(item => item.value > 0);
    }, [logAnalysis.errorCount, logAnalysis.warningCount, logAnalysis.entries.length]);

    // Error pattern analysis
    const errorPatterns = useMemo(() => {
      const patterns: Record<string, number> = {};
      logAnalysis.entries
        .filter(entry => entry.level === 'ERROR')
        .forEach(entry => {
          // Extract common error patterns
          if (!entry.message) {
            patterns['Other'] = (patterns['Other'] || 0) + 1;
            return;
          }
          
          const message = entry.message.toLowerCase();
          if (message.includes('timeout')) patterns['Timeout'] = (patterns['Timeout'] || 0) + 1;
          else if (message.includes('connection')) patterns['Connection'] = (patterns['Connection'] || 0) + 1;
          else if (message.includes('null')) patterns['Null Pointer'] = (patterns['Null Pointer'] || 0) + 1;
          else if (message.includes('memory')) patterns['Memory'] = (patterns['Memory'] || 0) + 1;
          else if (message.includes('permission') || message.includes('unauthorized')) patterns['Permission'] = (patterns['Permission'] || 0) + 1;
          else patterns['Other'] = (patterns['Other'] || 0) + 1;
        });
      
      return Object.entries(patterns).map(([pattern, count]) => ({ pattern, count }));
    }, [logAnalysis]);

    return (
      <div className="p-6 space-y-6" ref={dashboardRef}>
        {/* Header */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Log Analysis Dashboard</h1>
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <FileDown className="w-4 h-4" />
              {isExporting ? 'Exporting...' : 'Export PDF'}
            </button>
          </div>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search logs..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={logFilter}
                  onChange={(e) => setLogFilter(e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="text-gray-400 w-4 h-4" />
              <select
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
              >
                <option value="ALL">All Levels</option>
                <option value="ERROR">Errors Only</option>
                <option value="WARN">Warnings Only</option>
                <option value="INFO">Info Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Entries</p>
                <p className="text-2xl font-semibold">{logAnalysis.entries.length.toLocaleString()}</p>
                <p className="text-sm text-gray-400 mt-1">Filtered: {filteredEntries.length}</p>
              </div>
              <FileText className="text-blue-500 w-8 h-8" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Errors</p>
                <p className="text-2xl font-semibold text-red-500">{logAnalysis.errorCount.toLocaleString()}</p>
                <p className="text-sm text-gray-400 mt-1">
                  {((logAnalysis.errorCount / logAnalysis.entries.length) * 100).toFixed(1)}%
                </p>
              </div>
              <AlertCircle className="text-red-500 w-8 h-8" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Warnings</p>
                <p className="text-2xl font-semibold text-yellow-500">{logAnalysis.warningCount.toLocaleString()}</p>
                <p className="text-sm text-gray-400 mt-1">
                  {((logAnalysis.warningCount / logAnalysis.entries.length) * 100).toFixed(1)}%
                </p>
              </div>
              <AlertCircle className="text-yellow-500 w-8 h-8" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Sources</p>
                <p className="text-2xl font-semibold">{Object.keys(logAnalysis.sourceDistribution).length}</p>
                <p className="text-sm text-gray-400 mt-1">Components</p>
              </div>
              <Layers className="text-purple-500 w-8 h-8" />
            </div>
          </div>
        </div>

        {/* Log Level Distribution */}
        <div className="bg-white rounded-lg shadow p-6" data-chart="log-levels">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('logLevels')}>
            <h2 className="text-lg font-semibold">Log Level Distribution</h2>
            {expandedSection === 'logLevels' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
          {(expandedSection === 'logLevels' || expandedSection === 'all') && (
            <div className="mt-4">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={logLevelData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {logLevelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [value.toLocaleString(), 'Count']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Error Patterns */}
        {errorPatterns.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6" data-chart="error-patterns">
            <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('errorPatterns')}>
              <h2 className="text-lg font-semibold">Error Patterns</h2>
              {expandedSection === 'errorPatterns' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
            {(expandedSection === 'errorPatterns' || expandedSection === 'all') && (
              <div className="mt-4">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={errorPatterns}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="pattern" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#ef4444" name="Error Count" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {/* Time Distribution */}
        <div className="bg-white rounded-lg shadow p-6" data-chart="time-distribution">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('timeDistribution')}>
            <h2 className="text-lg font-semibold">Hourly Distribution</h2>
            {expandedSection === 'timeDistribution' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
          {(expandedSection === 'timeDistribution' || expandedSection === 'all') && (
            <div className="mt-4">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={timeDistributionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="count" stroke="#8b5cf6" fill="#c4b5fd" name="Log Entries" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Source Distribution */}
        <div className="bg-white rounded-lg shadow p-6" data-chart="source-distribution">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('sourceDistribution')}>
            <h2 className="text-lg font-semibold">Top Sources</h2>
            {expandedSection === 'sourceDistribution' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
          {(expandedSection === 'sourceDistribution' || expandedSection === 'all') && (
            <div className="mt-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={sourceDistributionData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={150} />
                  <Tooltip 
                    formatter={(value: number) => [value.toLocaleString(), 'Count']}
                    labelFormatter={(label) => {
                      const item = sourceDistributionData.find(d => d.name === label);
                      return item?.fullName || label;
                    }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" name="Count" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Log Entries Table */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('logEntries')}>
            <h2 className="text-lg font-semibold">Log Entries ({filteredEntries.length})</h2>
            {expandedSection === 'logEntries' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
          {expandedSection === 'logEntries' && (
            <div className="mt-4">
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Level</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredEntries.slice(0, 100).map((entry, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                          {entry.timestamp.split(' ')[1] || entry.timestamp}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            entry.level === 'ERROR' ? 'bg-red-100 text-red-800' :
                            entry.level === 'WARN' || entry.level === 'WARNING' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {entry.level}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate">
                          {entry.source || '-'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <div className="max-w-md">
                            <div className="truncate">{entry.message}</div>
                            {entry.details && (
                              <details className="mt-1">
                                <summary className="text-xs text-blue-600 cursor-pointer">Show details</summary>
                                <div className="mt-1 text-xs text-gray-500 font-mono whitespace-pre-wrap max-h-32 overflow-y-auto bg-gray-50 p-2 rounded">
                                  {entry.details}
                                </div>
                              </details>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredEntries.length > 100 && (
                  <div className="p-4 text-center text-gray-500">
                    Showing first 100 entries of {filteredEntries.length} total
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Original JMeter dashboard code...
  const totalRequests = results.length;
  const successfulRequests = results.filter(r => r.success).length;
  const errorRate = ((totalRequests - successfulRequests) / totalRequests) * 100;
  const avgResponseTime = results.reduce((acc, curr) => acc + (curr.responseTime || curr.elapsed), 0) / totalRequests;
  const throughput = (totalRequests / (results[results.length - 1].timeStamp - results[0].timeStamp)) * 1000;
  const totalBytes = results.reduce((acc, curr) => acc + curr.bytes, 0);
  const avgBytes = totalBytes / totalRequests;
  const maxThreads = Math.max(...results.map(r => r.allThreads || 0));

  const responseTimeDistribution = results.reduce((acc: Record<string, number>, curr) => {
    const responseTime = curr.responseTime || curr.elapsed;
    const range = Math.floor(responseTime / 100) * 100;
    const key = `${range}-${range + 99}ms`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const distributionData = Object.entries(responseTimeDistribution).map(([range, count]) => ({
    range,
    count,
    percentage: (count / totalRequests) * 100,
  }));

  const bytesOverTime = results.map(result => ({
    timeStamp: result.timeStamp,
    bytes: result.bytes / 1024,
    responseTime: result.responseTime || result.elapsed,
  }));

  const hitsPerSecond = useMemo(() => 
    calculateTimeSeriesData(results, 1000),
    [results]
  );

  const threadsOverTime = results.map(result => ({
    timeStamp: result.timeStamp,
    threads: result.allThreads || 0
  }));

  const errorDistribution = useMemo(() => {
    const distribution = results
      .filter(r => !r.success)
      .reduce((acc: Record<string, number>, curr) => {
        const key = `${curr.responseCode} - ${curr.responseMessage}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});
    
    return Object.entries(distribution).map(([error, count]) => ({
      error,
      count,
      percentage: (count / totalRequests) * 100
    }));
  }, [results, totalRequests]);

  // Log which charts are being rendered for debugging
  console.log('Dashboard rendering with charts:', {
    hitsPerSecond: hitsPerSecond.length > 0,
    threadsOverTime: threadsOverTime.length > 0,
    responseTimeDistribution: distributionData.length > 0,
    errorDistribution: errorDistribution.length > 0,
    networkTraffic: bytesOverTime.length > 0,
    aggregateStats: stats.length > 0
  });

  return (
    <div className="p-6 space-y-6" ref={dashboardRef}>
      {/* Header with Export Button */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Performance Analysis Dashboard</h1>
          <div className="flex gap-2">
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <FileDown className="w-4 h-4" />
              {isExporting ? 'Exporting...' : 'Export PDF'}
            </button>
            <button
              onClick={() => toggleSection('all')}
              data-expand-all
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
            >
              Expand All Charts
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Requests</p>
              <p className="text-2xl font-semibold">{totalRequests.toLocaleString()}</p>
              <p className="text-sm text-gray-400 mt-1">
                Success: {successfulRequests.toLocaleString()}
              </p>
            </div>
            <Activity className="text-blue-500 w-8 h-8" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Error Rate</p>
              <p className="text-2xl font-semibold">{errorRate.toFixed(2)}%</p>
              <p className="text-sm text-gray-400 mt-1">
                Errors: {(totalRequests - successfulRequests).toLocaleString()}
              </p>
            </div>
            <AlertCircle className={`w-8 h-8 ${errorRate > 5 ? 'text-red-500' : 'text-green-500'}`} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Avg Response Time</p>
              <p className="text-2xl font-semibold">{avgResponseTime.toFixed(2)} ms</p>
              <p className="text-sm text-gray-400 mt-1">
                Max: {Math.max(...results.map(r => r.elapsed))} ms
              </p>
            </div>
            <Clock className="text-yellow-500 w-8 h-8" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Throughput</p>
              <p className="text-2xl font-semibold">{throughput.toFixed(2)}/sec</p>
              <p className="text-sm text-gray-400 mt-1">
                Avg Size: {(avgBytes / 1024).toFixed(2)} KB
              </p>
            </div>
            <Upload className="text-green-500 w-8 h-8" />
          </div>
        </div>
      </div>

      {/* Hits Per Second */}
      <div className="bg-white rounded-lg shadow p-6" data-chart="hits-per-second" data-chart-id="hits-per-second-1">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('hits')}>
          <h2 className="text-lg font-semibold">Hits Per Second</h2>
          {expandedSection === 'hits' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
        {(expandedSection === 'hits' || expandedSection === 'all') && (
          <div className="mt-4">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={hitsPerSecond}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={(value) => format(value, 'HH:mm:ss')}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => format(value, 'HH:mm:ss')}
                  formatter={(value: number) => [`${value} hits`, 'Hits']}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#8b5cf6" 
                  fill="#c4b5fd" 
                  name="Hits/sec"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Active Threads */}
      <div className="bg-white rounded-lg shadow p-6" data-chart="active-threads" data-chart-id="active-threads-1">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('threads')}>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">Active Threads</h2>
            <span className="text-sm text-gray-500">Max: {maxThreads}</span>
          </div>
          {expandedSection === 'threads' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
        {(expandedSection === 'threads' || expandedSection === 'all') && (
          <div className="mt-4">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={threadsOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timeStamp" 
                  tickFormatter={(value) => format(value, 'HH:mm:ss')}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => format(value, 'HH:mm:ss')}
                  formatter={(value: number) => [`${value} threads`, 'Active Threads']}
                />
                <Legend />
                <Line 
                  type="stepAfter" 
                  dataKey="threads" 
                  stroke="#0ea5e9" 
                  name="Thread Count" 
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Response Time Distribution */}
      <div className="bg-white rounded-lg shadow p-6" data-chart="response-time-distribution" data-chart-id="response-time-distribution-1">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('responseTime')}>
          <h2 className="text-lg font-semibold">Response Time Distribution</h2>
          {expandedSection === 'responseTime' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
        {(expandedSection === 'responseTime' || expandedSection === 'all') && (
          <div className="mt-4">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={results}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timeStamp" 
                  tickFormatter={(value) => format(value, 'HH:mm:ss')}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => format(value, 'HH:mm:ss')}
                  formatter={(value: number) => [`${value} ms`, 'Response Time']}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="elapsed" 
                  stroke="#3b82f6" 
                  fill="#93c5fd" 
                  name="Response Time"
                />
              </AreaChart>
            </ResponsiveContainer>

            <div className="mt-6">
              <h3 className="text-md font-semibold mb-4">Response Time Histogram</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={distributionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" name="Requests" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Error Distribution */}
      <div className="bg-white rounded-lg shadow p-6" data-chart="error-distribution" data-chart-id="error-distribution-1">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('errors')}>
          <h2 className="text-lg font-semibold">Error Distribution</h2>
          {expandedSection === 'errors' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
        {(expandedSection === 'errors' || expandedSection === 'all') && (
          <div className="mt-4">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={errorDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="error" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#ef4444" name="Errors" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Network Traffic */}
      <div className="bg-white rounded-lg shadow p-6" data-chart="network-traffic" data-chart-id="network-traffic-1">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('network')}>
          <h2 className="text-lg font-semibold">Network Traffic</h2>
          {expandedSection === 'network' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
        {(expandedSection === 'network' || expandedSection === 'all') && (
          <div className="mt-4">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={bytesOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timeStamp" 
                  tickFormatter={(value) => format(value, 'HH:mm:ss')}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => format(value, 'HH:mm:ss')}
                  formatter={(value: number) => [`${value.toFixed(2)} KB`, 'Response Size']}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="bytes" 
                  stroke="#10b981" 
                  name="Response Size" 
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Aggregate Statistics */}
      <div className="bg-white rounded-lg shadow p-6" data-chart="aggregate-statistics" data-chart-id="aggregate-statistics-1">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('stats')}>
          <h2 className="text-lg font-semibold">Aggregate Statistics</h2>
          {expandedSection === 'stats' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
        {(expandedSection === 'stats' || expandedSection === 'all') && (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Label</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Samples</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average (ms)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Min (ms)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Max (ms)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">90th %ile</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">95th %ile</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">99th %ile</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Error %</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Throughput</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bandwidth (KB/s)</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stats.map((stat, index) => (
                  <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{stat.label}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.samples}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.average.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.min}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.max}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.percentile90}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.percentile95}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.percentile99}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.errorRate.toFixed(2)}%</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.throughput.toFixed(2)}/sec</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.bandwidth.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};