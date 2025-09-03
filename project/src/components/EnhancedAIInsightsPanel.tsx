import React, { useState, useMemo } from 'react';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  AlertTriangle, 
  CheckCircle, 
  Info,
  Target,
  History,
  Lightbulb,
  Zap,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { 
  calculatePerformanceScore, 
  detectBottlenecks, 
  analyzePerformanceTrends,
  generateAdvancedRecommendations,
  compareWithHistorical,
  PerformanceScore,
  BottleneckAnalysis,
  PerformanceTrend,
  HistoricalComparison
} from '../utils/performanceScoring';

interface EnhancedAIInsightsPanelProps {
  jmeterAnalysis: JMeterAnalysis;
  historicalAnalyses?: JMeterAnalysis[];
  className?: string;
}

export const EnhancedAIInsightsPanel: React.FC<EnhancedAIInsightsPanelProps> = ({
  jmeterAnalysis,
  historicalAnalyses = [],
  className = ''
}) => {
  const [expandedSections, setExpandedSections] = useState<string[]>(['score', 'bottlenecks']);

  // AI-powered analysis
  const performanceScore = useMemo(() => 
    calculatePerformanceScore(jmeterAnalysis), 
    [jmeterAnalysis]
  );
  
  const bottlenecks = useMemo(() => 
    detectBottlenecks(jmeterAnalysis), 
    [jmeterAnalysis]
  );
  
  const trends = useMemo(() => 
    analyzePerformanceTrends(jmeterAnalysis), 
    [jmeterAnalysis]
  );
  
  const historicalComparison = useMemo(() => 
    compareWithHistorical(jmeterAnalysis, historicalAnalyses), 
    [jmeterAnalysis, historicalAnalyses]
  );
  
  const recommendations = useMemo(() => 
    generateAdvancedRecommendations(jmeterAnalysis, bottlenecks, trends, historicalComparison), 
    [jmeterAnalysis, bottlenecks, trends, historicalComparison]
  );

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const getGradeColor = (grade: PerformanceScore['grade']) => {
    switch (grade) {
      case 'A+':
      case 'A': return 'text-green-600 bg-green-100 border-green-200';
      case 'B+':
      case 'B': return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'C+':
      case 'C': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'D': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'F': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'high': return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      case 'medium': return <Info className="w-5 h-5 text-yellow-500" />;
      case 'low': return <CheckCircle className="w-5 h-5 text-blue-500" />;
      default: return <Info className="w-5 h-5 text-gray-500" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'degrading': return <TrendingDown className="w-5 h-5 text-red-500" />;
      case 'stable': return <Minus className="w-5 h-5 text-gray-500" />;
      default: return <Minus className="w-5 h-5 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-50 border-red-200';
      case 'high': return 'bg-orange-50 border-orange-200';
      case 'medium': return 'bg-yellow-50 border-yellow-200';
      case 'low': return 'bg-blue-50 border-blue-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const renderSection = (
    id: string,
    title: string,
    icon: React.ReactNode,
    children: React.ReactNode,
    badge?: string
  ) => {
    const isExpanded = expandedSections.includes(id);
    
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        <button
          onClick={() => toggleSection(id)}
          className="w-full px-6 py-4 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 flex items-center justify-between hover:from-gray-100 hover:to-gray-200 transition-colors"
        >
          <div className="flex items-center space-x-3">
            {icon}
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            {badge && (
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                {badge}
              </span>
            )}
          </div>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-gray-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-500" />
          )}
        </button>
        {isExpanded && (
          <div className="p-6">
            {children}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center space-x-3 mb-3">
          <Brain className="w-8 h-8 text-purple-600" />
          <h2 className="text-3xl font-bold text-gray-900">AI Performance Insights</h2>
        </div>
        <p className="text-gray-600">AI-powered analysis with actionable recommendations</p>
      </div>

      {/* Performance Score */}
      {renderSection(
        'score',
        'Performance Score',
        <Target className="w-6 h-6 text-purple-600" />,
        <div className="space-y-6">
          <div className="text-center">
            <div className={`inline-flex items-center px-6 py-3 rounded-full border-2 ${getGradeColor(performanceScore.grade)}`}>
              <span className="text-4xl font-bold mr-3">{performanceScore.grade}</span>
              <div className="text-left">
                <div className="font-semibold">Overall Score</div>
                <div className="text-sm opacity-75">{performanceScore.overall}/100</div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'Response Time', value: performanceScore.responseTime, icon: '⚡' },
              { label: 'Throughput', value: performanceScore.throughput, icon: '📈' },
              { label: 'Error Rate', value: performanceScore.errorRate, icon: '🛡️' },
              { label: 'Stability', value: performanceScore.stability, icon: '⚖️' },
              { label: 'Scalability', value: performanceScore.scalability, icon: '📊' }
            ].map((metric) => (
              <div key={metric.label} className="bg-gray-50 rounded-lg p-4 text-center">
                <div className="text-2xl mb-1">{metric.icon}</div>
                <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
                <div className="text-sm text-gray-600">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>,
        performanceScore.grade
      )}

      {/* Bottleneck Analysis */}
      {renderSection(
        'bottlenecks',
        'Bottleneck Analysis',
        <AlertTriangle className="w-6 h-6 text-red-600" />,
        <div className="space-y-4">
          {bottlenecks.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <p className="text-gray-600">No significant bottlenecks detected! 🎉</p>
            </div>
          ) : (
            bottlenecks.map((bottleneck, index) => (
              <div key={index} className={`p-4 rounded-lg border-2 ${getSeverityColor(bottleneck.severity)}`}>
                <div className="flex items-start space-x-3">
                  {getSeverityIcon(bottleneck.severity)}
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="font-semibold text-gray-900">{bottleneck.description}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium uppercase ${
                        bottleneck.severity === 'critical' ? 'bg-red-100 text-red-800' :
                        bottleneck.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                        bottleneck.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {bottleneck.severity}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-2">{bottleneck.impact}</p>
                    <div className="bg-white p-3 rounded border border-gray-200">
                      <p className="text-sm font-medium text-gray-900">💡 Recommendation:</p>
                      <p className="text-sm text-gray-700">{bottleneck.recommendation}</p>
                    </div>
                    {bottleneck.affectedRequests.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500">Affected requests: {bottleneck.affectedRequests.join(', ')}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>,
        bottlenecks.length > 0 ? `${bottlenecks.length} found` : 'All clear'
      )}

      {/* Performance Trends */}
      {renderSection(
        'trends',
        'Performance Trends',
        <TrendingUp className="w-6 h-6 text-blue-600" />,
        <div className="space-y-4">
          {trends.length === 0 ? (
            <div className="text-center py-8">
              <Info className="w-12 h-12 text-blue-500 mx-auto mb-3" />
              <p className="text-gray-600">Insufficient data for trend analysis</p>
            </div>
          ) : (
            trends.map((trend, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    {getTrendIcon(trend.trend)}
                    <h4 className="font-semibold text-gray-900">{trend.metric}</h4>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    trend.trend === 'improving' ? 'bg-green-100 text-green-800' :
                    trend.trend === 'degrading' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {trend.changePercent.toFixed(1)}% change
                  </span>
                </div>
                <p className="text-gray-600">{trend.description}</p>
              </div>
            ))
          )}
        </div>,
        trends.length > 0 ? `${trends.length} trends` : undefined
      )}

      {/* Historical Comparison */}
      {historicalComparison.length > 0 && renderSection(
        'historical',
        'Historical Comparison',
        <History className="w-6 h-6 text-indigo-600" />,
        <div className="space-y-4">
          {historicalComparison.map((comp, index) => (
            <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">{comp.metric}</h4>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                    comp.comparison === 'better' ? 'bg-green-100 text-green-800' :
                    comp.comparison === 'worse' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {comp.comparison}
                  </span>
                  <span className="text-sm text-gray-500">{comp.percentile.toFixed(0)}th percentile</span>
                </div>
              </div>
              <p className="text-gray-600">{comp.description}</p>
            </div>
          ))}
        </div>,
        `vs ${historicalAnalyses.length} tests`
      )}

      {/* Smart Recommendations */}
      {renderSection(
        'recommendations',
        'Smart Recommendations',
        <Lightbulb className="w-6 h-6 text-yellow-600" />,
        <div className="space-y-3">
          {recommendations.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <p className="text-gray-600">Your system is performing well! No immediate recommendations.</p>
            </div>
          ) : (
            recommendations.map((recommendation, index) => (
              <div key={index} className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                <div className="flex items-start space-x-3">
                  <Zap className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <p className="text-gray-800 font-medium">{recommendation}</p>
                </div>
              </div>
            ))
          )}
        </div>,
        recommendations.length > 0 ? `${recommendations.length} insights` : 'All good'
      )}
    </div>
  );
};

export default EnhancedAIInsightsPanel;