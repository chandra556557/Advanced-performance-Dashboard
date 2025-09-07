import React, { useState, useCallback, useEffect } from 'react';
import { JMeterResult, AggregateStats, LogAnalysis, EnhancedLogAnalysis } from '../types';
import { Activity, AlertCircle, Clock, FileText, TrendingUp, Users, FileDown, Shield, Target, Zap } from 'lucide-react';
import { exportDashboardContentToPDF, exportLogAnalysisToPDF } from '../utils/pdfExporter';
import { exportEnterprisePDF } from '../utils/enterprisePdfExporter';
import { LogAnomalyService } from '../utils/logAnomalyService';

interface OverviewDashboardProps {
  results: JMeterResult[];
  stats: AggregateStats[];
  logAnalysis: LogAnalysis | null;
  hasData: boolean;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  results,
  stats,
  logAnalysis,
  hasData
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [enhancedAnalysis, setEnhancedAnalysis] = useState<EnhancedLogAnalysis | null>(null);
  const [anomalyService] = useState(() => new LogAnomalyService());

  useEffect(() => {
    if (logAnalysis && results.length > 0) {
      const performanceData = results.map(result => {
        const responseTime = result.responseTime || result.elapsed;
        return {
          timestamp: new Date(result.timeStamp),
          responseTime,
          throughput: 1000 / responseTime, // requests per second
          errorRate: result.success ? 0 : 1,
          cpuUsage: Math.random() * 100, // Mock data
          memoryUsage: Math.random() * 100, // Mock data
          source: 'jmeter'
        };
      });

      const enhanced = anomalyService.analyzeLogs(logAnalysis, performanceData);
      setEnhancedAnalysis(enhanced);
    }
  }, [logAnalysis, results, anomalyService]);

