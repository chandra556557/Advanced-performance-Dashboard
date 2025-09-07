import React, { useState } from 'react';
import { FileText, Download, Eye, X } from 'lucide-react';
import { JMeterResult, AggregateStats, LogAnalysis } from '../types';

interface PDFPreviewProps {
  results: JMeterResult[];
  stats: AggregateStats[];
  logAnalysis: LogAnalysis | null;
}

export const PDFPreview: React.FC<PDFPreviewProps> = ({ results, stats, logAnalysis }) => {
  const [showPreview, setShowPreview] = useState(false);

  const getPreviewContent = () => {
    const totalRequests = results.length;
    const successfulRequests = results.filter(r => r.success).length;
    const errorRate = ((totalRequests - successfulRequests) / totalRequests) * 100;
    const avgResponseTime = results.reduce((acc, curr) => acc + curr.elapsed, 0) / totalRequests;
    const totalBytes = results.reduce((acc, curr) => acc + curr.bytes, 0);

    // Error distribution
    const errorDistribution = results
      .filter(result => !result.success)
      .reduce((acc, result) => {
        acc[result.responseCode] = (acc[result.responseCode] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    // Network traffic by endpoint
    const trafficByEndpoint = results.reduce((acc, result) => {
      acc[result.label] = (acc[result.label] || 0) + result.bytes;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalRequests,
      successfulRequests,
      errorRate,
      avgResponseTime,
      totalBytes,
      errorDistribution,
      trafficByEndpoint
    };
  };

  const previewData = getPreviewContent();

  if (!showPreview) {
    return (
      <button
        onClick={() => setShowPreview(true)}
        className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        <Eye className="h-4 w-4 mr-2" />
        Preview PDF Content
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-full overflow-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Comprehensive PDF Report Preview</h3>
          <button
            onClick={() => setShowPreview(false)}
            className="text-gray-400 hover:text-gray-500"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Title Page Preview */}
          <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Title Page</h4>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Comprehensive Performance Analysis Report</h2>
              <p className="text-lg text-gray-600">Complete Analysis with All Charts & Modules</p>
              <p className="text-sm text-gray-500">Generated on: {new Date().toLocaleString()}</p>
              <p className="text-xs text-blue-600 font-medium">✨ No Page Limits - All Charts Included</p>
            </div>
          </div>

          {/* Executive Summary Preview */}
          <div className="border border-gray-200 rounded-lg p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Executive Summary</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p><strong>Total Requests:</strong> {previewData.totalRequests.toLocaleString()}</p>
                <p><strong>Successful Requests:</strong> {previewData.successfulRequests.toLocaleString()}</p>
                <p><strong>Error Rate:</strong> {previewData.errorRate.toFixed(2)}%</p>
              </div>
              <div>
                <p><strong>Average Response Time:</strong> {previewData.avgResponseTime.toFixed(2)} ms</p>
                <p><strong>Total Data Transferred:</strong> {(previewData.totalBytes / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
          </div>

          {/* Error Distribution Preview */}
          <div className="border border-gray-200 rounded-lg p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Error Distribution Analysis</h4>
            {Object.keys(previewData.errorDistribution).length > 0 ? (
              <div>
                <p className="text-sm text-gray-600 mb-3">This section will include:</p>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• Pie chart showing error distribution by response code</li>
                  <li>• Bar chart showing top endpoints with errors</li>
                  <li>• Detailed error breakdown table</li>
                </ul>
                <div className="mt-3 p-3 bg-red-50 rounded">
                  <p className="text-sm font-medium text-red-800">
                    {Object.keys(previewData.errorDistribution).length} error types detected:
                  </p>
                  <div className="mt-2 space-y-1">
                    {Object.entries(previewData.errorDistribution).map(([code, count]) => (
                      <p key={code} className="text-xs text-red-700">
                        HTTP {code}: {count} errors
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center p-4 bg-green-50 rounded">
                <p className="text-sm text-green-800">✅ No errors detected - excellent performance!</p>
              </div>
            )}
          </div>

          {/* Network Traffic Preview */}
          <div className="border border-gray-200 rounded-lg p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Network Traffic Analysis</h4>
            <p className="text-sm text-gray-600 mb-3">This section will include:</p>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• Network traffic summary with key metrics</li>
              <li>• Throughput over time line chart</li>
              <li>• Cumulative data transfer area chart</li>
              <li>• Traffic distribution by endpoint bar chart</li>
              <li>• Detailed traffic breakdown table</li>
            </ul>
            <div className="mt-3 p-3 bg-blue-50 rounded">
              <p className="text-sm font-medium text-blue-800">Network Summary:</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-blue-700">
                <p>Total Data: {(previewData.totalBytes / 1024 / 1024).toFixed(2)} MB</p>
                <p>Avg Response Size: {(previewData.totalBytes / previewData.totalRequests / 1024).toFixed(2)} KB</p>
                <p>Top Traffic Endpoint: {Object.entries(previewData.trafficByEndpoint).sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* All Charts Preview */}
          <div className="border border-gray-200 rounded-lg p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Complete Chart Collection</h4>
            <p className="text-sm text-gray-600 mb-3">This comprehensive report includes ALL available charts:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <h5 className="font-medium text-gray-800 mb-2">Performance Charts:</h5>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• Hits Per Second (Time Series)</li>
                  <li>• Response Time Distribution</li>
                  <li>• Response Time Histogram</li>
                  <li>• Active Threads Over Time</li>
                  <li>• Network Traffic Analysis</li>
                  <li>• Error Distribution Charts</li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium text-gray-800 mb-2">Enhanced Analysis:</h5>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• Enhanced Error Distribution</li>
                  <li>• Enhanced Network Traffic</li>
                  <li>• Throughput Analysis</li>
                  <li>• Bandwidth Utilization</li>
                  <li>• Cumulative Data Transfer</li>
                  <li>• Traffic by Endpoint</li>
                </ul>
              </div>
            </div>
            {logAnalysis && (
              <div className="mt-4">
                <h5 className="font-medium text-gray-800 mb-2">Log Analysis Charts:</h5>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• Log Level Distribution (Pie Chart)</li>
                  <li>• Error Pattern Analysis (Bar Chart)</li>
                  <li>• Hourly Log Distribution (Area Chart)</li>
                  <li>• Top Log Sources (Horizontal Bar Chart)</li>
                </ul>
              </div>
            )}
          </div>

          {/* Detailed Performance Metrics Preview */}
          <div className="border border-gray-200 rounded-lg p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Detailed Performance Metrics</h4>
            <p className="text-sm text-gray-600 mb-3">This section will include:</p>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• Complete performance table with all endpoints</li>
              <li>• Response time statistics (min, max, avg, percentiles)</li>
              <li>• Error rates by endpoint</li>
              <li>• Throughput metrics and bandwidth analysis</li>
              <li>• Detailed statistical breakdown</li>
            </ul>
            <div className="mt-3 p-3 bg-gray-50 rounded">
              <p className="text-sm font-medium text-gray-800">
                {stats.length} endpoints analyzed with complete metrics
              </p>
            </div>
          </div>

          {/* Log Analysis Preview (if available) */}
          {logAnalysis && (
            <div className="border border-gray-200 rounded-lg p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Log Analysis Details</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p><strong>Total Log Entries:</strong> {logAnalysis.entries.length.toLocaleString()}</p>
                  <p><strong>Error Entries:</strong> {logAnalysis.errorCount.toLocaleString()}</p>
                </div>
                <div>
                  <p><strong>Warning Entries:</strong> {logAnalysis.warningCount.toLocaleString()}</p>
                  <p><strong>Log Error Rate:</strong> {((logAnalysis.errorCount / logAnalysis.entries.length) * 100).toFixed(2)}%</p>
                </div>
              </div>
            </div>
          )}

          {/* Recommendations Preview */}
          <div className="border border-gray-200 rounded-lg p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Recommendations</h4>
            <p className="text-sm text-gray-600 mb-3">This section will include:</p>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• Performance optimization recommendations</li>
              <li>• Error handling suggestions</li>
              <li>• Infrastructure scaling advice</li>
              <li>• Monitoring and alerting recommendations</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={() => setShowPreview(false)}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};