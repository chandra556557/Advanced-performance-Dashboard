import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Activity, 
  GitCompare, 
  FileText,
  Zap,
  TrendingUp,
  Settings,
  Home,
  Target,
  AlertTriangle,
  Calculator,
  Brain,
  Database,
  Save,
  Upload
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { PerformanceDashboard } from './PerformanceDashboard';
import RealTimeMonitor from './RealTimeMonitor';
import EnhancedRealTimeMonitor from './EnhancedRealTimeMonitor';
import PerformanceAnalytics from './PerformanceAnalytics';
import TestComparison from './TestComparison';
import ErrorAnalysisDashboard from './ErrorAnalysisDashboard';
import { ErrorAnalysisDemoButton } from './ErrorAnalysisDemoButton';
import { SaveReportButton } from './SaveReportButton';
// import CapacityPlanning from './CapacityPlanning';
// import { CapacityPlanningDemoButton } from './CapacityPlanningDemoButton';
import AIDashboard from './AIDashboard';
import FallbackStatusIndicator from './FallbackStatusIndicator';
import { saveHistoricalTest } from '../services/historicalDataService';
import { trainFromAnalysis, predictPerformance } from '../services/selfTrainingAI';

interface MainDashboardProps {
  jmeterAnalysis: JMeterAnalysis | null;
  onFileUpload: (file: File) => void;
  onAnalysisLoad?: (analysis: JMeterAnalysis) => void;
  onNavigateToModule?: (module: string) => void;
}

  type TabType = 'overview' | 'realtime' | 'enhanced-realtime' | 'analytics' | 'comparison' | 'error-analysis' | 'ai-dashboard';

