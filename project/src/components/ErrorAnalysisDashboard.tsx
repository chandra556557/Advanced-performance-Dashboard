import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, ScatterChart, Scatter, PieChart, Pie, Cell, TreemapChart, Treemap,
  HeatmapChart, Heatmap
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { 
  AlertTriangle, Bug, Clock, Network, Database, Server, 
  Eye, TrendingUp, GitBranch, Target, Zap, Shield, Search
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { 
  ErrorAnalysisService, 
  ErrorTaxonomy, 
  ErrorCorrelationMatrix, 
  FailureMode, 
  RootCauseAnalysis,
  DebuggingSample 
} from '../services/errorAnalysisService';
import { ErrorCorrelationEngine, ErrorCluster, ErrorSequence } from '../services/errorCorrelationEngine';

interface ErrorAnalysisDashboardProps {
  analysis: JMeterAnalysis;
  className?: string;
}

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'];
const SEVERITY_COLORS = {
  critical: '#dc2626',
  high: '#ea580c', 
  medium: '#ca8a04',
  low: '#16a34a'
};

const ErrorAnalysisDashboard: React.FC<ErrorAnalysisDashboardProps> = ({ 
  analysis, 
  className = '' 
}) => {
  const [activeTab, setActiveTab] = useState('taxonomy');
  const [selectedErrorGroup, setSelectedErrorGroup] = useState<string | null>(null);
  const [showDebuggingSamples, setShowDebuggingSamples] = useState(false);

  const errorAnalysisService = useMemo(() => new ErrorAnalysisService(), []);
  const correlationEngine = useMemo(() => new ErrorCorrelationEngine(), []);

  // Perform comprehensive error analysis
  const errorAnalysis = useMemo(() => {
    if (!analysis || !analysis.results || analysis.results.length === 0) return null;
    
    const errorResults = analysis.results.filter(result => !result.success);
    if (errorResults.length === 0) return null;

    return errorAnalysisService.analyzeErrors(analysis);
  }, [analysis, errorAnalysisService]);

  // Advanced correlation analysis
  const advancedCorrelations = useMemo(() => {
    if (!analysis || !analysis.results) return null;
    
    const errorResults = analysis.results.filter(result => !result.success);
    if (errorResults.length < 5) return null;

    return correlationEngine.analyzeCorrelations(errorResults, analysis);
  }, [analysis, correlationEngine]);

  // Error clustering analysis
  const errorClusters = useMemo(() => {
    if (!analysis || !analysis.results) return [];
    
    const errorResults = analysis.results.filter(result => !result.success);
    if (errorResults.length < 5) return [];

    return correlationEngine.analyzeErrorClusters(errorResults);
  }, [analysis, correlationEngine]);

  // Error sequence analysis
  const errorSequences = useMemo(() => {
    if (!analysis || !analysis.results) return [];
    
    const errorResults = analysis.results.filter(result => !result.success);
    if (errorResults.length < 10) return [];

    return correlationEngine.analyzeErrorSequences(errorResults);
  }, [analysis, correlationEngine]);

  if (!errorAnalysis) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            <Bug className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No errors detected in the test results</p>
            <p className="text-sm mt-2">This indicates excellent system performance!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toFixed(0);
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'high': return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      case 'medium': return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'low': return <AlertTriangle className="h-4 w-4 text-green-600" />;
      default: return <Bug className="h-4 w-4 text-gray-600" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    if (category.includes('server') || category.includes('5xx')) return <Server className="h-4 w-4" />;
    if (category.includes('timeout')) return <Clock className="h-4 w-4" />;
    if (category.includes('connection')) return <Network className="h-4 w-4" />;
    if (category.includes('database')) return <Database className="h-4 w-4" />;
    return <Bug className="h-4 w-4" />;
  };

  // Prepare data for visualizations
  const taxonomyChartData = Object.entries(errorAnalysis.taxonomy.httpStatusGroups).map(([key, group]) => ({
    name: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    count: group.count,
    percentage: group.percentage,
    fill: COLORS[Object.keys(errorAnalysis.taxonomy.httpStatusGroups).indexOf(key) % COLORS.length]
  }));

  const correlationHeatmapData = errorAnalysis.correlationMatrix.correlations.map(correlation => ({
    x: correlation.errorType1,
    y: correlation.errorType2,
    value: correlation.correlationCoefficient,
    significance: correlation.significance
  }));

  const systemConditionData = errorAnalysis.correlationMatrix.systemConditionCorrelations.map(correlation => ({
    condition: correlation.condition,
    strength: correlation.correlationStrength,
    threshold: correlation.threshold,
    errorTypes: correlation.errorTypes.length
  }));

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Error Analysis & Root Cause Correlation</h2>
          <p className="text-gray-600 mt-1">Advanced error taxonomy and correlation analysis</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-xs">
            {analysis.totalErrors} total errors
          </Badge>
          <Badge variant="outline" className="text-xs">
            {((analysis.totalErrors / analysis.totalSamples) * 100).toFixed(2)}% error rate
          </Badge>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-sm text-gray-600">Critical Issues</p>
                <p className="text-2xl font-bold text-red-600">
                  {errorAnalysis.taxonomy.severityClassification.critical.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <GitBranch className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-gray-600">Correlations</p>
                <p className="text-2xl font-bold">
                  {errorAnalysis.correlationMatrix.correlations.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-gray-600">Root Causes</p>
                <p className="text-2xl font-bold">
                  {errorAnalysis.rootCauseAnalysis.primaryCauses.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-gray-600">System Health</p>
                <p className="text-2xl font-bold">
                  {errorAnalysis.rootCauseAnalysis.systemImpact.overallHealthScore.toFixed(0)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="taxonomy">Error Taxonomy</TabsTrigger>
          <TabsTrigger value="correlations">Correlations</TabsTrigger>
          <TabsTrigger value="failure-modes">Failure Modes</TabsTrigger>
          <TabsTrigger value="root-cause">Root Cause</TabsTrigger>
          <TabsTrigger value="debugging">Debugging</TabsTrigger>
        </TabsList>

        {/* Error Taxonomy Tab */}
        <TabsContent value="taxonomy" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* HTTP Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart className="h-5 w-5" />
                  <span>Error Distribution by Type</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={taxonomyChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name} ${percentage.toFixed(1)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {taxonomyChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [value, 'Errors']} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Severity Classification */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5" />
                  <span>Severity Classification</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(errorAnalysis.taxonomy.severityClassification).map(([severity, groups]) => (
                    <div key={severity} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center space-x-3">
                        {getSeverityIcon(severity)}
                        <div>
                          <p className="font-medium capitalize">{severity}</p>
                          <p className="text-sm text-gray-600">{groups.length} error groups</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg" style={{ color: SEVERITY_COLORS[severity as keyof typeof SEVERITY_COLORS] }}>
                          {groups.reduce((sum, group) => sum + group.count, 0)}
                        </p>
                        <p className="text-xs text-gray-500">errors</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Endpoint Error Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Network className="h-5 w-5" />
                <span>Errors by Endpoint</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={Object.entries(errorAnalysis.taxonomy.endpointGroups).map(([endpoint, group]) => ({
                  endpoint: endpoint.length > 30 ? endpoint.substring(0, 30) + '...' : endpoint,
                  errors: group.count,
                  percentage: group.percentage
                }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="endpoint" 
                    angle={-45}
                    textAnchor="end"
                    height={100}
                    fontSize={12}
                  />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      name === 'errors' ? `${value} errors` : `${value.toFixed(1)}%`,
                      name === 'errors' ? 'Error Count' : 'Percentage'
                    ]}
                  />
                  <Bar dataKey="errors" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Temporal Error Patterns */}
          {errorAnalysis.taxonomy.temporalPatterns.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>Temporal Error Patterns</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {errorAnalysis.taxonomy.temporalPatterns.map((pattern, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium capitalize">{pattern.pattern.replace(/_/g, ' ')}</h4>
                        <div className="flex items-center space-x-2">
                          <Badge variant={pattern.severity === 'critical' ? 'destructive' : 'warning'}>
                            {pattern.severity}
                          </Badge>
                          <Badge variant="outline">{pattern.frequency}</Badge>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Time Windows</p>
                          <p className="font-medium">{pattern.timeWindows.length}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Peak Error Rate</p>
                          <p className="font-medium">
                            {Math.max(...pattern.timeWindows.map(w => w.errorRate)).toFixed(1)}%
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Total Errors</p>
                          <p className="font-medium">
                            {pattern.timeWindows.reduce((sum, w) => sum + w.errorCount, 0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Correlations Tab */}
        <TabsContent value="correlations" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Error Type Correlations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <GitBranch className="h-5 w-5" />
                  <span>Error Type Correlations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {errorAnalysis.correlationMatrix.correlations.slice(0, 8).map((correlation, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs">
                            {correlation.errorType1}
                          </Badge>
                          <span className="text-gray-400">↔</span>
                          <Badge variant="outline" className="text-xs">
                            {correlation.errorType2}
                          </Badge>
                        </div>
                        <Badge variant={correlation.significance === 'high' ? 'destructive' : 'warning'}>
                          {correlation.significance}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-sm">
                        <div>
                          <p className="text-gray-600">Correlation</p>
                          <div className="flex items-center space-x-2">
                            <Progress value={correlation.correlationCoefficient * 100} className="w-16 h-2" />
                            <span className="text-xs font-medium">
                              {(correlation.correlationCoefficient * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                        <div>
                          <p className="text-gray-600">Co-occurrence</p>
                          <p className="font-medium">{(correlation.cooccurrenceRate * 100).toFixed(1)}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* System Condition Correlations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>System Condition Correlations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {errorAnalysis.correlationMatrix.systemConditionCorrelations.map((correlation, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{correlation.condition}</h4>
                        <Badge variant="outline">
                          {correlation.errorTypes.length} error types
                        </Badge>
                      </div>
                      <div className="mb-2">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-sm text-gray-600">Correlation Strength:</span>
                          <Progress value={correlation.correlationStrength * 100} className="flex-1 h-2" />
                          <span className="text-xs font-medium">
                            {(correlation.correlationStrength * 100).toFixed(1)}%
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">
                          Threshold: {correlation.threshold.toFixed(0)}
                        </p>
                      </div>
                      <p className="text-xs text-gray-700">{correlation.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Correlation Matrix Visualization */}
          {correlationHeatmapData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Error Correlation Matrix</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {correlationHeatmapData.map((item, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-1 text-sm">
                          <span className="font-medium">{item.x}</span>
                          <span className="text-gray-400">↔</span>
                          <span className="font-medium">{item.y}</span>
                        </div>
                        <Badge variant={item.significance === 'high' ? 'destructive' : 'warning'}>
                          {item.significance}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Progress value={item.value * 100} className="flex-1 h-3" />
                        <span className="text-sm font-medium">{(item.value * 100).toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Temporal Correlations */}
          {errorAnalysis.correlationMatrix.temporalCorrelations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>Temporal Correlations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {errorAnalysis.correlationMatrix.temporalCorrelations.map((correlation, index) => (
                    <div key={index} className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{correlation.pattern.replace(/_/g, ' ')}</h4>
                        <Badge variant="outline">
                          {correlation.lagTime > 0 ? `${correlation.lagTime}ms lag` : 'simultaneous'}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-sm text-gray-600">Strength:</span>
                        <Progress value={correlation.strength * 100} className="flex-1 h-2" />
                        <span className="text-xs font-medium">{(correlation.strength * 100).toFixed(1)}%</span>
                      </div>
                      <p className="text-xs text-gray-700">{correlation.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Failure Modes Tab */}
        <TabsContent value="failure-modes" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {errorAnalysis.failureModes.map((mode, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getSeverityIcon(mode.severity)}
                      <span>{mode.name}</span>
                    </div>
                    <Badge variant={mode.severity === 'critical' ? 'destructive' : 'warning'}>
                      {mode.severity}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-4">{mode.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-2 text-sm">Indicators</h4>
                      <div className="space-y-1">
                        {mode.indicators.map((indicator, idx) => (
                          <div key={idx} className="flex items-center space-x-2 text-sm">
                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>
                            <span>{indicator}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-2 text-sm">Common Causes</h4>
                      <div className="space-y-1">
                        {mode.commonCauses.map((cause, idx) => (
                          <div key={idx} className="flex items-center space-x-2 text-sm">
                            <div className="w-1.5 h-1.5 bg-orange-500 rounded-full"></div>
                            <span>{cause}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium mb-2 text-sm">Mitigation Steps</h4>
                        <div className="space-y-1">
                          {mode.mitigationSteps.slice(0, 4).map((step, idx) => (
                            <div key={idx} className="flex items-start space-x-2 text-sm">
                              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5"></div>
                              <span>{step}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-2 text-sm">Prevention Strategies</h4>
                        <div className="space-y-1">
                          {mode.preventionStrategies.slice(0, 4).map((strategy, idx) => (
                            <div key={idx} className="flex items-start space-x-2 text-sm">
                              <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5"></div>
                              <span>{strategy}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Affected Endpoints</p>
                        <p className="font-medium">{mode.affectedEndpoints.length}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Typical Duration</p>
                        <p className="font-medium">{mode.typicalDuration}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Severity Level</p>
                        <p className="font-medium capitalize">{mode.severity}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Root Cause Tab */}
        <TabsContent value="root-cause" className="space-y-4">
          {/* System Impact Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>System Impact Assessment</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-1">Health Score</p>
                  <div className="relative">
                    <Progress 
                      value={errorAnalysis.rootCauseAnalysis.systemImpact.overallHealthScore} 
                      className="h-4"
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-medium">
                      {errorAnalysis.rootCauseAnalysis.systemImpact.overallHealthScore.toFixed(0)}%
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-1">Affected Users</p>
                  <p className="text-2xl font-bold text-red-600">
                    {errorAnalysis.rootCauseAnalysis.systemImpact.affectedUserPercentage.toFixed(1)}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-1">Business Impact</p>
                  <Badge variant={errorAnalysis.rootCauseAnalysis.systemImpact.businessImpact === 'critical' ? 'destructive' : 'warning'}>
                    {errorAnalysis.rootCauseAnalysis.systemImpact.businessImpact}
                  </Badge>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-1">Recovery Time</p>
                  <p className="text-lg font-bold">
                    {Math.round(errorAnalysis.rootCauseAnalysis.systemImpact.recoveryTime / 60000)}m
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Primary Root Causes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Primary Root Causes</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {errorAnalysis.rootCauseAnalysis.primaryCauses.map((cause, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        {getCategoryIcon(cause.category)}
                        <h4 className="font-medium capitalize">{cause.category}</h4>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">Confidence:</span>
                        <Progress value={cause.confidence * 100} className="w-20 h-2" />
                        <span className="text-xs font-medium">{(cause.confidence * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                    
                    <p className="text-gray-700 mb-3">{cause.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium mb-2">Affected Error Types</p>
                        <div className="flex flex-wrap gap-1">
                          {cause.affectedErrors.map((errorType, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {errorType}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium mb-2">Evidence</p>
                        <div className="space-y-1">
                          {cause.evidence.slice(0, 3).map((evidence, idx) => (
                            <div key={idx} className="flex items-start space-x-2 text-xs">
                              <div className="w-1 h-1 bg-blue-500 rounded-full mt-1.5"></div>
                              <span>{evidence.description}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Contributing Factors */}
          <Card>
            <CardHeader>
              <CardTitle>Contributing Factors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {errorAnalysis.rootCauseAnalysis.contributingFactors.map((factor, index) => (
                  <div key={index} className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{factor.factor}</h4>
                      <Badge variant="warning">
                        {(factor.impact * 100).toFixed(0)}% impact
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{factor.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {factor.correlatedErrors.map((errorType, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {errorType}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Causal Chains */}
          {errorAnalysis.correlationMatrix.causalChains.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <GitBranch className="h-5 w-5" />
                  <span>Causal Chains</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {errorAnalysis.correlationMatrix.causalChains.map((chain, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">Causal Chain {index + 1}</h4>
                        <Badge variant="outline">
                          {(chain.confidence * 100).toFixed(0)}% confidence
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-2 mb-3">
                        <Badge variant="destructive">{chain.rootCause}</Badge>
                        {chain.intermediateSteps.map((step, stepIdx) => (
                          <React.Fragment key={stepIdx}>
                            <span className="text-gray-400">→</span>
                            <Badge variant="warning">{step}</Badge>
                          </React.Fragment>
                        ))}
                        <span className="text-gray-400">→</span>
                        <Badge variant="secondary">{chain.finalError}</Badge>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium mb-1">Evidence:</p>
                        <div className="space-y-1">
                          {chain.evidence.map((evidence, evidenceIdx) => (
                            <div key={evidenceIdx} className="flex items-center space-x-2 text-xs">
                              <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                              <span>{evidence}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>Root Cause Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {errorAnalysis.rootCauseAnalysis.recommendations.map((rec, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{rec.title}</h4>
                      <div className="flex items-center space-x-2">
                        <Badge variant={rec.priority === 'immediate' ? 'destructive' : 'warning'}>
                          {rec.priority}
                        </Badge>
                        <Badge variant="outline">{rec.category}</Badge>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 mb-3">{rec.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3 text-sm">
                      <div>
                        <p className="text-gray-600">Estimated Effort</p>
                        <p className="font-medium">{rec.estimatedEffort}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Expected Impact</p>
                        <p className="font-medium text-green-600">{rec.expectedImpact}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Actions</p>
                        <p className="font-medium">{rec.actions.length} steps</p>
                      </div>
                    </div>
                    
                    <details className="mt-3">
                      <summary className="text-sm font-medium cursor-pointer text-blue-600 hover:text-blue-700">
                        View Implementation Steps
                      </summary>
                      <div className="mt-2 space-y-1">
                        {rec.actions.map((action, actionIdx) => (
                          <div key={actionIdx} className="flex items-start space-x-2 text-sm">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5"></div>
                            <span>{action}</span>
                          </div>
                        ))}
                      </div>
                    </details>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Debugging Tab */}
        <TabsContent value="debugging" className="space-y-4">
          {/* Error Group Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Search className="h-5 w-5" />
                <span>Select Error Group for Debugging</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {Object.entries(errorAnalysis.taxonomy.httpStatusGroups).map(([key, group]) => (
                  <Button
                    key={key}
                    variant={selectedErrorGroup === key ? 'default' : 'outline'}
                    onClick={() => setSelectedErrorGroup(key)}
                    className="justify-start"
                  >
                    {getCategoryIcon(key)}
                    <span className="ml-2">{key.replace(/_/g, ' ')}</span>
                    <Badge variant="outline" className="ml-auto">
                      {group.count}
                    </Badge>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Debugging Samples */}
          {selectedErrorGroup && errorAnalysis.taxonomy.httpStatusGroups[selectedErrorGroup] && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Eye className="h-5 w-5" />
                    <span>Debugging Samples - {selectedErrorGroup.replace(/_/g, ' ')}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowDebuggingSamples(!showDebuggingSamples)}
                  >
                    {showDebuggingSamples ? 'Hide' : 'Show'} Request/Response Details
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {errorAnalysis.taxonomy.httpStatusGroups[selectedErrorGroup].debuggingSamples.map((sample, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">Error Sample {index + 1}</h4>
                        <Badge variant="outline">
                          {new Date(sample.timestamp).toLocaleTimeString()}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <h5 className="font-medium mb-2 text-sm">Request</h5>
                          <div className="bg-gray-50 p-3 rounded text-xs font-mono">
                            <p><span className="text-blue-600">{sample.request.method}</span> {sample.request.url}</p>
                            <p className="text-gray-600">Size: {sample.request.size} bytes</p>
                          </div>
                        </div>
                        
                        <div>
                          <h5 className="font-medium mb-2 text-sm">Response</h5>
                          <div className="bg-gray-50 p-3 rounded text-xs font-mono">
                            <p><span className="text-red-600">{sample.response.statusCode}</span> {sample.response.statusMessage}</p>
                            <p className="text-gray-600">Time: {sample.response.responseTime}ms | Size: {sample.response.size} bytes</p>
                          </div>
                        </div>
                      </div>

                      {showDebuggingSamples && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <h5 className="font-medium mb-2 text-sm">Request Details</h5>
                            <div className="bg-gray-900 text-green-400 p-3 rounded text-xs font-mono max-h-32 overflow-y-auto">
                              <p>Headers:</p>
                              {Object.entries(sample.request.headers).map(([key, value]) => (
                                <p key={key} className="ml-2">{key}: {value}</p>
                              ))}
                              {sample.request.body && (
                                <>
                                  <p className="mt-2">Body:</p>
                                  <p className="ml-2">{sample.request.body}</p>
                                </>
                              )}
                            </div>
                          </div>
                          
                          <div>
                            <h5 className="font-medium mb-2 text-sm">Response Details</h5>
                            <div className="bg-gray-900 text-red-400 p-3 rounded text-xs font-mono max-h-32 overflow-y-auto">
                              <p>Headers:</p>
                              {Object.entries(sample.response.headers).map(([key, value]) => (
                                <p key={key} className="ml-2">{key}: {value}</p>
                              ))}
                              {sample.response.body && (
                                <>
                                  <p className="mt-2">Body:</p>
                                  <p className="ml-2">{sample.response.body}</p>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h5 className="font-medium mb-2 text-sm">Context</h5>
                          <div className="text-xs text-gray-600 space-y-1">
                            <p>Thread: {sample.context.threadName}</p>
                            <p>Active Threads: {sample.context.activeThreads}</p>
                            <p>System Load: {sample.context.systemLoad}%</p>
                            <p>Time from Start: {Math.round(sample.context.timeFromTestStart / 1000)}s</p>
                          </div>
                        </div>
                        
                        <div>
                          <h5 className="font-medium mb-2 text-sm">Suggested Actions</h5>
                          <div className="space-y-1">
                            {sample.suggestedActions.map((action, actionIdx) => (
                              <div key={actionIdx} className="flex items-start space-x-2 text-xs">
                                <div className="w-1 h-1 bg-green-500 rounded-full mt-1.5"></div>
                                <span>{action}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error Clusters */}
          {errorClusters.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5" />
                  <span>Error Clusters</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {errorClusters.map((cluster, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">Cluster {index + 1}</h4>
                        <Badge variant="outline">{cluster.errors.length} errors</Badge>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div>
                          <p className="text-gray-600">Density</p>
                          <div className="flex items-center space-x-2">
                            <Progress value={Math.min(100, cluster.density * 20)} className="flex-1 h-2" />
                            <span className="text-xs">{cluster.density.toFixed(1)}</span>
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-gray-600">Characteristics</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {cluster.characteristics.map((char, charIdx) => (
                              <Badge key={charIdx} variant="secondary" className="text-xs">
                                {char}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div className="text-xs text-gray-500">
                          <p>Avg Response Time: {cluster.centroid.responseTime.toFixed(0)}ms</p>
                          <p>Avg Threads: {cluster.centroid.threads.toFixed(0)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error Sequences */}
          {errorSequences.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <GitBranch className="h-5 w-5" />
                  <span>Common Error Sequences</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {errorSequences.slice(0, 5).map((sequence, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">Sequence {index + 1}</h4>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">
                            {sequence.frequency} occurrences
                          </Badge>
                          <Badge variant="secondary">
                            {(sequence.confidence * 100).toFixed(0)}% confidence
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 mb-3">
                        {sequence.sequence.map((step, stepIdx) => (
                          <React.Fragment key={stepIdx}>
                            {stepIdx > 0 && <span className="text-gray-400">→</span>}
                            <Badge variant="outline">{step}</Badge>
                          </React.Fragment>
                        ))}
                      </div>
                      
                      <div className="text-sm text-gray-600">
                        <p>Average time between steps: {sequence.avgTimeBetweenSteps.toFixed(0)}ms</p>
                        <p>Frequency: {sequence.frequency} times in test</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ErrorAnalysisDashboard; 