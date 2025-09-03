import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  BarChart3, 
  Activity, 
  Clock,
  DollarSign,
  Server,
  Database,
  Network,
  Cpu,
  HardDrive,
  Users,
  AlertTriangle,
  CheckCircle,
  Calculator,
  Calendar,
  Zap,
  Cloud,
  Settings
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';

interface CapacityPlanningProps {
  jmeterAnalysis: JMeterAnalysis;
}

interface CapacityForecast {
  timeframe: string;
  predictedLoad: number;
  currentCapacity: number;
  capacityGap: number;
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

interface ResourceRequirement {
  type: string;
  current: number;
  predicted: number;
  unit: string;
  cost: number;
}

export const CapacityPlanning: React.FC<CapacityPlanningProps> = ({ jmeterAnalysis }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState<'1h' | '24h' | '7d' | '30d' | '90d'>('30d');
  const [capacityForecasts, setCapacityForecasts] = useState<CapacityForecast[]>([]);
  const [resourceRequirements, setResourceRequirements] = useState<ResourceRequirement[]>([]);

  // Calculate current performance metrics
  const currentMetrics = useMemo(() => {
    const errorRate = (jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100;
    const throughput = jmeterAnalysis.totalSamples / (jmeterAnalysis.testDuration / 1000);
    
    return {
      errorRate,
      throughput,
      avgResponseTime: jmeterAnalysis.averageResponseTime,
      maxConcurrentUsers: jmeterAnalysis.maxConcurrentUsers,
      totalSamples: jmeterAnalysis.totalSamples
    };
  }, [jmeterAnalysis]);

  // Generate capacity forecasts
  const generateCapacityForecasts = (): CapacityForecast[] => {
    const timeframes = [
      { key: '1h', label: '1 Hour', growth: 1.05 },
      { key: '24h', label: '24 Hours', growth: 1.15 },
      { key: '7d', label: '7 Days', growth: 1.35 },
      { key: '30d', label: '30 Days', growth: 1.8 },
      { key: '90d', label: '90 Days', growth: 2.5 }
    ];
    
    return timeframes.map(tf => {
      const predictedLoad = currentMetrics.throughput * tf.growth;
      const currentCapacity = currentMetrics.throughput * 1.2; // 20% headroom
      const capacityGap = predictedLoad - currentCapacity;
      
      let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
      if (capacityGap > currentCapacity * 0.5) riskLevel = 'critical';
      else if (capacityGap > currentCapacity * 0.3) riskLevel = 'high';
      else if (capacityGap > currentCapacity * 0.1) riskLevel = 'medium';
      
      return {
        timeframe: tf.label,
        predictedLoad,
        currentCapacity,
        capacityGap,
        confidence: 95 - (tf.growth - 1) * 20,
        riskLevel
      };
    });
  };

  // Generate resource requirements
  const generateResourceRequirements = (): ResourceRequirement[] => {
    const growthFactor = selectedTimeframe === '30d' ? 1.8 : 1.5;
    const baseThroughput = currentMetrics.throughput;
    
    return [
      {
        type: 'CPU Cores',
        current: Math.ceil(baseThroughput / 10),
        predicted: Math.ceil(baseThroughput * growthFactor / 10),
        unit: 'cores',
        cost: 50
      },
      {
        type: 'Memory',
        current: Math.ceil(baseThroughput / 5),
        predicted: Math.ceil(baseThroughput * growthFactor / 5),
        unit: 'GB',
        cost: 10
      },
      {
        type: 'Storage',
        current: Math.ceil(baseThroughput * 0.1),
        predicted: Math.ceil(baseThroughput * growthFactor * 0.1),
        unit: 'GB',
        cost: 0.1
      },
      {
        type: 'Network',
        current: Math.ceil(baseThroughput * 0.5),
        predicted: Math.ceil(baseThroughput * growthFactor * 0.5),
        unit: 'Mbps',
        cost: 0.05
      },
      {
        type: 'Database Connections',
        current: Math.ceil(baseThroughput / 20),
        predicted: Math.ceil(baseThroughput * growthFactor / 20),
        unit: 'connections',
        cost: 5
      }
    ];
  };

  useEffect(() => {
    setCapacityForecasts(generateCapacityForecasts());
    setResourceRequirements(generateResourceRequirements());
  }, [jmeterAnalysis, selectedTimeframe]);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getTotalCost = () => {
    return resourceRequirements.reduce((total, resource) => {
      return total + (resource.predicted * resource.cost);
    }, 0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-900">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 shadow-sm border-b border-gray-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gradient-to-r from-green-600 to-blue-600 rounded-lg">
                <Target className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Capacity Planning
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Advanced capacity forecasting and resource optimization
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <select 
                value={selectedTimeframe} 
                onChange={(e) => setSelectedTimeframe(e.target.value as any)}
                className="border rounded px-3 py-2 text-sm"
              >
                <option value="1h">1 Hour</option>
                <option value="24h">24 Hours</option>
                <option value="7d">7 Days</option>
                <option value="30d">30 Days</option>
                <option value="90d">90 Days</option>
              </select>
              <Button variant="outline" size="sm">
                <Calculator className="w-4 h-4 mr-2" />
                Export Plan
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Current Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-sm">
                <span>Current Throughput</span>
                <Activity className="w-4 h-4 text-blue-600" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(currentMetrics.throughput)}</div>
              <div className="text-sm text-gray-600">requests/second</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-sm">
                <span>Response Time</span>
                <Clock className="w-4 h-4 text-green-600" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(currentMetrics.avgResponseTime)}</div>
              <div className="text-sm text-gray-600">milliseconds</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-sm">
                <span>Error Rate</span>
                <AlertTriangle className="w-4 h-4 text-red-600" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentMetrics.errorRate.toFixed(2)}%</div>
              <div className="text-sm text-gray-600">of total requests</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-sm">
                <span>Max Users</span>
                <Users className="w-4 h-4 text-purple-600" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentMetrics.maxConcurrentUsers}</div>
              <div className="text-sm text-gray-600">concurrent users</div>
            </CardContent>
          </Card>
        </div>

