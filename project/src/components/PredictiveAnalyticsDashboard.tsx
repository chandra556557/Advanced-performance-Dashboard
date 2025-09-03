import React, { useState, useMemo, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { 
  TrendingUp, TrendingDown, AlertTriangle, DollarSign, 
  Server, Database, Clock, Users, Zap, Target, Brain, Loader2
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { PredictiveModelingService, ThroughputConcurrencyAnalysis, LoadScenario } from '../services/predictiveModelingService';
import { CapacityPlanningService, CapacityPlan } from '../services/capacityPlanningService';
import { getModernAIService } from '../services/modernAIService';

interface PredictiveAnalyticsDashboardProps {
  analysis: JMeterAnalysis;
  className?: string;
}

interface PredictionScenario {
  name: string;
  expectedUsers: number;
  peakMultiplier: number;
  duration: string;
  timeline: string;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1'];

const PredictiveAnalyticsDashboard: React.FC<PredictiveAnalyticsDashboardProps> = ({ 
  analysis, 
  className = '' 
}) => {
  const [selectedScenarios, setSelectedScenarios] = useState<PredictionScenario[]>([
    { name: 'Current Load', expectedUsers: 100, peakMultiplier: 1.0, duration: '1 hour', timeline: 'Current' },
    { name: 'Growth Scenario', expectedUsers: 250, peakMultiplier: 1.5, duration: '2 hours', timeline: '6 months' },
    { name: 'Peak Load', expectedUsers: 500, peakMultiplier: 2.0, duration: '1 hour', timeline: '12 months' },
    { name: 'Black Friday', expectedUsers: 1000, peakMultiplier: 3.0, duration: '4 hours', timeline: 'Seasonal' }
  ]);
  
  const [activeTab, setActiveTab] = useState('throughput-analysis');
  const [loading, setLoading] = useState(false);
  const [aiPredictions, setAiPredictions] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const predictiveService = useMemo(() => new PredictiveModelingService(), []);
  const capacityService = useMemo(() => new CapacityPlanningService(), []);
  const aiService = useMemo(() => getModernAIService({
    enablePredictiveAnalytics: true,
    predictionHorizon: 168, // 7 days
    anomalySensitivity: 'medium'
  }), []);

  // Run AI-powered predictive analysis
  useEffect(() => {
    const runAIPredictions = async () => {
      if (!analysis || !analysis.results || analysis.results.length === 0) return;

      setIsAnalyzing(true);
      try {
        console.log('🔮 Running AI-powered predictive analysis...');
        
        // Get AI predictions for different load scenarios
        const predictions = await aiService.getPredictiveInsights(analysis, selectedScenarios);
        setAiPredictions(predictions);
        
        console.log('✅ AI predictions completed');
      } catch (error) {
        console.error('❌ AI predictions failed:', error);
      } finally {
        setIsAnalyzing(false);
      }
    };

    runAIPredictions();
  }, [analysis, aiService, selectedScenarios]);

  // Analyze throughput vs concurrency
  const throughputAnalysis = useMemo(() => {
    if (!analysis || !analysis.results || analysis.results.length === 0) return null;
    return predictiveService.analyzeThroughputConcurrency(analysis);
  }, [analysis, predictiveService]);

  // Generate capacity predictions
  const loadScenarios = useMemo(() => {
    if (!analysis || !throughputAnalysis) return [];
    return predictiveService.predictCapacityRequirements(analysis, selectedScenarios);
  }, [analysis, throughputAnalysis, selectedScenarios, predictiveService]);

  // Generate capacity plan
  const [capacityPlan, setCapacityPlan] = useState<CapacityPlan | null>(null);

  useEffect(() => {
    const generateCapacityPlan = async () => {
      if (!analysis || selectedScenarios.length === 0) return;
      
      setLoading(true);
      try {
        const plan = await capacityService.createCapacityPlan(
          analysis,
          'Predictive Capacity Plan',
          'Generated capacity plan based on performance analysis and growth scenarios',
          selectedScenarios
        );
        setCapacityPlan(plan);
      } catch (error) {
        console.error('Failed to generate capacity plan:', error);
      } finally {
        setLoading(false);
      }
    };

    generateCapacityPlan();
  }, [analysis, selectedScenarios, capacityService]);

  if (!analysis || !throughputAnalysis) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No performance data available for predictive analysis</p>
            <p className="text-sm mt-2">Upload JMeter test results to see predictive insights</p>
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'medium': return 'warning';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'warning';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Predictive Analytics</h2>
          <p className="text-gray-600 mt-1">Performance forecasting and capacity planning</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-xs">
            Model R² = {(throughputAnalysis.model.rSquared * 100).toFixed(1)}%
          </Badge>
          <Badge variant="outline" className="text-xs">
            {throughputAnalysis.dataPoints.length} data points
          </Badge>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-gray-600">Optimal Threads</p>
                <p className="text-2xl font-bold">{throughputAnalysis.optimalThreadCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-gray-600">Max Throughput</p>
                <p className="text-2xl font-bold">{formatNumber(throughputAnalysis.maxSustainableThroughput)}/s</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-sm text-gray-600">Performance Knees</p>
                <p className="text-2xl font-bold">{throughputAnalysis.performanceKnees.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-gray-600">Est. Monthly Cost</p>
                <p className="text-2xl font-bold">
                  {capacityPlan ? formatCurrency(capacityPlan.totalEstimatedCost) : '...'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="throughput-analysis">Throughput Analysis</TabsTrigger>
          {/* <TabsTrigger value="capacity-planning">Capacity Planning</TabsTrigger> */}
          <TabsTrigger value="cost-breakdown">Cost Analysis</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        {/* Throughput Analysis Tab */}
        <TabsContent value="throughput-analysis" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Throughput vs Concurrency Curve */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Throughput vs Concurrency</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={throughputAnalysis.dataPoints}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="concurrency" 
                      label={{ value: 'Concurrent Threads', position: 'insideBottom', offset: -5 }}
                    />
                    <YAxis 
                      label={{ value: 'Throughput (req/s)', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip 
                      formatter={(value: number, name: string) => [
                        name === 'throughput' ? `${value.toFixed(2)} req/s` : `${value.toFixed(0)}ms`,
                        name === 'throughput' ? 'Throughput' : 'Response Time'
                      ]}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="throughput" 
                      stroke="#8884d8" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="responseTime" 
                      stroke="#82ca9d" 
                      strokeWidth={2}
                      yAxisId="right"
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Performance Knees */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5" />
                  <span>Performance Knees</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {throughputAnalysis.performanceKnees.length > 0 ? (
                  <div className="space-y-3">
                    {throughputAnalysis.performanceKnees.map((knee, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                        <Badge variant={getSeverityColor(knee.severity)} className="mt-1">
                          {knee.kneeType}
                        </Badge>
                        <div className="flex-1">
                          <p className="font-medium">
                            {knee.threadCount} threads - {knee.severity} severity
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {knee.description}
                          </p>
                          <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                            <span>Throughput: {knee.throughput.toFixed(1)} req/s</span>
                            <span>Response Time: {knee.responseTime.toFixed(0)}ms</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Target className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No significant performance knees detected</p>
                    <p className="text-sm mt-1">System shows good linear scaling characteristics</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Model Information */}
          <Card>
            <CardHeader>
              <CardTitle>Predictive Model Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Model Type</p>
                  <p className="font-medium capitalize">{throughputAnalysis.model.modelType}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">R-Squared</p>
                  <p className="font-medium">{(throughputAnalysis.model.rSquared * 100).toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Validity Range</p>
                  <p className="font-medium">
                    {throughputAnalysis.model.validityRange.min} - {throughputAnalysis.model.validityRange.max} threads
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {throughputAnalysis.recommendations.map((rec, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-sm">{rec}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Capacity Planning Tab - Disabled */}
        {/* <TabsContent value="capacity-planning" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>Load Scenarios</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loadScenarios.map((scenario, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{scenario.name}</h4>
                        <Badge variant="outline">{scenario.duration}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Expected Users</p>
                          <p className="font-medium">{scenario.expectedUsers}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Peak Load</p>
                          <p className="font-medium">{scenario.expectedUsers * scenario.peakMultiplier}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Predicted Throughput</p>
                          <p className="font-medium">{scenario.prediction.predictedThroughput.toFixed(1)} req/s</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Confidence</p>
                          <div className="flex items-center space-x-2">
                            <Progress value={scenario.prediction.confidence * 100} className="flex-1 h-2" />
                            <span className="text-xs">{(scenario.prediction.confidence * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Server className="h-5 w-5" />
                  <span>Infrastructure Requirements</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loadScenarios.map((scenario, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-medium mb-3">{scenario.name}</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Instance Type</p>
                          <p className="font-medium">{scenario.prediction.infrastructureNeeds.instanceType}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">CPU Cores</p>
                          <p className="font-medium">{scenario.prediction.infrastructureNeeds.cpuCores}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Memory</p>
                          <p className="font-medium">{scenario.prediction.infrastructureNeeds.memoryGB} GB</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Monthly Cost</p>
                          <p className="font-medium">
                            {formatCurrency(scenario.prediction.infrastructureNeeds.estimatedMonthlyCost)}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs text-gray-600 mb-1">Database: {scenario.prediction.infrastructureNeeds.databaseRecommendation.instanceSize}</p>
                        <p className="text-xs text-gray-600">
                          DB Cost: {formatCurrency(scenario.prediction.infrastructureNeeds.databaseRecommendation.estimatedMonthlyCost)}/month
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {capacityPlan && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>Implementation Timeline</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {capacityPlan.implementationTimeline?.map((phase, index) => (
                    <div key={index} className="flex items-start space-x-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                        {phase.phase}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium">{phase.name}</h4>
                          <Badge variant="outline">{phase.duration}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          Cost: {formatCurrency(phase.estimatedCost)}
                        </p>
                        <div className="text-xs text-gray-500">
                          {phase.tasks.slice(0, 3).map((task, taskIndex) => (
                            <div key={taskIndex} className="flex items-center space-x-1 mb-1">
                              <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                              <span>{task}</span>
                            </div>
                          ))}
                          {phase.tasks.length > 3 && (
                            <p className="text-gray-400">+{phase.tasks.length - 3} more tasks</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent> */}

        {/* Cost Analysis Tab */}
        <TabsContent value="cost-breakdown" className="space-y-4">
          {capacityPlan && (
            <>
              {/* Cost Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Server className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="text-sm text-gray-600">Infrastructure</p>
                        <p className="text-xl font-bold">
                          {formatCurrency(capacityService.generateCostBreakdown(loadScenarios).infrastructure.compute)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Database className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="text-sm text-gray-600">Database</p>
                        <p className="text-xl font-bold">
                          {formatCurrency(capacityService.generateCostBreakdown(loadScenarios).infrastructure.database)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-5 w-5 text-purple-500" />
                      <div>
                        <p className="text-sm text-gray-600">Total Monthly</p>
                        <p className="text-xl font-bold">
                          {formatCurrency(capacityService.generateCostBreakdown(loadScenarios).total)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Cost Breakdown Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Cost Breakdown by Category</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Compute', value: capacityService.generateCostBreakdown(loadScenarios).infrastructure.compute },
                          { name: 'Database', value: capacityService.generateCostBreakdown(loadScenarios).infrastructure.database },
                          { name: 'Storage', value: capacityService.generateCostBreakdown(loadScenarios).infrastructure.storage },
                          { name: 'Network', value: capacityService.generateCostBreakdown(loadScenarios).infrastructure.network },
                          { name: 'Operational', value: Object.values(capacityService.generateCostBreakdown(loadScenarios).operational).reduce((sum, cost) => sum + cost, 0) }
                        ]}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {COLORS.map((color, index) => (
                          <Cell key={`cell-${index}`} fill={color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Scaling Strategies Cost Comparison */}
              <Card>
                <CardHeader>
                  <CardTitle>Scaling Strategies Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {capacityService.generateScalingStrategies(
                      Math.max(...loadScenarios.map(s => s.expectedUsers * s.peakMultiplier)),
                      analysis.maxConcurrentUsers
                    ).map((strategy, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium capitalize">{strategy.type} Scaling</h4>
                          <Badge variant="outline">{formatCurrency(strategy.estimatedCost)}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{strategy.description}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-medium text-green-600 mb-1">Pros:</p>
                            <ul className="text-xs text-gray-600 space-y-1">
                              {strategy.pros.map((pro, proIndex) => (
                                <li key={proIndex} className="flex items-center space-x-1">
                                  <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                                  <span>{pro}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-red-600 mb-1">Cons:</p>
                            <ul className="text-xs text-gray-600 space-y-1">
                              {strategy.cons.map((con, conIndex) => (
                                <li key={conIndex} className="flex items-center space-x-1">
                                  <div className="w-1 h-1 bg-red-500 rounded-full"></div>
                                  <span>{con}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-4">
          {capacityPlan && (
            <>
              {/* Risk Assessment */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5" />
                    <span>Risk Assessment</span>
                    <Badge variant={getSeverityColor(capacityPlan.riskAssessment?.overallRisk)}>
                      {capacityPlan.riskAssessment?.overallRisk} risk
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {capacityPlan.riskAssessment?.risks?.map((risk, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium capitalize">{risk.type} Risk</h4>
                          <div className="flex items-center space-x-2">
                            <Badge variant={getSeverityColor(risk.severity)} className="text-xs">
                              {risk.severity}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {risk.probability} probability
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{risk.description}</p>
                        <p className="text-sm font-medium mb-2">Impact: {risk.impact}</p>
                        <div className="text-xs text-gray-500">
                          <p className="font-medium mb-1">Mitigation:</p>
                          {risk.mitigation.map((mit, mitIndex) => (
                            <div key={mitIndex} className="flex items-center space-x-1 mb-1">
                              <div className="w-1 h-1 bg-blue-500 rounded-full"></div>
                              <span>{mit}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Capacity Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>Capacity Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {capacityPlan.recommendations?.map((rec, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{rec.title}</h4>
                          <div className="flex items-center space-x-2">
                            <Badge variant={getPriorityColor(rec.priority)}>
                              {rec.priority}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {rec.category}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{rec.description}</p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                          <div>
                            <p className="text-xs text-gray-500">Estimated Cost</p>
                            <p className="font-medium">{formatCurrency(rec.estimatedCost)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Effort</p>
                            <p className="font-medium">{rec.estimatedEffort}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Expected Benefit</p>
                            <p className="font-medium text-green-600">{rec.expectedBenefit}</p>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          <p className="font-medium mb-1">Implementation Steps:</p>
                          {rec.implementation.map((step, stepIndex) => (
                            <div key={stepIndex} className="flex items-center space-x-1 mb-1">
                              <div className="w-1 h-1 bg-blue-500 rounded-full"></div>
                              <span>{step}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Mitigation Strategies */}
              <Card>
                <CardHeader>
                  <CardTitle>Mitigation Strategies</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {capacityPlan.riskAssessment?.mitigationStrategies?.map((strategy, index) => (
                      <div key={index} className="flex items-start space-x-2 p-3 bg-blue-50 rounded-lg">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                        <p className="text-sm">{strategy}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PredictiveAnalyticsDashboard;