import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { Upload, FileText, Brain, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

interface JTLAnalysisResult {
  id: string;
  filename: string;
  status: 'processing' | 'completed' | 'error';
  uploadedAt: string;
  metrics?: {
    totalRequests: number;
    avgResponseTime: number;
    throughput: number;
    errorRate: number;
    p95ResponseTime: number;
    p99ResponseTime: number;
  };
  aiInsights?: {
    performanceTrend: 'improving' | 'degrading' | 'stable';
    bottlenecks: string[];
    recommendations: string[];
    riskLevel: 'low' | 'medium' | 'high';
    anomalies: Array<{
      type: string;
      description: string;
      severity: 'low' | 'medium' | 'high';
    }>;
  };
}

interface DashboardData {
  recentAnalyses: JTLAnalysisResult[];
  totalAnalyses: number;
  avgPerformanceScore: number;
  criticalIssues: number;
}

const AIJTLDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<JTLAnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_BASE_URL = 'http://localhost:3002/api';

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/analytics/dashboard`);
      if (!response.ok) throw new Error('Failed to fetch dashboard data');
      const data = await response.json();
      setDashboardData(data);
      setError(null);
    } catch (err) {
      setError('Unable to connect to AI backend service. Please ensure the backend is running.');
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch analysis results
  const fetchAnalysisResults = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/jtl/analyses`);
      if (!response.ok) throw new Error('Failed to fetch analysis results');
      const data = await response.json();
      setAnalysisResults(data.analyses || []);
    } catch (err) {
      console.error('Analysis results fetch error:', err);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    fetchAnalysisResults();
    
    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
      fetchAnalysisResults();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchDashboardData, fetchAnalysisResults]);

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.jtl') && !file.name.endsWith('.csv')) {
      setError('Please select a valid JTL or CSV file');
      return;
    }

    setSelectedFile(file);
    setIsUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('jtlFile', file);

      const xhr = new XMLHttpRequest();
      
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = (event.loaded / event.total) * 100;
          setUploadProgress(progress);
        }
      };

      xhr.onload = async () => {
        if (xhr.status === 200) {
          const result = JSON.parse(xhr.responseText);
          setUploadProgress(100);
          
          // Start AI analysis
          await startAIAnalysis(result.analysisId);
          
          // Refresh data
          fetchAnalysisResults();
          fetchDashboardData();
        } else {
          throw new Error('Upload failed');
        }
      };

      xhr.onerror = () => {
        throw new Error('Upload failed');
      };

      xhr.open('POST', `${API_BASE_URL}/jtl/upload`);
      xhr.send(formData);
    } catch (err) {
      setError('Failed to upload file. Please try again.');
      console.error('Upload error:', err);
    } finally {
      setIsUploading(false);
      setSelectedFile(null);
    }
  };

  // Start AI analysis
  const startAIAnalysis = async (analysisId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/jtl/analyze/${analysisId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (!response.ok) throw new Error('AI analysis failed');
      
      const result = await response.json();
      console.log('AI Analysis completed:', result);
    } catch (err) {
      console.error('AI analysis error:', err);
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600';
      case 'processing': return 'text-blue-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  // Get risk level color
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'high': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Loading AI JTL Dashboard...</span>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI JTL Performance Analyzer</h1>
          <p className="text-gray-600 mt-1">Upload and analyze JTL files with AI-powered insights</p>
        </div>
        <div className="flex items-center space-x-2">
          <Brain className="h-6 w-6 text-blue-600" />
          <span className="text-sm font-medium text-blue-600">AI Powered</span>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">{error}</AlertDescription>
        </Alert>
      )}

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="h-5 w-5" />
            <span>Upload JTL File</span>
          </CardTitle>
          <CardDescription>
            Upload your JMeter JTL file for AI-powered performance analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <FileText className="w-8 h-8 mb-4 text-gray-500" />
                  <p className="mb-2 text-sm text-gray-500">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">JTL or CSV files only</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept=".jtl,.csv"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                />
              </label>
            </div>
            
            {isUploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Uploading {selectedFile?.name}...</span>
                  <span>{Math.round(uploadProgress)}%</span>
                </div>
                <Progress value={uploadProgress} className="w-full" />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dashboard Stats */}
      {dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <FileText className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Analyses</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardData.totalAnalyses}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Avg Performance Score</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardData.avgPerformanceScore}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertTriangle className="h-8 w-8 text-red-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Critical Issues</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardData.criticalIssues}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Brain className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">AI Insights</p>
                  <p className="text-2xl font-bold text-gray-900">{analysisResults.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Analyses */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Analyses</CardTitle>
          <CardDescription>Latest JTL file analyses with AI insights</CardDescription>
        </CardHeader>
        <CardContent>
          {analysisResults.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No analyses yet. Upload a JTL file to get started.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {analysisResults.slice(0, 5).map((analysis) => (
                <div key={analysis.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">{analysis.filename}</span>
                      <span className={`text-sm ${getStatusColor(analysis.status)}`}>
                        {analysis.status}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(analysis.uploadedAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {analysis.metrics && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                      <div>
                        <p className="text-xs text-gray-500">Avg Response Time</p>
                        <p className="font-semibold">{analysis.metrics.avgResponseTime}ms</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Throughput</p>
                        <p className="font-semibold">{analysis.metrics.throughput}/sec</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Error Rate</p>
                        <p className="font-semibold">{analysis.metrics.errorRate}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Total Requests</p>
                        <p className="font-semibold">{analysis.metrics.totalRequests}</p>
                      </div>
                    </div>
                  )}
                  
                  {analysis.aiInsights && (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(analysis.aiInsights.riskLevel)}`}>
                          {analysis.aiInsights.riskLevel.toUpperCase()} RISK
                        </span>
                        <span className="text-sm text-gray-600">
                          Trend: {analysis.aiInsights.performanceTrend}
                        </span>
                      </div>
                      
                      {analysis.aiInsights.recommendations.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">AI Recommendations:</p>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {analysis.aiInsights.recommendations.slice(0, 2).map((rec, idx) => (
                              <li key={idx} className="flex items-start space-x-1">
                                <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AIJTLDashboard;