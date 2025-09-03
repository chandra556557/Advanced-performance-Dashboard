import React, { useState, useEffect } from 'react';
import { Brain, AlertTriangle, Bug, Shield, Zap, Target, Activity, BarChart3, Clock, CheckCircle, XCircle, Info, Loader2, Sparkles } from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { AIAnalysisResult } from '../types/aiAnalysis';
import { EnterpriseAIEngine } from '../utils/enterpriseAIEngine';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';

interface AIErrorDashboardProps {
  jmeterAnalysis: JMeterAnalysis;
}

export const AIErrorDashboard: React.FC<AIErrorDashboardProps> = ({ jmeterAnalysis }) => {
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'errors' | 'remediation' | 'ai-insights'>('overview');

  // Error analysis
  const errorAnalysis = React.useMemo(() => {
    if (!jmeterAnalysis || !jmeterAnalysis.results) return null;
    
    const errorResults = jmeterAnalysis.results.filter(result => !result.success);
    if (errorResults.length === 0) return null;

    const totalErrors = errorResults.length;
    const errorRate = (totalErrors / jmeterAnalysis.results.length) * 100;

    // Group errors by type
    const errorGroups = errorResults.reduce((groups, result) => {
      const errorType = result.errorMessage || result.responseCode || 'Unknown Error';
      if (!groups[errorType]) {
        groups[errorType] = [];
      }
      groups[errorType].push(result);
      return groups;
    }, {} as Record<string, any[]>);

    // Generate remediation strategies
    const remediations = Object.entries(errorGroups).map(([errorType, errors]) => {
      const severity = errors.length > totalErrors * 0.3 ? 'critical' :
                      errors.length > totalErrors * 0.15 ? 'high' :
                      errors.length > totalErrors * 0.05 ? 'medium' : 'low';
      
      return {
        id: `remediation-${errorType}`,
        errorType,
        severity,
        count: errors.length,
        description: `Remediation for ${errorType} errors`,
        rootCause: analyzeRootCause(errorType),
        immediateActions: generateImmediateActions(errorType),
        shortTermActions: generateShortTermActions(errorType),
        longTermActions: generateLongTermActions(errorType),
        priority: severity === 'critical' ? 'immediate' :
                  severity === 'high' ? 'urgent' :
                  severity === 'medium' ? 'high' : 'medium'
      };
    });

    return {
      totalErrors,
      errorRate,
      errorGroups,
      remediations
    };
  }, [jmeterAnalysis]);

  const analyzeRootCause = (errorType: string): string => {
    if (errorType.includes('500')) return 'Server-side application error or database connectivity issue';
    if (errorType.includes('404')) return 'Resource not found or incorrect endpoint configuration';
    if (errorType.includes('403')) return 'Authentication or authorization failure';
    if (errorType.includes('timeout')) return 'Network latency or server overload';
    if (errorType.includes('connection')) return 'Network connectivity or DNS resolution issue';
    return 'Unknown root cause - requires further investigation';
  };

  const generateImmediateActions = (errorType: string): string[] => {
    const actions: string[] = [];
    if (errorType.includes('500')) {
      actions.push('Check server logs for application errors');
      actions.push('Verify database connectivity and connection pool');
      actions.push('Monitor server resources (CPU, memory, disk)');
    }
    if (errorType.includes('404')) {
      actions.push('Verify endpoint URLs and routing configuration');
      actions.push('Check API documentation for correct endpoints');
    }
    if (errorType.includes('timeout')) {
      actions.push('Increase timeout values for slow operations');
      actions.push('Check network connectivity and latency');
    }
    return actions;
  };

  const generateShortTermActions = (errorType: string): string[] => {
    const actions: string[] = [];
    if (errorType.includes('500')) {
      actions.push('Implement proper error handling and logging');
      actions.push('Add circuit breakers for external dependencies');
    }
    if (errorType.includes('404')) {
      actions.push('Implement proper URL validation and error pages');
    }
    if (errorType.includes('timeout')) {
      actions.push('Implement request queuing and retry logic');
    }
    return actions;
  };

  const generateLongTermActions = (errorType: string): string[] => {
    const actions: string[] = [];
    if (errorType.includes('500')) {
      actions.push('Implement comprehensive monitoring and alerting');
      actions.push('Add comprehensive unit and integration testing');
    }
    if (errorType.includes('404')) {
      actions.push('Add comprehensive API testing and validation');
    }
    if (errorType.includes('timeout')) {
      actions.push('Optimize database queries and external API calls');
    }
    return actions;
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'immediate': return 'text-red-600 bg-red-50 border-red-200';
      case 'urgent': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'high': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'medium': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  // AI analysis
  useEffect(() => {
    if (jmeterAnalysis) {
      performAIAnalysis();
    }
  }, [jmeterAnalysis]);

  const performAIAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const aiEngine = new EnterpriseAIEngine({
        enabledFeatures: {
          patternRecognition: true,
          predictiveAnalytics: true,
          rootCauseAnalysis: true,
          optimizationRecommendations: true,
          anomalyDetection: true,
          benchmarking: false
        },
        sensitivity: {
          anomalyDetection: 'high',
          patternRecognition: 'high'
        },
        thresholds: {
          confidenceThreshold: 0.8,
          alertThreshold: 0.9,
          anomalyThreshold: 0.85
        },
        learningMode: true,
        historicalDataPeriod: 30
      });
      
      const result = await aiEngine.analyzePerformanceData(jmeterAnalysis);
      setAiResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI error analysis failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-500 to-orange-600 rounded-full mb-4">
                <Loader2 className="h-8 w-8 text-white animate-spin" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Error Analysis in Progress</h3>
              <p className="text-gray-600">
                Analyzing error patterns and generating comprehensive remediation strategies...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <div className="flex items-center">
              <XCircle className="h-6 w-6 text-red-600 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-red-900">AI Error Analysis Failed</h3>
                <p className="text-red-700 mt-1">{error}</p>
                <button
                  onClick={performAIAnalysis}
                  className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Retry Analysis
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!errorAnalysis) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <Bug className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Errors Detected</h3>
            <p className="text-gray-600 mb-4">Your JMeter test results show no errors to analyze.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                🐛 AI Error Analysis & Remediation Dashboard
              </h1>
              <p className="text-gray-600">
                Comprehensive error detection, analysis, and AI-powered remediation strategies
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${getSeverityColor(errorAnalysis.remediations[0]?.severity || 'low')}`}></div>
                <span className="text-sm font-medium text-gray-700">
                  {errorAnalysis.totalErrors} Errors Detected
                </span>
              </div>
              <Button
                onClick={performAIAnalysis}
                className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-600 text-white rounded-lg hover:from-red-600 hover:to-orange-700 transition-all"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Reanalyze
              </Button>
            </div>
          </div>
        </div>

        {/* Error Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-r from-red-500 to-red-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-100 text-sm">Total Errors</p>
                  <p className="text-3xl font-bold">{errorAnalysis.totalErrors.toLocaleString()}</p>
                </div>
                <Bug className="h-8 w-8 text-red-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm">Error Rate</p>
                  <p className="text-3xl font-bold">{errorAnalysis.errorRate.toFixed(2)}%</p>
                </div>
                <Activity className="h-8 w-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 text-sm">Error Types</p>
                  <p className="text-3xl font-bold">{Object.keys(errorAnalysis.errorGroups).length}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-yellow-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Critical Issues</p>
                  <p className="text-3xl font-bold">
                    {errorAnalysis.remediations.filter(r => r.severity === 'critical').length}
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Error Overview</TabsTrigger>
            <TabsTrigger value="errors">Error Analysis</TabsTrigger>
            <TabsTrigger value="remediation">Remediation</TabsTrigger>
            <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
          </TabsList>

          {/* Error Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Info className="h-5 w-5" />
                  <span>Error Summary</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Error Distribution</h4>
                      <div className="space-y-2">
                        {Object.entries(errorAnalysis.errorGroups).map(([type, errors]) => (
                          <div key={type} className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">{type}</span>
                            <Badge variant="outline">{errors.length}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Severity Distribution</h4>
                      <div className="space-y-2">
                        {['critical', 'high', 'medium', 'low'].map((severity) => {
                          const count = errorAnalysis.remediations.filter(r => r.severity === severity).length;
                          return (
                            <div key={severity} className="flex items-center justify-between">
                              <span className="text-sm text-gray-600 capitalize">{severity}</span>
                              <Badge variant="outline">{count}</Badge>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Error Analysis Tab */}
          <TabsContent value="errors" className="space-y-6">
            <div className="space-y-4">
              {errorAnalysis.remediations.map((remediation) => (
                <Card key={remediation.id} className="border-l-4 border-l-red-500">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-4 h-4 rounded-full ${getSeverityColor(remediation.severity)}`}></div>
                        <CardTitle className="text-lg">{remediation.errorType}</CardTitle>
                        <Badge className={getPriorityColor(remediation.priority)}>
                          {remediation.priority}
                        </Badge>
                      </div>
                      <Badge variant="outline">{remediation.count} errors</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Root Cause</h4>
                        <p className="text-gray-600 text-sm">{remediation.rootCause}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
                        <p className="text-gray-600 text-sm">{remediation.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Remediation Tab */}
          <TabsContent value="remediation" className="space-y-6">
            <div className="space-y-6">
              {errorAnalysis.remediations.map((remediation) => (
                <Card key={remediation.id} className="border-l-4 border-l-blue-500">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Shield className="h-6 w-6 text-blue-600" />
                        <div>
                          <CardTitle className="text-lg">{remediation.errorType}</CardTitle>
                          <p className="text-sm text-gray-500">{remediation.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getPriorityColor(remediation.priority)}>
                          {remediation.priority}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Immediate Actions */}
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <Clock className="h-4 w-4 text-red-500 mr-2" />
                          Immediate Actions
                        </h4>
                        <ul className="space-y-2">
                          {remediation.immediateActions.map((action, index) => (
                            <li key={index} className="flex items-start text-sm text-gray-600">
                              <CheckCircle className="h-4 w-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Short-term Actions */}
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <Clock className="h-4 w-4 text-yellow-500 mr-2" />
                          Short-term Actions
                        </h4>
                        <ul className="space-y-2">
                          {remediation.shortTermActions.map((action, index) => (
                            <li key={index} className="flex items-start text-sm text-gray-600">
                              <CheckCircle className="h-4 w-4 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" />
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Long-term Actions */}
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <Clock className="h-4 w-4 text-green-500 mr-2" />
                          Long-term Actions
                        </h4>
                        <ul className="space-y-2">
                          {remediation.longTermActions.map((action, index) => (
                            <li key={index} className="flex items-start text-sm text-gray-600">
                              <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* AI Insights Tab */}
          <TabsContent value="ai-insights" className="space-y-6">
            {aiResult && (
              <div className="space-y-6">
                {/* AI Summary */}
                <Card className="bg-gradient-to-r from-purple-500 to-blue-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-start">
                      <Brain className="h-8 w-8 mr-4 mt-1" />
                      <div className="flex-1">
                        <h2 className="text-xl font-semibold mb-3">AI Error Analysis Summary</h2>
                        <p className="text-purple-100 leading-relaxed">
                          {aiResult.insights?.naturalLanguageSummary || 'AI analysis completed successfully.'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* AI Recommendations */}
                {aiResult.insights?.actionableInsights && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Target className="h-5 w-5" />
                        <span>AI-Powered Recommendations</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {aiResult.insights.actionableInsights.slice(0, 5).map((insight, index) => (
                          <div key={insight.id} className="p-4 border border-gray-200 rounded-lg">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold text-gray-900">{insight.title}</h4>
                              <Badge variant="outline">{insight.priority}</Badge>
                            </div>
                            <p className="text-gray-600 text-sm mb-3">{insight.description}</p>
                            <div className="grid grid-cols-3 gap-4 text-sm">
                              <div className="text-center">
                                <p className="font-semibold text-green-600">{insight.impact.performanceGain}%</p>
                                <p className="text-gray-500">Performance Gain</p>
                              </div>
                              <div className="text-center">
                                <p className="font-semibold text-blue-600">{insight.impact.costSaving}%</p>
                                <p className="text-gray-500">Cost Saving</p>
                              </div>
                              <div className="text-center">
                                <p className="font-semibold text-purple-600">{insight.impact.riskReduction}%</p>
                                <p className="text-gray-500">Risk Reduction</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