const MainDashboard: React.FC<MainDashboardProps> = ({ jmeterAnalysis, onFileUpload, onAnalysisLoad, onNavigateToModule }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isRealTimeActive, setIsRealTimeActive] = useState(false);
  const [comparisonTests, setComparisonTests] = useState<Array<{
    id: string;
    name: string;
    date: Date;
    analysis: JMeterAnalysis;
  }>>([]);
  const [aiPrediction, setAiPrediction] = useState<any>(null);
  const [trainingId, setTrainingId] = useState<string | null>(null);

  const tabs = [
    {
      id: 'overview' as TabType,
      name: 'Performance Overview',
      icon: <Home className="w-5 h-5" />,
      description: 'Comprehensive performance analysis and metrics'
    },
    {
      id: 'realtime' as TabType,
      name: 'Real-time Monitor',
      icon: <Activity className="w-5 h-5" />,
      description: 'Live performance monitoring and alerts'
    },
    {
      id: 'enhanced-realtime' as TabType,
      name: 'Enhanced Monitor',
      icon: <Zap className="w-5 h-5" />,
      description: 'Advanced real-time monitoring with performance predictions'
    },
    {
      id: 'analytics' as TabType,
      name: 'Performance Analytics',
      icon: <BarChart3 className="w-5 h-5" />,
      description: 'Comprehensive performance analysis and insights'
    },
    {
      id: 'comparison' as TabType,
      name: 'Test Comparison',
      icon: <GitCompare className="w-5 h-5" />,
      description: 'Compare multiple test results and identify trends'
    },
    {
      id: 'error-analysis' as TabType,
      name: 'Error Analysis',
      icon: <AlertTriangle className="w-5 h-5" />,
      description: 'Advanced error taxonomy and root cause correlation'
    },
    // {
    //   id: 'capacity-planning' as TabType,
    //   name: 'Capacity Planning',
    //   icon: <Calculator className="w-5 h-5" />,
    //   description: 'Advanced capacity forecasting and resource optimization'
    // },
    {
      id: 'ai-dashboard' as TabType,
      name: 'AI Analysis',
      icon: <Brain className="w-5 h-5" />,
      description: 'Advanced AI-powered performance analysis and insights'
    }
  ];

  const handleAddTestToComparison = () => {
    if (jmeterAnalysis) {
      const newTest = {
        id: Date.now().toString(),
        name: `Test ${comparisonTests.length + 1}`,
        date: new Date(),
        analysis: jmeterAnalysis
      };
      setComparisonTests(prev => [...prev, newTest]);
    }
  };

  const handleRemoveTestFromComparison = (id: string) => {
    setComparisonTests(prev => prev.filter(test => test.id !== id));
  };

  const handleSaveToHistory = async () => {
    if (!jmeterAnalysis) return;

    const testName = prompt('Enter a name for this test:');
    if (!testName) return;

    const metadata = {
      testEnvironment: prompt('Test Environment (optional):') || undefined,
      testType: prompt('Test Type (optional):') || undefined,
      buildVersion: prompt('Build Version (optional):') || undefined,
      userCount: jmeterAnalysis.maxConcurrentUsers,
      duration: jmeterAnalysis.testDuration
    };

    try {
      const result = await saveHistoricalTest(
        testName,
        'current-test.jtl',
        jmeterAnalysis,
        metadata,
        []
      );

      if (result.success) {
        alert('Test saved successfully to historical data!');
      } else {
        alert(`Failed to save test: ${result.error}`);
      }
    } catch (error) {
      console.error('Error saving test:', error);
      alert('Failed to save test to historical data.');
    }
  };

  // Auto-train AI when new analysis data is available
  useEffect(() => {
    const trainAI = async () => {
      if (jmeterAnalysis) {
        try {
          // Train the AI with the new analysis data
          const result = await trainFromAnalysis(jmeterAnalysis, {
            testName: `Auto-training-${Date.now()}`,
            timestamp: new Date(),
            environment: 'production'
          });
          
          if (result.success) {
            setTrainingId(result.trainingId);
            
            // Generate predictions based on the current data
            const prediction = await predictPerformance({
              userCount: jmeterAnalysis.maxConcurrentUsers || 100,
              duration: jmeterAnalysis.testDuration || 300,
              environment: 'production'
            });
            
            setAiPrediction(prediction);
            console.log('AI training completed and predictions generated');
          }
        } catch (error) {
          console.error('Error during AI training:', error);
        }
      }
    };

    trainAI();
  }, [jmeterAnalysis]);

  const renderTabContent = () => {
    if (!jmeterAnalysis && activeTab !== 'realtime') {
      return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Test Data Available</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Upload a JMeter test result file to view {tabs.find(t => t.id === activeTab)?.name.toLowerCase()}.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <label className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
              <FileText className="w-5 h-5" />
              Upload Test Results
              <input
                type="file"
                accept=".jtl,.csv,.xml"
                onChange={(e) => e.target.files?.[0] && onFileUpload(e.target.files[0])}
                className="hidden"
              />
            </label>
            {onAnalysisLoad && activeTab === 'error-analysis' && (
              <ErrorAnalysisDemoButton 
                onDemoLoad={onAnalysisLoad}
              />
            )}
            {/* {onAnalysisLoad && activeTab === 'capacity-planning' && (
              <CapacityPlanningDemoButton 
                onDemoLoad={onAnalysisLoad}
              />
            )} */}
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'overview':
        return jmeterAnalysis ? <PerformanceDashboard jmeterAnalysis={jmeterAnalysis} /> : null;
      
      case 'realtime':
        return <RealTimeMonitor />;
      
      case 'enhanced-realtime':
        return <EnhancedRealTimeMonitor />;
      
      case 'analytics':
        return <PerformanceAnalytics />;
      
      case 'comparison':
        return (
          <div className="space-y-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg">
                    <GitCompare className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Test Comparison</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Compare multiple test results to identify performance trends
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  {jmeterAnalysis && (
                    <button
                      onClick={handleAddTestToComparison}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <GitCompare className="w-4 h-4" />
                      Add Current Test
                    </button>
                  )}
                  
                  {onNavigateToModule && (
                    <button
                      onClick={() => onNavigateToModule('test-comparison')}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      Multi-File Upload
                    </button>
                  )}
                </div>
              </div>
            </div>
            
            <TestComparison
              tests={comparisonTests}
              onAddTest={handleAddTestToComparison}
              onRemoveTest={handleRemoveTestFromComparison}
            />
          </div>
        );
      
      case 'error-analysis':
        return jmeterAnalysis ? <ErrorAnalysisDashboard analysis={jmeterAnalysis} /> : null;
      
      // case 'capacity-planning':
      //   return jmeterAnalysis ? <CapacityPlanning jmeterAnalysis={jmeterAnalysis} /> : null;
      
      case 'ai-dashboard':
        return <AIDashboard jmeterAnalysis={jmeterAnalysis} />;
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className={`${activeTab === tab.id ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400'}`}>
                  {tab.icon}
                </div>
                <div className="text-left">
                  <div className="font-medium">{tab.name}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
                    {tab.description}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Fallback Status Indicator */}
        <div className="mb-6">
          <FallbackStatusIndicator showDetails={true} autoHide={false} />
        </div>
        
        <div className="animate-fade-in">
          {renderTabContent()}
        </div>
      </div>

      {/* Quick Stats Bar (when data is available) */}
      {jmeterAnalysis && (
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-6">
                <div className="flex items-center">
                  <BarChart3 className="w-4 h-4 text-blue-500 mr-2" />
                  <span className="text-gray-600 dark:text-gray-300">
                    {jmeterAnalysis.totalSamples.toLocaleString()} samples
                  </span>
                </div>
                <div className="flex items-center">
                  <Zap className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-gray-600 dark:text-gray-300">
                    {Math.round(jmeterAnalysis.averageResponseTime)}ms avg
                  </span>
                </div>
                <div className="flex items-center">
                  <TrendingUp className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-gray-600 dark:text-gray-300">
                    {((jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100).toFixed(2)}% errors
                  </span>
                </div>
                {trainingId && (
                  <div className="flex items-center">
                    <Brain className="w-4 h-4 text-emerald-500 mr-2" />
                    <span className="text-gray-600 dark:text-gray-300">
                      AI trained
                    </span>
                  </div>
                )}
                {aiPrediction && (
                  <div className="flex items-center">
                    <Target className="w-4 h-4 text-amber-500 mr-2" />
                    <span className="text-gray-600 dark:text-gray-300">
                      Predictions ready
                    </span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-4">
                <SaveReportButton 
                  analysis={jmeterAnalysis}
                  variant="quick"
                  className="text-sm"
                  onSaved={(reportId) => {
                    console.log('Report saved with ID:', reportId);
                  }}
                />
                <button
                  onClick={handleSaveToHistory}
                  className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
                  title="Save to Historical Data"
                >
                  <Database className="w-4 h-4" />
                  Save to History
                </button>
                {onNavigateToModule && (
                  <>
                    <button
                      onClick={() => onNavigateToModule('historical-data')}
                      className="flex items-center gap-2 px-3 py-1.5 bg-gray-600 hover:bg-gray-700 text-white text-sm rounded-lg transition-colors"
                      title="View Historical Data"
                    >
                      <Database className="w-4 h-4" />
                      View History
                    </button>
                    {(trainingId || aiPrediction) && (
                      <button
                        onClick={() => onNavigateToModule('self-training-ai')}
                        className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded-lg transition-colors"
                        title="View Self-Training AI Dashboard"
                      >
                        <Brain className="w-4 h-4" />
                        AI Dashboard
                      </button>
                    )}
                  </>
                )}
                <div className="text-gray-500 dark:text-gray-400">
                  {tabs.find(t => t.id === activeTab)?.name}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainDashboard;