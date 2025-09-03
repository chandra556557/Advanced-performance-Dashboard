import React, { useState } from 'react';
import { BarChart3, TrendingUp, AlertTriangle, CheckCircle, Info, Download, FileText } from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { exportAggregateStatsToCSV, exportDetailedAnalysisToCSV, exportSummaryReportToCSV } from '../utils/csvExport';


interface AggregateDataViewerProps {
  jmeterAnalysis: JMeterAnalysis;
}

export const AggregateDataViewer: React.FC<AggregateDataViewerProps> = ({ jmeterAnalysis }) => {
  const [sortBy, setSortBy] = useState<'samples' | 'average' | 'errorRate' | 'throughput'>('samples');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const sortedStats = [...jmeterAnalysis.stats].sort((a, b) => {
    const aValue = a[sortBy];
    const bValue = b[sortBy];
    
    if (sortOrder === 'asc') {
      return aValue - bValue;
    } else {
      return bValue - aValue;
    }
  });

  const handleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const getPerformanceStatus = (stat: any) => {
    if (stat.errorRate > 5) return 'critical';
    if (stat.errorRate > 1) return 'warning';
    if (stat.average > 2000) return 'warning';
    return 'good';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'critical':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'warning':
        return <Info className="w-4 h-4 text-yellow-500" />;
      default:
        return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-green-50 border-green-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Endpoints</p>
              <p className="text-2xl font-bold">{jmeterAnalysis.stats.length}</p>
            </div>
            <BarChart3 className="w-8 h-8 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Avg Response Time</p>
              <p className="text-2xl font-bold">{Math.round(jmeterAnalysis.averageResponseTime)}ms</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Total Samples</p>
              <p className="text-2xl font-bold">{jmeterAnalysis.totalSamples.toLocaleString()}</p>
            </div>
            <BarChart3 className="w-8 h-8 text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm">Error Rate</p>
              <p className="text-2xl font-bold">
                {((jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100).toFixed(2)}%
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-200" />
          </div>
        </div>
      </div>

      {/* Detailed Statistics Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Endpoint Performance Analysis</h3>
              <p className="text-sm text-gray-600 mt-1">
                Detailed statistics for each endpoint from your JMeter aggregate report
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {/* CSV Export Options */}
              <div className="flex gap-2">
                <button
                  onClick={() => exportSummaryReportToCSV(jmeterAnalysis)}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                >
                  <FileText className="w-4 h-4" />
                  Summary CSV
                </button>
                <button
                  onClick={() => exportDetailedAnalysisToCSV(jmeterAnalysis)}
                  className="flex items-center gap-2 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
                >
                  <Download className="w-4 h-4" />
                  Detailed CSV
                </button>
                <button
                  onClick={() => exportAggregateStatsToCSV(jmeterAnalysis.stats)}
                  className="flex items-center gap-2 px-3 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors text-sm"
                >
                  <BarChart3 className="w-4 h-4" />
                  Raw Stats CSV
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Endpoint
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('samples')}
                >
                  Samples {sortBy === 'samples' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('average')}
                >
                  Avg Response {sortBy === 'average' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Percentiles (90/95/99)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Min/Max
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('errorRate')}
                >
                  Error Rate {sortBy === 'errorRate' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('throughput')}
                >
                  Throughput {sortBy === 'throughput' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedStats.map((stat, index) => {
                const status = getPerformanceStatus(stat);
                return (
                  <tr key={index} className={`hover:bg-gray-50 ${getStatusColor(status)} border-l-4`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(status)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900" title={stat.label}>
                        {stat.label.length > 30 ? `${stat.label.substring(0, 30)}...` : stat.label}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">
                        {stat.samples.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <span className={`font-medium ${stat.average > 2000 ? 'text-red-600' : stat.average > 1000 ? 'text-yellow-600' : 'text-green-600'}`}>
                          {Math.round(stat.average)}ms
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Median: {Math.round(stat.median)}ms
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {Math.round(stat.percentile90)} / {Math.round(stat.percentile95)} / {Math.round(stat.percentile99)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {Math.round(stat.min)} / {Math.round(stat.max)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm font-medium ${stat.errorRate > 5 ? 'text-red-600' : stat.errorRate > 1 ? 'text-yellow-600' : 'text-green-600'}`}>
                        {stat.errorRate.toFixed(2)}%
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {stat.throughput.toFixed(2)} req/s
                      </div>
                      <div className="text-xs text-gray-500">
                        {stat.bandwidth.toFixed(2)} KB/s
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Recommendations */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Recommendations</h3>
        <div className="space-y-3">
          {jmeterAnalysis.stats.filter(s => s.errorRate > 5).length > 0 && (
            <div className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg border border-red-200">
              <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800">High Error Rate Detected</p>
                <p className="text-sm text-red-700">
                  {jmeterAnalysis.stats.filter(s => s.errorRate > 5).length} endpoint(s) have error rates above 5%. 
                  Investigate server logs and consider load balancing.
                </p>
              </div>
            </div>
          )}
          
          {jmeterAnalysis.stats.filter(s => s.average > 2000).length > 0 && (
            <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <Info className="w-5 h-5 text-yellow-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-800">Slow Response Times</p>
                <p className="text-sm text-yellow-700">
                  {jmeterAnalysis.stats.filter(s => s.average > 2000).length} endpoint(s) have response times above 2 seconds. 
                  Consider optimizing database queries and caching.
                </p>
              </div>
            </div>
          )}
          
          {jmeterAnalysis.stats.every(s => s.errorRate < 1 && s.average < 1000) && (
            <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-800">Excellent Performance</p>
                <p className="text-sm text-green-700">
                  All endpoints are performing well with low error rates and fast response times.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};