        {/* Capacity Forecasts */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Capacity Forecasts</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {capacityForecasts.map((forecast) => (
                <div key={forecast.timeframe} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">{forecast.timeframe}</h3>
                    <Badge className={getRiskColor(forecast.riskLevel)}>
                      {forecast.riskLevel.toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Current Capacity:</span>
                      <span className="font-semibold">{Math.round(forecast.currentCapacity)} req/s</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Predicted Load:</span>
                      <span className="font-semibold text-blue-600">{Math.round(forecast.predictedLoad)} req/s</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Capacity Gap:</span>
                      <span className={`font-semibold ${forecast.capacityGap > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {forecast.capacityGap > 0 ? '+' : ''}{Math.round(forecast.capacityGap)} req/s
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Confidence:</span>
                      <span className="font-semibold">{forecast.confidence}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Resource Requirements */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Server className="w-5 h-5" />
              <span>Resource Requirements ({selectedTimeframe})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {resourceRequirements.map((resource) => (
                <div key={resource.type} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">{resource.type}</h3>
                    <Badge variant="outline">${resource.cost}/{resource.unit}/mo</Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Current:</span>
                      <span className="font-semibold">{resource.current} {resource.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Predicted:</span>
                      <span className="font-semibold text-blue-600">{resource.predicted} {resource.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Monthly Cost:</span>
                      <span className="font-semibold text-green-600">
                        ${(resource.predicted * resource.cost).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Cost Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5" />
              <span>Cost Analysis</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-gray-600">${getTotalCost().toFixed(2)}</div>
                <div className="text-sm text-gray-600">Predicted Monthly Cost</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-blue-600">${(getTotalCost() * 0.8).toFixed(2)}</div>
                <div className="text-sm text-gray-600">With Optimizations</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-green-600">${(getTotalCost() * 0.2).toFixed(2)}</div>
                <div className="text-sm text-gray-600">Potential Savings</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Zap className="w-5 h-5" />
              <span>Optimization Recommendations</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Performance Optimizations</h3>
                <ul className="space-y-2">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Implement Redis caching layer</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Optimize database queries</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Add CDN for static assets</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Implement connection pooling</span>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold mb-3">Infrastructure Optimizations</h3>
                <ul className="space-y-2">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Implement auto-scaling policies</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Use reserved instances</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Set up load balancing</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Implement monitoring alerts</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CapacityPlanning;
