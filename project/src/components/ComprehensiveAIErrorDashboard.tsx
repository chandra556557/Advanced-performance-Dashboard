import React, { useState, useEffect, useMemo } from 'react';
import {
  Brain,
  AlertTriangle,
  Bug,
  Shield,
  Zap,
  Target,
  Activity,
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  Info,
  Loader2,
  Settings,
  Sparkles,
  TrendingUp,
  Lightbulb,
  ArrowRight,
  Database,
  Network,
  Server,
  Globe,
  Users,
  FileText,
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  EyeOff,
  Play,
  Pause,
  Stop,
  RotateCcw
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { AIAnalysisResult, AIConfiguration } from '../types/aiAnalysis';
import { EnterpriseAIEngine } from '../utils/enterpriseAIEngine';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, ScatterChart, Scatter, HeatmapChart, Heatmap
} from 'recharts';

interface ComprehensiveAIErrorDashboardProps {
  jmeterAnalysis: JMeterAnalysis;
  historicalData?: JMeterAnalysis[];
}

interface ErrorRemediation {
  id: string;
  errorType: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  rootCause: string;
  impact: {
    performance: number;
    availability: number;
    userExperience: number;
    business: number;
  };
  remediationSteps: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  preventionStrategies: string[];
  monitoringRecommendations: string[];
  estimatedEffort: string;
  priority: 'immediate' | 'urgent' | 'high' | 'medium' | 'low';
  status: 'open' | 'in-progress' | 'resolved' | 'monitoring';
}

interface ErrorPattern {
  id: string;
  pattern: string;
  frequency: number;
  affectedEndpoints: string[];
  timeDistribution: Array<{
    timestamp: number;
    count: number;
  }>;
  correlationFactors: string[];
  confidence: number;
}

interface ErrorCluster {
  id: string;
  name: string;
  errors: string[];
  commonCharacteristics: string[];
  rootCause: string;
  remediation: string[];
}