  const handleExportPDF = useCallback(async () => {
    setIsExporting(true);
    try {
      if (logAnalysis) {
        await exportLogAnalysisToPDF(logAnalysis, {
          filename: `overview-log-analysis-${new Date().toISOString().split('T')[0]}.pdf`,
          title: 'Overview - Log Analysis Report'
        });
      } else if (results.length > 0) {
        const { exportComprehensivePDF } = await import('../utils/comprehensivePdfExporter');
        await exportComprehensivePDF(results, stats, logAnalysis, {
          filename: `comprehensive-overview-report-${new Date().toISOString().split('T')[0]}.pdf`,
          title: 'Comprehensive Overview Report',
          companyName: 'Performance Analysis Team',
          includeAllCharts: true,
          includeDetailedTables: true,
          includeRecommendations: true
        });
      } else {
        alert('No data available to export. Please upload a file first.');
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert(`Failed to export PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsExporting(false);
    }
  }, [logAnalysis, results, stats]);

  if (!hasData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Welcome to Performance Analysis Dashboard</h2>
          <p className="text-gray-600 mb-6">Upload a JTL file or log file to get started with analysis.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl">
            <div className="bg-blue-50 p-4 rounded-lg">
              <Activity className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <h3 className="font-semibold text-blue-900">Performance Analysis</h3>
              <p className="text-sm text-blue-700">Analyze JMeter test results</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <FileText className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <h3 className="font-semibold text-green-900">Log Analysis</h3>
              <p className="text-sm text-green-700">Parse and analyze log files</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <h3 className="font-semibold text-purple-900">Reports</h3>
              <p className="text-sm text-purple-700">Generate detailed reports</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalRequests = results.length;
  const successfulRequests = results.filter(r => r.success).length;
  const errorRate = totalRequests > 0 ? ((totalRequests - successfulRequests) / totalRequests) * 100 : 0;
  const avgResponseTime = totalRequests > 0 ? results.reduce((acc, curr) => acc + curr.elapsed, 0) / totalRequests : 0;

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Overview Dashboard</h1>
            <p className="text-gray-600">Summary of all performance and log analysis data</p>
          </div>
          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <FileDown className="w-4 h-4" />
            {isExporting ? 'Exporting...' : 'Export PDF'}
          </button>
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
              <p className="text-sm text-gray-500">Log Entries</p>
              <p className="text-2xl font-semibold">{logAnalysis?.entries.length.toLocaleString() || '0'}</p>
              <p className="text-sm text-gray-400 mt-1">
                Errors: {logAnalysis?.errorCount.toLocaleString() || '0'}
              </p>
            </div>
            <FileText className="text-green-500 w-8 h-8" />
          </div>
        </div>
      </div>

      {/* Enhanced Analysis Cards */}
      {enhancedAnalysis && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Anomaly Score</p>
                <p className="text-2xl font-semibold">{enhancedAnalysis.anomalyScore.toFixed(2)}</p>
                <p className="text-sm text-gray-400 mt-1">
                  {enhancedAnalysis.anomalyScore > 0.7 ? 'High Risk' : enhancedAnalysis.anomalyScore > 0.4 ? 'Medium Risk' : 'Low Risk'}
                </p>
              </div>
              <Shield className={`w-8 h-8 ${
                enhancedAnalysis.anomalyScore > 0.7 ? 'text-red-500' : 
                enhancedAnalysis.anomalyScore > 0.4 ? 'text-yellow-500' : 'text-green-500'
              }`} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Log Templates</p>
                <p className="text-2xl font-semibold">{enhancedAnalysis.templateClusters.length}</p>
                <p className="text-sm text-gray-400 mt-1">
                  Patterns identified
                </p>
              </div>
              <Target className="text-blue-500 w-8 h-8" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Alerts</p>
                <p className="text-2xl font-semibold">{enhancedAnalysis.alerts.filter(a => a.status === 'active').length}</p>
                <p className="text-sm text-gray-400 mt-1">
                  Critical: {enhancedAnalysis.alerts.filter(a => a.severity === 'critical' && a.status === 'active').length}
                </p>
              </div>
              <Zap className={`w-8 h-8 ${
                enhancedAnalysis.alerts.filter(a => a.severity === 'critical' && a.status === 'active').length > 0 ? 'text-red-500' : 'text-orange-500'
              }`} />
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Activity className="w-6 h-6 text-blue-600" />
            <div className="text-left">
              <div className="font-medium text-gray-900">Performance Analysis</div>
              <div className="text-sm text-gray-500">View detailed performance metrics</div>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <AlertCircle className="w-6 h-6 text-red-600" />
            <div className="text-left">
              <div className="font-medium text-gray-900">Error Analysis</div>
              <div className="text-sm text-gray-500">Analyze error patterns</div>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <FileText className="w-6 h-6 text-green-600" />
            <div className="text-left">
              <div className="font-medium text-gray-900">Log Analysis</div>
              <div className="text-sm text-gray-500">View log file analysis</div>
            </div>
          </button>

          {enhancedAnalysis && (
            <button className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Shield className="w-6 h-6 text-purple-600" />
              <div className="text-left">
                <div className="font-medium text-gray-900">Anomaly Detection</div>
                <div className="text-sm text-gray-500">AI-powered log anomaly analysis</div>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Enhanced Analysis Summary */}
      {enhancedAnalysis && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Enhanced Analysis Summary</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-md font-medium text-gray-900 mb-2">Top Log Templates</h3>
              <div className="space-y-2">
                {enhancedAnalysis.templateClusters.slice(0, 3).map((cluster, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-700 truncate">{cluster.template}</span>
                    <span className="text-xs text-gray-500">{cluster.count} occurrences</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-md font-medium text-gray-900 mb-2">Recent Alerts</h3>
              <div className="space-y-2">
                {enhancedAnalysis.alerts.slice(0, 3).map((alert, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-700">{alert.message}</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      alert.severity === 'critical' ? 'bg-red-100 text-red-800' :
                      alert.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                      alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {alert.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
