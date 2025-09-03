import React, { memo } from 'react';
import { BarChart3 } from 'lucide-react';
import { AIAnalysisResult } from '../../services/modernAIService';

interface PerformanceTabProps {
  aiAnalysis: AIAnalysisResult | null;
  basicAnalysis: any;
}

const PerformanceTab: React.FC<PerformanceTabProps> = memo(({ aiAnalysis, basicAnalysis }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <BarChart3 className="h-5 w-5 text-blue-600 mr-2" />
          Performance Analysis
        </h3>
        
        {aiAnalysis ? (
          <div className="space-y-4">
            <p className="text-gray-600">
              AI analysis shows a performance grade of <strong>{aiAnalysis.insights.performanceGrade}</strong> 
              with <strong>{aiAnalysis.insights.riskLevel}</strong> risk level.
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Response Time Analysis</h4>
                <p className="text-sm text-blue-700">
                  Average: {aiAnalysis.insights.keyMetrics.averageResponseTime.toFixed(0)}ms<br/>
                  P95: {aiAnalysis.insights.keyMetrics.p95ResponseTime.toFixed(0)}ms<br/>
                  P99: {aiAnalysis.insights.keyMetrics.p99ResponseTime.toFixed(0)}ms
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-medium text-green-900 mb-2">Quality Metrics</h4>
                <p className="text-sm text-green-700">
                  Error Rate: {aiAnalysis.insights.keyMetrics.errorRate.toFixed(2)}%<br/>
                  Anomalies: {aiAnalysis.insights.keyMetrics.totalAnomalies}<br/>
                  Trends: {aiAnalysis.insights.keyMetrics.trendsDetected}
                </p>
              </div>
            </div>
          </div>
        ) : basicAnalysis ? (
          <div className="space-y-4">
            <p className="text-gray-600">Basic performance analysis of your JMeter test results.</p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Request Statistics</h4>
                <p className="text-sm text-gray-700">
                  Total: {basicAnalysis.totalRequests}<br/>
                  Successful: {basicAnalysis.successfulRequests}<br/>
                  Failed: {basicAnalysis.totalRequests - basicAnalysis.successfulRequests}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Response Times</h4>
                <p className="text-sm text-gray-700">
                  Average: {basicAnalysis.avgResponseTime.toFixed(0)}ms<br/>
                  Max: {basicAnalysis.maxResponseTime.toFixed(0)}ms<br/>
                  Min: {basicAnalysis.minResponseTime.toFixed(0)}ms
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 text-blue-500" />
            <p>Performance analysis will be displayed here</p>
          </div>
        )}
      </div>
    </div>
  );
});

PerformanceTab.displayName = 'PerformanceTab';

export default PerformanceTab;