export const ComprehensiveAIErrorDashboard: React.FC<ComprehensiveAIErrorDashboardProps> = ({
  jmeterAnalysis,
  historicalData
}) => {
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'errors' | 'patterns' | 'remediation' | 'monitoring' | 'ai-insights'>('overview');
  const [selectedErrorType, setSelectedErrorType] = useState<string | null>(null);
  const [showResolved, setShowResolved] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [realTimeMonitoring, setRealTimeMonitoring] = useState(false);

  const [aiConfig, setAiConfig] = useState<AIConfiguration>({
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

  // Comprehensive error analysis
  const errorAnalysis = useMemo(() => {
    if (!jmeterAnalysis || !jmeterAnalysis.results) return null;
    
    const errorResults = jmeterAnalysis.results.filter(result => !result.success);
    if (errorResults.length === 0) return null;

    // Group errors by type
    const errorGroups = errorResults.reduce((groups, result) => {
      const errorType = result.errorMessage || result.responseCode || 'Unknown Error';
      if (!groups[errorType]) {
        groups[errorType] = [];
      }
      groups[errorType].push(result);
      return groups;
    }, {} as Record<string, any[]>);

    // Calculate error statistics
    const totalErrors = errorResults.length;
    const errorRate = (totalErrors / jmeterAnalysis.results.length) * 100;

    // Analyze error patterns
    const errorPatterns: ErrorPattern[] = Object.entries(errorGroups).map(([errorType, errors]) => ({
      id: `pattern-${errorType}`,
      pattern: errorType,
      frequency: errors.length,
      affectedEndpoints: [...new Set(errors.map(e => e.label || 'Unknown'))],
      timeDistribution: errors.map(e => ({
        timestamp: e.timeStamp,
        count: 1
      })),
      correlationFactors: [],
      confidence: 0.85
    }));

    // Generate remediation strategies
    const remediations: ErrorRemediation[] = Object.entries(errorGroups).map(([errorType, errors]) => {
      const severity = errors.length > totalErrors * 0.3 ? 'critical' :
                      errors.length > totalErrors * 0.15 ? 'high' :
                      errors.length > totalErrors * 0.05 ? 'medium' : 'low';
      
      return {
        id: `remediation-${errorType}`,
        errorType,
        severity,
        description: `Comprehensive remediation for ${errorType} errors`,
        rootCause: this.analyzeRootCause(errorType, errors),
        impact: {
          performance: this.calculatePerformanceImpact(errors),
          availability: this.calculateAvailabilityImpact(errors),
          userExperience: this.calculateUserExperienceImpact(errors),
          business: this.calculateBusinessImpact(errors)
        },
        remediationSteps: this.generateRemediationSteps(errorType, errors),
        preventionStrategies: this.generatePreventionStrategies(errorType),
        monitoringRecommendations: this.generateMonitoringRecommendations(errorType),
        estimatedEffort: this.estimateEffort(severity, errors.length),
        priority: severity === 'critical' ? 'immediate' :
                  severity === 'high' ? 'urgent' :
                  severity === 'medium' ? 'high' : 'medium',
        status: 'open'
      };
    });

    return {
      totalErrors,
      errorRate,
      errorGroups,
      errorPatterns,
      remediations,
      severityDistribution: this.calculateSeverityDistribution(remediations),
      timeAnalysis: this.analyzeErrorTiming(errorResults),
      endpointAnalysis: this.analyzeEndpointErrors(errorResults)
    };
  }, [jmeterAnalysis]);

  // AI-powered error analysis
  useEffect(() => {
    if (jmeterAnalysis) {
      performAIErrorAnalysis();
    }
  }, [jmeterAnalysis]);

  const performAIErrorAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const aiEngine = new EnterpriseAIEngine(aiConfig);
      const result = await aiEngine.analyzePerformanceData(jmeterAnalysis, historicalData);
      setAiResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI error analysis failed');
    } finally {
      setLoading(false);
    }
  };

  // Helper methods for error analysis
  const analyzeRootCause = (errorType: string, errors: any[]): string => {
    // AI-powered root cause analysis
    if (errorType.includes('500')) return 'Server-side application error or database connectivity issue';
    if (errorType.includes('404')) return 'Resource not found or incorrect endpoint configuration';
    if (errorType.includes('403')) return 'Authentication or authorization failure';
    if (errorType.includes('timeout')) return 'Network latency or server overload';
    if (errorType.includes('connection')) return 'Network connectivity or DNS resolution issue';
    return 'Unknown root cause - requires further investigation';
  };

  const calculatePerformanceImpact = (errors: any[]): number => {
    const avgResponseTime = errors.reduce((sum, e) => sum + (e.responseTime || 0), 0) / errors.length;
    return Math.min(100, (avgResponseTime / 1000) * 100);
  };

  const calculateAvailabilityImpact = (errors: any[]): number => {
    return Math.min(100, (errors.length / jmeterAnalysis.results.length) * 100);
  };

  const calculateUserExperienceImpact = (errors: any[]): number => {
    const userFacingErrors = errors.filter(e => e.responseCode && e.responseCode >= 400 && e.responseCode < 500);
    return Math.min(100, (userFacingErrors.length / errors.length) * 100);
  };

  const calculateBusinessImpact = (errors: any[]): number => {
    const criticalErrors = errors.filter(e => e.responseCode && e.responseCode >= 500);
    return Math.min(100, (criticalErrors.length / errors.length) * 100);
  };

  const generateRemediationSteps = (errorType: string, errors: any[]): any => {
    const immediate: string[] = [];
    const shortTerm: string[] = [];
    const longTerm: string[] = [];

    if (errorType.includes('500')) {
      immediate.push('Check server logs for application errors');
      immediate.push('Verify database connectivity and connection pool');
      immediate.push('Monitor server resources (CPU, memory, disk)');
      shortTerm.push('Implement proper error handling and logging');
      shortTerm.push('Add circuit breakers for external dependencies');
      longTerm.push('Implement comprehensive monitoring and alerting');
    }

    if (errorType.includes('404')) {
      immediate.push('Verify endpoint URLs and routing configuration');
      immediate.push('Check API documentation for correct endpoints');
      shortTerm.push('Implement proper URL validation and error pages');
      longTerm.push('Add comprehensive API testing and validation');
    }

    if (errorType.includes('timeout')) {
      immediate.push('Increase timeout values for slow operations');
      immediate.push('Check network connectivity and latency');
      shortTerm.push('Implement request queuing and retry logic');
      longTerm.push('Optimize database queries and external API calls');
    }

    return { immediate, shortTerm, longTerm };
  };

  const generatePreventionStrategies = (errorType: string): string[] => {
    const strategies: string[] = [];
    
    if (errorType.includes('500')) {
      strategies.push('Implement comprehensive unit and integration testing');
      strategies.push('Add input validation and sanitization');
      strategies.push('Use proper error handling patterns');
    }

    if (errorType.includes('404')) {
      strategies.push('Implement comprehensive API testing');
      strategies.push('Add URL validation and routing tests');
      strategies.push('Use API documentation tools');
    }

    return strategies;
  };

  const generateMonitoringRecommendations = (errorType: string): string[] => {
    return [
      'Set up real-time error monitoring and alerting',
      'Implement error rate thresholds and escalation',
      'Add performance monitoring for affected endpoints',
      'Create dashboards for error trends and patterns'
    ];
  };

  const estimateEffort = (severity: string, errorCount: number): string => {
    if (severity === 'critical') return '2-4 hours';
    if (severity === 'high') return '4-8 hours';
    if (severity === 'medium') return '1-2 days';
    return '3-5 days';
  };

  const calculateSeverityDistribution = (remediations: ErrorRemediation[]) => {
    return remediations.reduce((dist, rem) => {
      dist[rem.severity] = (dist[rem.severity] || 0) + 1;
      return dist;
    }, {} as Record<string, number>);
  };

  const analyzeErrorTiming = (errors: any[]) => {
    // Group errors by time intervals
    const timeGroups = errors.reduce((groups, error) => {
      const hour = new Date(error.timeStamp).getHours();
      groups[hour] = (groups[hour] || 0) + 1;
      return groups;
    }, {} as Record<number, number>);

    return Object.entries(timeGroups).map(([hour, count]) => ({
      hour: parseInt(hour),
      count
    }));
  };

  const analyzeEndpointErrors = (errors: any[]) => {
    const endpointGroups = errors.reduce((groups, error) => {
      const endpoint = error.label || 'Unknown';
      groups[endpoint] = (groups[endpoint] || 0) + 1;
      return groups;
    }, {} as Record<string, number>);

    return Object.entries(endpointGroups)
      .map(([endpoint, count]) => ({ endpoint, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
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
                  onClick={performAIErrorAnalysis}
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

  const tabs = [
    { id: 'overview', label: 'Error Overview', icon: Eye },
    { id: 'errors', label: 'Error Analysis', icon: Bug },
    { id: 'patterns', label: 'Error Patterns', icon: TrendingUp },
    { id: 'remediation', label: 'Remediation', icon: Shield },
    { id: 'monitoring', label: 'Monitoring', icon: Activity },
    { id: 'ai-insights', label: 'AI Insights', icon: Brain }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                🐛 Comprehensive AI Error Analysis & Remediation
              </h1>
              <p className="text-gray-600">
                AI-powered error detection, analysis, and automated remediation strategies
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
                onClick={performAIErrorAnalysis}
                className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-600 text-white rounded-lg hover:from-red-600 hover:to-orange-700 transition-all"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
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
          <TabsList className="grid w-full grid-cols-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <TabsTrigger key={tab.id} value={tab.id} className="flex items-center space-x-2">
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {/* Error Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Error Distribution Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <PieChart className="h-5 w-5" />
                    <span>Error Distribution by Type</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={Object.entries(errorAnalysis.errorGroups).map(([type, errors]) => ({
                          name: type,
                          value: errors.length,
                          fill: `hsl(${Math.random() * 360}, 70%, 50%)`
                        }))}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {Object.entries(errorAnalysis.errorGroups).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={`hsl(${index * 60}, 70%, 50%)`} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Error Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="h-5 w-5" />
                    <span>Error Timeline</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={errorAnalysis.timeAnalysis}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" stroke="#ef4444" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Top Error Endpoints */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Globe className="h-5 w-5" />
                  <span>Top Error-Prone Endpoints</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {errorAnalysis.endpointAnalysis.map((endpoint, index) => (
                    <div key={endpoint.endpoint} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{endpoint.endpoint}</p>
                          <p className="text-sm text-gray-500">{endpoint.count} errors</p>
                        </div>
                      </div>
                      <Badge variant="destructive">{endpoint.count}</Badge>
                    </div>
                  ))}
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
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{remediation.estimatedEffort}</Badge>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          Details
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Root Cause</h4>
                        <p className="text-gray-600 text-sm">{remediation.rootCause}</p>
                        
                        <h4 className="font-semibold text-gray-900 mb-2 mt-4">Impact Assessment</h4>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Performance</span>
                            <Progress value={remediation.impact.performance} className="w-24" />
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Availability</span>
                            <Progress value={remediation.impact.availability} className="w-24" />
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">User Experience</span>
                            <Progress value={remediation.impact.userExperience} className="w-24" />
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Business Impact</span>
                            <Progress value={remediation.impact.business} className="w-24" />
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Immediate Actions</h4>
                        <ul className="space-y-1">
                          {remediation.remediationSteps.immediate.map((step, index) => (
                            <li key={index} className="flex items-start text-sm text-gray-600">
                              <CheckCircle className="h-4 w-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                              {step}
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

          {/* Error Patterns Tab */}
          <TabsContent value="patterns" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {errorAnalysis.errorPatterns.map((pattern) => (
                <Card key={pattern.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="text-lg">{pattern.pattern}</span>
                      <Badge variant="outline">{pattern.frequency} occurrences</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Affected Endpoints</h4>
                        <div className="flex flex-wrap gap-2">
                          {pattern.affectedEndpoints.slice(0, 5).map((endpoint, index) => (
                            <Badge key={index} variant="secondary">{endpoint}</Badge>
                          ))}
                          {pattern.affectedEndpoints.length > 5 && (
                            <Badge variant="secondary">+{pattern.affectedEndpoints.length - 5} more</Badge>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Confidence Level</h4>
                        <Progress value={pattern.confidence * 100} className="w-full" />
                        <p className="text-sm text-gray-500 mt-1">
                          {(pattern.confidence * 100).toFixed(1)}% confidence in pattern detection
                        </p>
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
                        <Badge variant="outline">{remediation.estimatedEffort}</Badge>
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
                          {remediation.remediationSteps.immediate.map((step, index) => (
                            <li key={index} className="flex items-start text-sm text-gray-600">
                              <CheckCircle className="h-4 w-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                              {step}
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
                          {remediation.remediationSteps.shortTerm.map((step, index) => (
                            <li key={index} className="flex items-start text-sm text-gray-600">
                              <CheckCircle className="h-4 w-4 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" />
                              {step}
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
                          {remediation.remediationSteps.longTerm.map((step, index) => (
                            <li key={index} className="flex items-start text-sm text-gray-600">
                              <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                              {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Prevention Strategies */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <Shield className="h-4 w-4 text-blue-500 mr-2" />
                        Prevention Strategies
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {remediation.preventionStrategies.map((strategy, index) => (
                          <div key={index} className="flex items-start text-sm text-gray-600">
                            <ArrowRight className="h-4 w-4 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                            {strategy}
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Monitoring Tab */}
          <TabsContent value="monitoring" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Real-time Monitoring */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <Activity className="h-5 w-5" />
                    <span>Real-time Error Monitoring</span>
                    <Button
                      variant={realTimeMonitoring ? "destructive" : "default"}
                      size="sm"
                      onClick={() => setRealTimeMonitoring(!realTimeMonitoring)}
                    >
                      {realTimeMonitoring ? (
                        <>
                          <Pause className="h-4 w-4 mr-2" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          Start
                        </>
                      )}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">Error Rate Threshold</p>
                        <p className="text-sm text-gray-500">Alert when error rate exceeds 5%</p>
                      </div>
                      <Badge variant="outline">5%</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">Response Time Threshold</p>
                        <p className="text-sm text-gray-500">Alert when response time exceeds 2s</p>
                      </div>
                      <Badge variant="outline">2s</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">Critical Error Threshold</p>
                        <p className="text-sm text-gray-500">Alert on any 5xx errors</p>
                      </div>
                      <Badge variant="destructive">Critical</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Monitoring Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5" />
                    <span>Monitoring Recommendations</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {errorAnalysis.remediations[0]?.monitoringRecommendations.map((recommendation, index) => (
                      <div key={index} className="flex items-start p-3 bg-blue-50 rounded-lg">
                        <Info className="h-4 w-4 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-blue-800">{recommendation}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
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
                        <Lightbulb className="h-5 w-5" />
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

                {/* AI Patterns */}
                {aiResult.patterns && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <TrendingUp className="h-5 w-5" />
                        <span>AI-Detected Patterns</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {aiResult.patterns.trafficPatterns?.slice(0, 3).map((pattern, index) => (
                          <div key={pattern.id} className="p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-semibold text-gray-900">{pattern.description}</h4>
                              <Badge variant="outline">{(pattern.confidence * 100).toFixed(0)}% confidence</Badge>
                            </div>
                            <p className="text-gray-600 text-sm">{pattern.type}</p>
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
