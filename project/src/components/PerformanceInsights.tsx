import React, { useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Award,
  Target,
  Zap,
  Shield,
  BarChart3,
  Activity
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { 
  calculatePerformanceScore, 
  detectBottlenecks, 
  analyzePerformanceTrends,
  PerformanceScore,
  BottleneckAnalysis,
  PerformanceTrend
} from '../utils/performanceScoring';

interface PerformanceInsightsProps {
  jmeterAnalysis: JMeterAnalysis;
}

const PerformanceInsights: React.FC<PerformanceInsightsProps> = React.memo(({ jmeterAnalysis }) => {
  const performanceScore = useMemo(() => calculatePerformanceScore(jmeterAnalysis), [
    jmeterAnalysis.stats, 
    jmeterAnalysis.testDuration,
    jmeterAnalysis.errorAnalysis
  ]);
  const bottlenecks = useMemo(() => detectBottlenecks(jmeterAnalysis), [
    jmeterAnalysis.stats,
    jmeterAnalysis.timeSeriesData
  ]);
  const trends = useMemo(() => analyzePerformanceTrends(jmeterAnalysis), [
    jmeterAnalysis.timeSeriesData,
    jmeterAnalysis.stats
  ]);

  const getGradeColor = (grade: PerformanceScore['grade']) => {
    switch (grade) {
      case 'A+':
      case 'A': return 'text-green-600 bg-green-100';
      case 'B+':
      case 'B': return 'text-blue-600 bg-blue-100';
      case 'C+':
      case 'C': return 'text-yellow-600 bg-yellow-100';
      case 'D': return 'text-orange-600 bg-orange-100';
      case 'F': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityColor = (severity: BottleneckAnalysis['severity']) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-blue-600 bg-blue-100 border-blue-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getTrendIcon = (trend: PerformanceTrend['trend']) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'degrading': return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'stable': return <Activity className="w-4 h-4 text-blue-600" />;
    }
  };

  const ScoreCard: React.FC<{ title: string; score: number; icon: React.ReactNode; color: string }> = ({ title, score, icon, color }) => (
    <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <div className={`p-2 rounded-lg ${color}`}>
          {icon}
        </div>
        <span className="text-2xl font-bold text-gray-900">{score}</span>
      </div>
      <h3 className="text-sm font-medium text-gray-600">{title}</h3>
      <div className="mt-2 bg-gray-200 rounded-full h-2">
        <div 
          className={`h-2 rounded-full transition-all duration-500 ${score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Overall Performance Score */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Performance Score</h2>
            <p className="text-gray-600">Comprehensive analysis of your application's performance</p>
          </div>
          <div className="text-center">
            <div className={`inline-flex items-center px-4 py-2 rounded-full text-2xl font-bold ${getGradeColor(performanceScore.grade)}`}>
              <Award className="w-6 h-6 mr-2" />
              {performanceScore.grade}
            </div>
            <div className="text-3xl font-bold text-gray-900 mt-2">{performanceScore.overall}/100</div>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <ScoreCard 
            title="Response Time" 
            score={performanceScore.responseTime} 
            icon={<Target className="w-5 h-5 text-white" />}
            color="bg-gradient-to-r from-blue-400 to-blue-600"
          />
          <ScoreCard 
            title="Throughput" 
            score={performanceScore.throughput} 
            icon={<Zap className="w-5 h-5 text-white" />}
            color="bg-gradient-to-r from-green-400 to-green-600"
          />
          <ScoreCard 
            title="Error Rate" 
            score={performanceScore.errorRate} 
            icon={<Shield className="w-5 h-5 text-white" />}
            color="bg-gradient-to-r from-red-400 to-red-600"
          />
          <ScoreCard 
            title="Stability" 
            score={performanceScore.stability} 
            icon={<Activity className="w-5 h-5 text-white" />}
            color="bg-gradient-to-r from-purple-400 to-purple-600"
          />
          <ScoreCard 
            title="Scalability" 
            score={performanceScore.scalability} 
            icon={<BarChart3 className="w-5 h-5 text-white" />}
            color="bg-gradient-to-r from-indigo-400 to-indigo-600"
          />
        </div>
      </div>

      {/* Bottlenecks Analysis */}
      {bottlenecks.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center">
              <AlertTriangle className="w-6 h-6 text-orange-600 mr-3" />
              <h3 className="text-xl font-bold text-gray-900">Performance Bottlenecks</h3>
              <span className="ml-3 px-2 py-1 bg-orange-100 text-orange-800 text-sm font-medium rounded-full">
                {bottlenecks.length} detected
              </span>
            </div>
          </div>
          <div className="p-6 space-y-4">
            {bottlenecks.map((bottleneck, index) => (
              <div key={index} className={`p-4 rounded-lg border ${getSeverityColor(bottleneck.severity)}`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center">
                    <div className={`px-2 py-1 rounded text-xs font-medium uppercase ${getSeverityColor(bottleneck.severity)}`}>
                      {bottleneck.severity}
                    </div>
                    <span className="ml-2 font-medium text-gray-900">{bottleneck.type.replace('_', ' ')}</span>
                  </div>
                </div>
                <p className="text-gray-800 font-medium mb-1">{bottleneck.description}</p>
                <p className="text-gray-600 text-sm mb-2">{bottleneck.impact}</p>
                <div className="bg-white bg-opacity-50 rounded p-3 mb-2">
                  <p className="text-sm font-medium text-gray-700">💡 Recommendation:</p>
                  <p className="text-sm text-gray-600">{bottleneck.recommendation}</p>
                </div>
                {bottleneck.affectedRequests.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    <span className="text-xs text-gray-500">Affected requests:</span>
                    {bottleneck.affectedRequests.slice(0, 3).map((request, idx) => (
                      <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        {request}
                      </span>
                    ))}
                    {bottleneck.affectedRequests.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded">
                        +{bottleneck.affectedRequests.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Performance Trends */}
      {trends.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center">
              <TrendingUp className="w-6 h-6 text-blue-600 mr-3" />
              <h3 className="text-xl font-bold text-gray-900">Performance Trends</h3>
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trends.map((trend, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">{trend.metric}</span>
                    <div className="flex items-center">
                      {getTrendIcon(trend.trend)}
                      <span className={`ml-1 text-sm font-medium ${
                        trend.trend === 'improving' ? 'text-green-600' : 
                        trend.trend === 'degrading' ? 'text-red-600' : 'text-blue-600'
                      }`}>
                        {trend.changePercent.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">{trend.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recommendations */}
      {performanceScore.recommendations.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center">
              <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
              <h3 className="text-xl font-bold text-gray-900">Performance Recommendations</h3>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {performanceScore.recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start p-3 bg-green-50 rounded-lg border border-green-100">
                  <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <p className="text-gray-700">{recommendation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default PerformanceInsights;