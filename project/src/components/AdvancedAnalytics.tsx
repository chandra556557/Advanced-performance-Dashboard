import React, { useState } from 'react';
import { 
  TrendingUp, 
  AlertTriangle, 
  Brain, 
  Network, 
  Eye, 
  Shield,
  Activity,
  Target,
  Zap,
  Clock,
  BarChart3,
  PieChart,
  LineChart,
  Radar,
  ChevronDown,
  ChevronRight,
  Info,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface AdvancedAnalyticsProps {
  analytics: {
    advancedAnalytics?: any;
    mlAnalytics?: any;
  };
}

export const AdvancedAnalytics: React.FC<AdvancedAnalyticsProps> = ({ analytics }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['overview']));

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  if (!analytics.advancedAnalytics && !analytics.mlAnalytics) {
    return (
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <div className="text-center py-8">
          <Brain className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Advanced Analytics Not Available</h3>
          <p className="text-gray-600">
            Advanced analytics require at least 50 log entries. Upload a larger log file to enable 
            correlation analysis, anomaly detection, and predictive insights.
          </p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'anomalies', name: 'Anomaly Detection', icon: AlertTriangle },
    { id: 'correlations', name: 'Correlations', icon: Network },
    { id: 'patterns', name: 'Pattern Analysis', icon: Eye },
    { id: 'predictions', name: 'Predictions', icon: TrendingUp },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'performance', name: 'Performance', icon: Activity }
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Brain className="h-6 w-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">Advanced Analytics</h2>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            {analytics.advancedAnalytics && (
              <span className="flex items-center space-x-1">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Advanced</span>
              </span>
            )}
            {analytics.mlAnalytics && (
              <span className="flex items-center space-x-1">
                <Zap className="h-4 w-4 text-blue-500" />
                <span>ML-Powered</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'overview' && <OverviewTab analytics={analytics} />}
        {activeTab === 'anomalies' && <AnomaliesTab analytics={analytics} />}
        {activeTab === 'correlations' && <CorrelationsTab analytics={analytics} />}
        {activeTab === 'patterns' && <PatternsTab analytics={analytics} />}
        {activeTab === 'predictions' && <PredictionsTab analytics={analytics} />}
        {activeTab === 'security' && <SecurityTab analytics={analytics} />}
        {activeTab === 'performance' && <PerformanceTab analytics={analytics} />}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{ analytics: any }> = ({ analytics }) => {
  const advancedAnalytics = analytics.advancedAnalytics;
  const mlAnalytics = analytics.mlAnalytics;

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Overall Confidence"
          value={`${Math.round((advancedAnalytics?.confidence || 0.5) * 100)}%`}
          icon={Target}
          color="blue"
        />
        <MetricCard
          title="Risk Score"
          value={advancedAnalytics?.anomalyDetection?.riskScore ? 
            `${Math.round(advancedAnalytics.anomalyDetection.riskScore * 100)}%` : 'Low'}
          icon={Shield}
          color={advancedAnalytics?.anomalyDetection?.riskScore > 0.7 ? 'red' : 'green'}
        />
        <MetricCard
          title="Anomalies Found"
          value={mlAnalytics?.anomalyDetection?.consensus?.length || 0}
          icon={AlertTriangle}
          color="orange"
        />
        <MetricCard
          title="Strong Correlations"
          value={mlAnalytics?.correlationAnalysis?.strongestCorrelations?.length || 0}
          icon={Network}
          color="purple"
        />
      </div>

      {/* Recommendations */}
      {advancedAnalytics?.recommendations && advancedAnalytics.recommendations.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-blue-900 mb-3 flex items-center">
            <Info className="h-5 w-5 mr-2" />
            Key Recommendations
          </h3>
          <div className="space-y-3">
            {advancedAnalytics.recommendations.slice(0, 3).map((rec: any, index: number) => (
              <div key={index} className="flex items-start space-x-3">
                <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                  rec.priority === 'high' ? 'bg-red-500' : 
                  rec.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
                <div>
                  <h4 className="font-medium text-blue-900">{rec.title}</h4>
                  <p className="text-sm text-blue-700">{rec.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Processing Summary */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Processing Summary</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Processing Time:</span>
            <span className="ml-2 font-medium">{advancedAnalytics?.processingTime || 0}ms</span>
          </div>
          <div>
            <span className="text-gray-600">Analytics Enabled:</span>
            <span className="ml-2 font-medium">
              {analytics.advancedAnalytics ? 'Advanced' : ''}
              {analytics.advancedAnalytics && analytics.mlAnalytics ? ' + ' : ''}
              {analytics.mlAnalytics ? 'ML' : ''}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Anomalies Tab Component
const AnomaliesTab: React.FC<{ analytics: any }> = ({ analytics }) => {
  const anomalies = analytics.mlAnalytics?.anomalyDetection;
  const advancedAnomalies = analytics.advancedAnalytics?.anomalyDetection;

  if (!anomalies && !advancedAnomalies) {
    return <div className="text-center py-8 text-gray-500">No anomaly data available</div>;
  }

  return (
    <div className="space-y-6">
      {/* Anomaly Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-8 w-8 text-red-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">Critical Anomalies</p>
              <p className="text-2xl font-bold text-red-900">
                {anomalies?.algorithms?.isolationForest?.anomalies?.filter((a: any) => a.severity === 'high').length || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-yellow-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-yellow-800">Medium Risk</p>
              <p className="text-2xl font-bold text-yellow-900">
                {anomalies?.algorithms?.isolationForest?.anomalies?.filter((a: any) => a.severity === 'medium').length || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <Eye className="h-8 w-8 text-blue-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-blue-800">Total Detected</p>
              <p className="text-2xl font-bold text-blue-900">
                {anomalies?.consensus?.length || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Anomaly Details */}
      {anomalies?.algorithms?.isolationForest?.anomalies && (
        <div className="bg-white border border-gray-200 rounded-lg">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Isolation Forest Detection</h3>
          </div>
          <div className="p-4">
            <div className="space-y-3">
              {anomalies.algorithms.isolationForest.anomalies.slice(0, 10).map((anomaly: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      anomaly.severity === 'high' ? 'bg-red-500' : 'bg-yellow-500'
                    }`} />
                    <div>
                      <p className="font-medium text-gray-900">Entry #{anomaly.index}</p>
                      <p className="text-sm text-gray-600">
                        Score: {anomaly.score?.toFixed(3)} | Severity: {anomaly.severity}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Path Length: {anomaly.pathLength?.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Correlations Tab Component
const CorrelationsTab: React.FC<{ analytics: any }> = ({ analytics }) => {
  const correlations = analytics.mlAnalytics?.correlationAnalysis;
  const advancedCorrelations = analytics.advancedAnalytics?.correlationAnalysis;

  if (!correlations && !advancedCorrelations) {
    return <div className="text-center py-8 text-gray-500">No correlation data available</div>;
  }

  return (
    <div className="space-y-6">
      {/* Correlation Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {correlations?.methods?.pearson && (
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
              <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
              Pearson Correlations
            </h3>
            <div className="space-y-2">
              {correlations.methods.pearson.strongCorrelations?.slice(0, 5).map((corr: any, index: number) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <span className="text-sm font-medium">{corr.features?.join(' ↔ ')}</span>
                  <span className={`text-sm font-bold ${
                    Math.abs(corr.value) > 0.7 ? 'text-green-600' : 'text-blue-600'
                  }`}>
                    {corr.value?.toFixed(3)}
                  </span>
                </div>
              )) || <p className="text-gray-500 text-sm">No strong correlations found</p>}
            </div>
          </div>
        )}

        {correlations?.methods?.mutualInformation && (
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
              <Network className="h-5 w-5 mr-2 text-purple-600" />
              Mutual Information
            </h3>
            <div className="space-y-2">
              {correlations.methods.mutualInformation.strongDependencies?.slice(0, 5).map((dep: any, index: number) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <span className="text-sm font-medium">{dep.features?.join(' ↔ ')}</span>
                  <span className="text-sm font-bold text-purple-600">
                    {dep.value?.toFixed(3)}
                  </span>
                </div>
              )) || <p className="text-gray-500 text-sm">No strong dependencies found</p>}
            </div>
          </div>
        )}
      </div>

      {/* Causal Relationships */}
      {advancedCorrelations?.causal?.chains && advancedCorrelations.causal.chains.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
            Causal Relationships
          </h3>
          <div className="space-y-3">
            {advancedCorrelations.causal.chains.slice(0, 5).map((chain: any, index: number) => (
              <div key={index} className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">{chain.cause?.type}</span>
                    <span className="text-gray-400">→</span>
                    <span className="text-sm font-medium">{chain.effect?.type}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-green-700">Strength: {chain.strength?.toFixed(2)}</p>
                    <p className="text-xs text-green-600">Confidence: {chain.confidence?.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Placeholder components for other tabs
const PatternsTab: React.FC<{ analytics: any }> = ({ analytics }) => (
  <div className="text-center py-8 text-gray-500">Pattern analysis results will be displayed here</div>
);

const PredictionsTab: React.FC<{ analytics: any }> = ({ analytics }) => (
  <div className="text-center py-8 text-gray-500">Predictive insights will be displayed here</div>
);

const SecurityTab: React.FC<{ analytics: any }> = ({ analytics }) => (
  <div className="text-center py-8 text-gray-500">Security analysis results will be displayed here</div>
);

const PerformanceTab: React.FC<{ analytics: any }> = ({ analytics }) => (
  <div className="text-center py-8 text-gray-500">Performance analysis results will be displayed here</div>
);

// Utility Components
const MetricCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ComponentType<any>;
  color: string;
}> = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: 'text-blue-600 bg-blue-50 border-blue-200',
    red: 'text-red-600 bg-red-50 border-red-200',
    green: 'text-green-600 bg-green-50 border-green-200',
    orange: 'text-orange-600 bg-orange-50 border-orange-200',
    purple: 'text-purple-600 bg-purple-50 border-purple-200'
  };

  return (
    <div className={`border rounded-lg p-4 ${colorClasses[color as keyof typeof colorClasses] || colorClasses.blue}`}>
      <div className="flex items-center">
        <Icon className="h-8 w-8" />
        <div className="ml-3">
          <p className="text-sm font-medium opacity-75">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  );
};