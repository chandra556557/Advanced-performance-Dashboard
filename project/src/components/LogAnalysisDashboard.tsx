import React, { useState } from 'react';
import { Upload, FileText, TrendingUp, AlertTriangle, Globe, Monitor, Clock, Users, Brain, Shield, Target, Lightbulb, Bell, Sparkles } from 'lucide-react';
import { LogAnalysisResponse } from '../services/logAnalysisApi';
import { UniversalLogUpload } from './UniversalLogUpload';
import { AdvancedAnalytics } from './AdvancedAnalytics';
import AILogAnalysisDashboard from './AILogAnalysisDashboard';
import { AILogAnalysisService } from '../services/aiLogAnalysisService';

export const LogAnalysisDashboard: React.FC = () => {
  const [analysis, setAnalysis] = useState<LogAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAIDashboard, setShowAIDashboard] = useState(false);

  const handleAnalysisComplete = (result: LogAnalysisResponse) => {
    setAnalysis(result);
    setError(null);
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setAnalysis(null);
  };

  if (!analysis) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-6">
              <FileText className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Server Log Analysis
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Upload and analyze your server logs to gain insights into traffic patterns, 
              performance metrics, error trends, and user behavior across your applications.
            </p>
          </div>

          {/* Supported Formats Info */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                  <FileText className="h-5 w-5 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Apache Logs</h3>
              </div>
              <p className="text-sm text-gray-600">Common & Combined Log Format</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                  <Monitor className="h-5 w-5 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Nginx Logs</h3>
              </div>
              <p className="text-sm text-gray-600">Standard access log format</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900">IIS Logs</h3>
              </div>
              <p className="text-sm text-gray-600">W3C Extended Log Format</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
                  <Globe className="h-5 w-5 text-orange-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Custom Format</h3>
              </div>
              <p className="text-sm text-gray-600">Define your own pattern</p>
            </div>
          </div>

          {/* Analysis Features */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              Comprehensive Log Analysis Features
            </h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Traffic Patterns</h3>
                <p className="text-sm text-gray-600">Request count and rate over time, peak hours analysis</p>
              </div>

              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mb-4">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Error Analysis</h3>
                <p className="text-sm text-gray-600">Response codes distribution, error trends and patterns</p>
              </div>

              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-4">
                  <Clock className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Performance</h3>
                <p className="text-sm text-gray-600">Top endpoints, slowest requests, response time analysis</p>
              </div>

              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mb-4">
                  <Globe className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Geographic</h3>
                <p className="text-sm text-gray-600">Requests by country and city, global traffic patterns</p>
              </div>

              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full mb-4">
                  <Monitor className="h-6 w-6 text-yellow-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">User Agents</h3>
                <p className="text-sm text-gray-600">Browser and OS analysis, bot traffic detection</p>
              </div>

              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-100 rounded-full mb-4">
                  <Users className="h-6 w-6 text-indigo-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">User Behavior</h3>
                <p className="text-sm text-gray-600">Unique visitors, session patterns, usage analytics</p>
              </div>
            </div>
          </div>

          {/* AI-Powered Analysis Highlight */}
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-8 shadow-lg border border-purple-200 mb-12">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full mb-4">
                <Brain className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                AI-Powered Log Analysis
              </h2>
              <p className="text-lg text-gray-600">
                Advanced machine learning algorithms provide intelligent insights and automated recommendations
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center mb-3">
                  <Shield className="h-6 w-6 text-red-600 mr-2" />
                  <h3 className="font-semibold text-gray-900">Security Threats</h3>
                </div>
                <p className="text-sm text-gray-600">Automated detection of suspicious patterns, brute force attacks, and security vulnerabilities</p>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center mb-3">
                  <Target className="h-6 w-6 text-blue-600 mr-2" />
                  <h3 className="font-semibold text-gray-900">Anomaly Detection</h3>
                </div>
                <p className="text-sm text-gray-600">Identify unusual traffic patterns, error spikes, and performance anomalies</p>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center mb-3">
                  <Lightbulb className="h-6 w-6 text-yellow-600 mr-2" />
                  <h3 className="font-semibold text-gray-900">Smart Recommendations</h3>
                </div>
                <p className="text-sm text-gray-600">Actionable insights and prioritized recommendations for optimization</p>
              </div>
            </div>
          </div>

          {/* Universal Log Upload */}
          <UniversalLogUpload 
            onAnalysisComplete={handleAnalysisComplete}
            onError={handleError}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Log Analysis Results
            </h1>
            <p className="text-gray-600">
              Analyzed {(analysis.result?.totalEntries || 0).toLocaleString()} log entries • 
              Format: {analysis.detectedLogType || 'Unknown'} • 
              Processing time: {analysis.metadata?.processingTime || 0}ms
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowAIDashboard(!showAIDashboard)}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 flex items-center space-x-2"
            >
              <Brain className="h-4 w-4" />
              <span>{showAIDashboard ? 'Hide AI Dashboard' : 'Show AI Dashboard'}</span>
            </button>
            <button
              onClick={() => setAnalysis(null)}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Upload New File
            </button>
          </div>
        </div>

        {/* AI Dashboard or Standard Results */}
        {showAIDashboard ? (
          <AILogAnalysisDashboard 
            analysis={analysis}
            onRefresh={() => {
              // Refresh logic here
              console.log('Refreshing AI analysis...');
              // You can implement actual refresh logic here
              // For example, re-analyze the current log file
            }}
            onExport={(format) => {
              // Export logic here
              console.log(`Exporting to ${format}...`);
              // You can implement actual export logic here
              // For example, export the analysis results to PDF/CSV
            }}
          />
        ) : (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full mb-4">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Analysis Complete!
              </h2>
              <p className="text-gray-600">
                Your log file has been successfully analyzed. Click "Show AI Dashboard" to view intelligent insights and recommendations.
              </p>
            </div>

            {/* Quick Stats */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {analysis.result?.totalEntries?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-gray-600">Total Entries</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {analysis.result?.aiInsights?.healthScore || 0}%
                </div>
                <div className="text-sm text-gray-600">Health Score</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {analysis.result?.aiInsights?.anomalies?.length || 0}
                </div>
                <div className="text-sm text-gray-600">Anomalies</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {analysis.result?.aiInsights?.securityThreats?.length || 0}
                </div>
                <div className="text-sm text-gray-600">Security Threats</div>
              </div>
            </div>

            {/* Call to Action */}
            <div className="text-center">
              <button
                onClick={() => setShowAIDashboard(true)}
                className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 flex items-center space-x-2 mx-auto"
              >
                <Brain className="h-5 w-5" />
                <span>View AI-Powered Insights</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};