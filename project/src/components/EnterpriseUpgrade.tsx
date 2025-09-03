import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Crown, 
  Shield, 
  Zap, 
  Target, 
  Activity, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  DollarSign,
  Star,
  Lock,
  Cloud,
  Users,
  BarChart3
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';

interface EnterpriseUpgradeProps {
  jmeterAnalysis: JMeterAnalysis;
}

interface EnterpriseFeature {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  category: 'ai' | 'security' | 'monitoring' | 'analytics';
  status: 'available' | 'upcoming' | 'premium';
  impact: 'high' | 'medium' | 'low';
  cost: number;
}

export const EnterpriseUpgrade: React.FC<EnterpriseUpgradeProps> = ({ jmeterAnalysis }) => {
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);

  const enterpriseFeatures: EnterpriseFeature[] = [
    {
      id: 'deep-learning',
      name: 'Deep Learning Analytics',
      description: 'Advanced neural networks for pattern recognition',
      icon: <Brain className="w-6 h-6" />,
      category: 'ai',
      status: 'premium',
      impact: 'high',
      cost: 500
    },
    {
      id: 'real-time-ai',
      name: 'Real-time AI Processing',
      description: 'Instant AI analysis with sub-second latency',
      icon: <Zap className="w-6 h-6" />,
      category: 'ai',
      status: 'premium',
      impact: 'high',
      cost: 300
    },
    {
      id: 'threat-detection',
      name: 'Advanced Threat Detection',
      description: 'AI-powered security threat detection',
      icon: <Shield className="w-6 h-6" />,
      category: 'security',
      status: 'premium',
      impact: 'high',
      cost: 400
    },
    {
      id: 'multi-cloud',
      name: 'Multi-Cloud Monitoring',
      description: 'Unified monitoring across AWS, Azure, GCP',
      icon: <Cloud className="w-6 h-6" />,
      category: 'monitoring',
      status: 'premium',
      impact: 'high',
      cost: 450
    },
    {
      id: 'predictive-analytics',
      name: 'Predictive Analytics',
      description: 'Advanced forecasting and trend prediction',
      icon: <TrendingUp className="w-6 h-6" />,
      category: 'analytics',
      status: 'premium',
      impact: 'high',
      cost: 400
    },
    {
      id: 'behavioral-analytics',
      name: 'Behavioral Analytics',
      description: 'User behavior analysis and pattern recognition',
      icon: <Users className="w-6 h-6" />,
      category: 'analytics',
      status: 'premium',
      impact: 'medium',
      cost: 300
    }
  ];

  const handleFeatureToggle = (featureId: string) => {
    setSelectedFeatures(prev => 
      prev.includes(featureId) 
        ? prev.filter(id => id !== featureId)
        : [...prev, featureId]
    );
  };

  const getTotalCost = () => {
    return selectedFeatures.reduce((total, featureId) => {
      const feature = enterpriseFeatures.find(f => f.id === featureId);
      return total + (feature?.cost || 0);
    }, 0);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-600';
      case 'upcoming': return 'text-blue-600';
      case 'premium': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-900">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 shadow-sm border-b border-gray-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Enterprise Upgrade
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Advanced AI-powered features for enterprise-grade monitoring
                </p>
              </div>
            </div>
            <Badge variant="outline" className="text-purple-600 border-purple-600">
              Enterprise
            </Badge>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Feature Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {enterpriseFeatures.map((feature) => (
            <Card 
              key={feature.id} 
              className={`cursor-pointer transition-all duration-200 ${
                selectedFeatures.includes(feature.id) 
                  ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                  : 'hover:shadow-lg'
              }`}
              onClick={() => handleFeatureToggle(feature.id)}
            >
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="text-blue-600">{feature.icon}</div>
                    <span>{feature.name}</span>
                  </div>
                  <Badge className={getStatusColor(feature.status)}>
                    {feature.status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">{feature.description}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-blue-600 border-blue-600">
                      {feature.impact} impact
                    </Badge>
                    <span className="text-sm font-semibold">${feature.cost}/mo</span>
                  </div>
                  {selectedFeatures.includes(feature.id) && (
                    <div className="flex items-center space-x-2 text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm">Selected</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Summary */}
        {selectedFeatures.length > 0 && (
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5" />
                <span>Upgrade Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{selectedFeatures.length}</div>
                  <div className="text-sm text-gray-600">Features Selected</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">${getTotalCost()}</div>
                  <div className="text-sm text-gray-600">Monthly Cost</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">${getTotalCost() * 12}</div>
                  <div className="text-sm text-gray-600">Annual Cost</div>
                </div>
              </div>
              <div className="flex justify-center">
                <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600">
                  <Crown className="w-5 h-5 mr-2" />
                  Upgrade to Enterprise
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Current Performance */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Current Performance Analysis</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold">Performance Metrics</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Response Time</span>
                    <span className="font-bold">{Math.round(jmeterAnalysis.averageResponseTime)}ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Error Rate</span>
                    <span className="font-bold text-red-600">
                      {((jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100).toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Throughput</span>
                    <span className="font-bold">{Math.round(jmeterAnalysis.totalSamples / 60)} req/s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Concurrent Users</span>
                    <span className="font-bold">{jmeterAnalysis.maxConcurrentUsers}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="font-semibold">Enterprise Benefits</h3>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm">Advanced AI-powered insights</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Enhanced security monitoring</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-blue-500" />
                    <span className="text-sm">Predictive analytics</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-purple-500" />
                    <span className="text-sm">Real-time monitoring</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EnterpriseUpgrade;
