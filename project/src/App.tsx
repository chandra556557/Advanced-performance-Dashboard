import React, { useState, Suspense, lazy } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ReportProvider } from './contexts/ReportContext';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { NavigationMenu } from './components/layout/NavigationMenu';
import { Breadcrumb } from './components/layout/Breadcrumb';
import MainDashboard from './components/MainDashboard';
import { ModuleLoadingSpinner } from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';
import { AdvancedAIDashboard } from './components/AdvancedAIDashboard';
import { LogAnalysisDemo } from './components/LogAnalysisDemo';

// Lazy load heavy components to reduce initial bundle size
const UserManagement = lazy(() => import('./components/admin/UserManagement').then(module => ({ default: module.UserManagement })));
const AdminPanel = lazy(() => import('./components/admin/AdminPanel').then(module => ({ default: module.AdminPanel })));
const RealTimeMonitoring = lazy(() => import('./components/advanced/RealTimeMonitoring').then(module => ({ default: module.RealTimeMonitoring })));
const AdvancedAnalytics = lazy(() => import('./components/advanced/AdvancedAnalytics').then(module => ({ default: module.AdvancedAnalytics })));
const AlertSystem = lazy(() => import('./components/advanced/AlertSystem').then(module => ({ default: module.AlertSystem })));
const ComparisonTool = lazy(() => import('./components/advanced/ComparisonTool').then(module => ({ default: module.ComparisonTool })));
const TestComparison = lazy(() => import('./components/TestComparison'));
const PerformanceInsights = lazy(() => import('./components/PerformanceInsights'));
const RealTimeMonitor = lazy(() => import('./components/RealTimeMonitor'));
const SavedReports = lazy(() => import('./components/SavedReports').then(module => ({ default: module.SavedReports })));
const LogAnalysisDashboard = lazy(() => import('./components/LogAnalysisDashboard').then(module => ({ default: module.LogAnalysisDashboard })));
const AILogAnalysisDemo = lazy(() => import('./components/AILogAnalysisDemo').then(module => ({ default: module.AILogAnalysisDemo })));
const AdaptiveLearningDashboard = lazy(() => import('./components/AdaptiveLearningDashboard').then(module => ({ default: module.AdaptiveLearningDashboard })));
const AdaptiveLearningDemo = lazy(() => import('./components/AdaptiveLearningDemo').then(module => ({ default: module.AdaptiveLearningDemo })));
const AdaptiveLearningTest = lazy(() => import('./components/AdaptiveLearningTest').then(module => ({ default: module.AdaptiveLearningTest })));
const AppDynamicsDemo = lazy(() => import('./components/AppDynamicsDemo').then(module => ({ default: module.AppDynamicsDemo })));
const AIInsightsDashboard = lazy(() => import('./components/AIInsightsDashboard').then(module => ({ default: module.AIInsightsDashboard })));
const ModernAIInsightsDashboard = lazy(() => import('./components/ModernAIInsightsDashboard').then(module => ({ default: module.ModernAIInsightsDashboard })));
const AIVisualizationDashboard = lazy(() => import('./components/AIVisualizationDashboard').then(module => ({ default: module.AIVisualizationDashboard })));
// const CapacityPlanningDashboard = lazy(() => import('./components/CapacityPlanningDashboard').then(module => ({ default: module.CapacityPlanningDashboard })));
const ErrorAnalysisDashboard = lazy(() => import('./components/ErrorAnalysisDashboard'));
const MobileOptimizedDashboard = lazy(() => import('./components/MobileOptimizedDashboard').then(module => ({ default: module.MobileOptimizedDashboard })));
const PerformanceDashboard = lazy(() => import('./components/PerformanceDashboard').then(module => ({ default: module.PerformanceDashboard })));
const PredictiveAnalyticsDashboard = lazy(() => import('./components/PredictiveAnalyticsDashboard'));
const RealTimeAnalyticsDashboard = lazy(() => import('./components/RealTimeAnalyticsDashboard').then(module => ({ default: module.RealTimeAnalyticsDashboard })));
const CSVDiagnosticTool = lazy(() => import('./components/CSVDiagnosticTool').then(module => ({ default: module.CSVDiagnosticTool })));
const CSVDiagnosticTest = lazy(() => import('./components/CSVDiagnosticTest').then(module => ({ default: module.CSVDiagnosticTest })));
const CSVParserTest = lazy(() => import('./components/CSVParserTest').then(module => ({ default: module.CSVParserTest })));
const ErrorAnalysisTest = lazy(() => import('./components/ErrorAnalysisTest'));
const MLDashboard = lazy(() => import('./components/MLDashboard'));
const FileUploadTest = lazy(() => import('./components/FileUploadTest').then(module => ({ default: module.FileUploadTest })));
const DebugFileUpload = lazy(() => import('./components/DebugFileUpload').then(module => ({ default: module.DebugFileUpload })));
const SimpleFileUploadTest = lazy(() => import('./components/SimpleFileUploadTest').then(module => ({ default: module.SimpleFileUploadTest })));
const EnterpriseAIDashboard = lazy(() => import('./components/EnterpriseAIDashboard').then(module => ({ default: module.EnterpriseAIDashboard })));
const RealTimeAIInsights = lazy(() => import('./components/RealTimeAIInsights').then(module => ({ default: module.RealTimeAIInsights })));
const AIRealtimeDashboard = lazy(() => import('./components/AIRealtimeDashboard').then(module => ({ default: module.AIRealtimeDashboard })));
const AIInsightsTest = lazy(() => import('./components/AIInsightsTest').then(module => ({ default: module.AIInsightsTest })));
const PredictiveAnalyticsTest = lazy(() => import('./components/PredictiveAnalyticsTest').then(module => ({ default: module.PredictiveAnalyticsTest })));
const AIVisualizationTest = lazy(() => import('./components/AIVisualizationTest').then(module => ({ default: module.AIVisualizationTest })));
const FileUploadDebugTest = lazy(() => import('./components/upload/FileUploadDebugTest').then(module => ({ default: module.FileUploadDebugTest })));
const AIErrorDashboard = lazy(() => import('./components/AIErrorDashboard').then(module => ({ default: module.AIErrorDashboard })));
const HistoricalDataManager = lazy(() => import('./components/HistoricalDataManager').then(module => ({ default: module.default })));
const EnhancedTestComparison = lazy(() => import('./components/EnhancedTestComparison').then(module => ({ default: module.default })));
const SelfTrainingAIDashboard = lazy(() => import('./components/SelfTrainingAIDashboard').then(module => ({ default: module.SelfTrainingAIDashboard })));

// Keep frequently used components as regular imports
import { ExportDialog } from './components/ExportDialog';
import { EnhancedFileUpload } from './components/upload/EnhancedFileUpload';
import { MultiFileUpload } from './components/upload/MultiFileUpload';
import { Clock, Activity, Users, FileText, Sparkles, Brain } from 'lucide-react';
import { getHistoricalAnalysesApi } from './api/testResultsApi';
import { getDemoDataWithHistory } from './utils/demoDataGenerator';
import { JMeterAnalysis } from './types';

const AuthenticatedApp: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [activeModule, setActiveModule] = useState('performance');
  const [jmeterAnalysis, setJMeterAnalysis] = useState<JMeterAnalysis | null>(null);
  const [isRealTimeActive, setIsRealTimeActive] = useState(false);
  const [isNavigationMenuOpen, setIsNavigationMenuOpen] = useState(false);
  const [comparisonTests, setComparisonTests] = useState<Array<{
    id: string;
    name: string;
    date: Date;
    analysis: JMeterAnalysis;
  }>>([]);

  const handleAnalysisComplete = (analysis: JMeterAnalysis) => {
    try {
      // Validate the analysis object has required properties
      if (!analysis || typeof analysis !== 'object') {
        console.error('Invalid analysis object received:', analysis);
        return;
      }

      // Ensure required properties exist with fallbacks
      const totalSamples = analysis.totalSamples || 0;
      const testDuration = analysis.testDuration || 0;
      const totalErrors = analysis.totalErrors || 0;
      
      // Calculate error rate safely
      const errorRate = totalSamples > 0 
        ? ((totalErrors / totalSamples) * 100).toFixed(2) + '%' 
        : '0.00%';

      console.log('Analysis completed successfully:', {
        totalSamples,
        testDuration,
        errorRate
      });
      
      setJMeterAnalysis(analysis);
    } catch (error) {
      console.error('Error processing analysis data:', error);
    }
  };

  const handleAddTestForComparison = () => {
    try {
      if (jmeterAnalysis && typeof jmeterAnalysis === 'object') {
        // Create a deep copy to avoid reference issues
        const analysisCopy = JSON.parse(JSON.stringify(jmeterAnalysis));
        
        const newTest = {
          id: `test-${Date.now()}`,
          name: `Test ${comparisonTests.length + 1}`,
          date: new Date(),
          analysis: analysisCopy
        };
        
        setComparisonTests(prev => [...prev, newTest]);
      } else {
        console.error('Cannot add test for comparison: Invalid or missing JMeter analysis data');
      }
    } catch (error) {
      console.error('Error adding test for comparison:', error);
    }
  };

  const handleRemoveTestFromComparison = (id: string) => {
    setComparisonTests(prev => prev.filter(test => test.id !== id));
  };

  const renderModuleContent = () => {
    switch (activeModule) {
      case 'performance':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <ErrorBoundary
              componentName="PerformanceDashboard"
              onError={(error, errorInfo) => {
                console.error('Performance Dashboard Error:', error);
                console.error('Component Stack:', errorInfo.componentStack);
              }}
              fallback={
                <div className="p-6 bg-white rounded-xl shadow-lg">
                  <h2 className="text-xl font-bold text-red-600 mb-4">Dashboard Error</h2>
                  <p className="text-gray-700 mb-6">There was an error loading the performance dashboard.</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              }
            >
              {!jmeterAnalysis ? (
                <EnhancedFileUpload onAnalysisComplete={handleAnalysisComplete} />
              ) : (
                <MainDashboard 
                  jmeterAnalysis={jmeterAnalysis} 
                  onFileUpload={(file) => {}} 
                  onAnalysisLoad={setJMeterAnalysis}
                  onNavigateToModule={setActiveModule}
                />
              )}
            </ErrorBoundary>
          </ProtectedRoute>
        );

      case 'realtime':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <ErrorBoundary 
              componentName="RealTimeMonitoring"
              onError={(error, errorInfo) => {
                console.error('Real-Time Monitoring Error:', error);
                console.error('Component Stack:', errorInfo.componentStack);
              }}
              fallback={
                <div className="p-6 bg-white rounded-xl shadow-lg">
                  <h2 className="text-xl font-bold text-red-600 mb-4">Real-time Monitoring Error</h2>
                  <p className="text-gray-700 mb-6">There was an error loading the real-time monitoring component.</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              }
            >
              <Suspense fallback={<ModuleLoadingSpinner moduleName="Real-time Monitoring" />}>
                <RealTimeMonitoring jmeterAnalysis={jmeterAnalysis} />
              </Suspense>
            </ErrorBoundary>
          </ProtectedRoute>
        );

      case 'analytics':
        return (
          <ProtectedRoute requiredPermissions={['analytics-view']}>
            <ErrorBoundary
              componentName="AdvancedAnalytics"
              onError={(error, errorInfo) => {
                console.error('Advanced Analytics Error:', error);
                console.error('Component Stack:', errorInfo.componentStack);
              }}
              fallback={
                <div className="p-6 bg-white rounded-xl shadow-lg">
                  <h2 className="text-xl font-bold text-red-600 mb-4">Analytics Error</h2>
                  <p className="text-gray-700 mb-6">There was an error loading the advanced analytics module.</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              }
            >
              <Suspense fallback={<ModuleLoadingSpinner moduleName="Advanced Analytics" />}>
                {jmeterAnalysis ? (
                  <AdvancedAnalytics jmeterAnalysis={jmeterAnalysis} />
                ) : (
                  <div className="p-6 bg-white rounded-xl shadow-lg">
                    <h2 className="text-xl font-bold text-amber-600 mb-4">No Analysis Data</h2>
                    <p className="text-gray-700 mb-6">Please upload a JMeter results file to view analytics.</p>
                    <button 
                      onClick={() => setActiveModule('performance')} 
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                    >
                      Go to Upload
                    </button>
                  </div>
                )}
              </Suspense>
            </ErrorBoundary>
          </ProtectedRoute>
        );

      case 'comparison':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <ErrorBoundary
              componentName="ComparisonTool"
              onError={(error, errorInfo) => {
                console.error('Comparison Tool Error:', error);
                console.error('Component Stack:', errorInfo.componentStack);
              }}
              fallback={
                <div className="p-6 bg-white rounded-xl shadow-lg">
                  <h2 className="text-xl font-bold text-red-600 mb-4">Comparison Error</h2>
                  <p className="text-gray-700 mb-6">There was an error loading the comparison tool.</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              }
            >
              <Suspense fallback={<ModuleLoadingSpinner moduleName="Comparison Tool" />}>
                <ComparisonTool />
              </Suspense>
            </ErrorBoundary>
          </ProtectedRoute>
        );

      case 'alerts':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <ErrorBoundary
              componentName="AlertSystem"
              onError={(error, errorInfo) => {
                console.error('Alert System Error:', error);
                console.error('Component Stack:', errorInfo.componentStack);
              }}
              fallback={
                <div className="p-6 bg-white rounded-xl shadow-lg">
                  <h2 className="text-xl font-bold text-red-600 mb-4">Alert System Error</h2>
                  <p className="text-gray-700 mb-6">There was an error loading the alert system.</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              }
            >
              <Suspense fallback={<ModuleLoadingSpinner moduleName="Alert System" />}>
                <AlertSystem />
              </Suspense>
            </ErrorBoundary>
          </ProtectedRoute>
        );

      case 'test-comparison':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <ErrorBoundary
              componentName="TestComparison"
              onError={(error, errorInfo) => {
                console.error('Test Comparison Error:', error);
                console.error('Component Stack:', errorInfo.componentStack);
              }}
              fallback={
                <div className="p-6 bg-white rounded-xl shadow-lg">
                  <h2 className="text-xl font-bold text-red-600 mb-4">Comparison Error</h2>
                  <p className="text-gray-700 mb-6">There was an error loading the test comparison component.</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              }
            >
              <Suspense fallback={<ModuleLoadingSpinner moduleName="Test Comparison" />}>
                {comparisonTests.length > 0 ? (
                  <TestComparison 
                    tests={comparisonTests}
                    onAddTest={() => {
                      // Reset comparison tests to go back to upload screen
                      setComparisonTests([]);
                    }}
                    onRemoveTest={handleRemoveTestFromComparison}
                  />
                ) : (
                  <MultiFileUpload 
                    onFilesAnalyzed={(analyses) => {
                      setComparisonTests(analyses);
                      console.log("Files analyzed:", analyses.length);
                    }}
                    onNavigateToComparison={() => {
                      // We're already on the test-comparison page, so we don't need to navigate
                      console.log("Navigate to comparison called");
                    }}
                  />
                )}
              </Suspense>
            </ErrorBoundary>
          </ProtectedRoute>
        );

      case 'performance-insights':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <ErrorBoundary
              componentName="PerformanceInsights"
              onError={(error, errorInfo) => {
                console.error('PerformanceInsights Error:', error);
                console.error('Component Stack:', errorInfo.componentStack);
              }}
              fallback={
                <div className="p-6 bg-white rounded-xl shadow-lg">
                  <h2 className="text-xl font-bold text-red-600 mb-4">Performance Insights Error</h2>
                  <p className="text-gray-700 mb-6">There was an error loading the performance insights component.</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              }
            >
              <Suspense fallback={<ModuleLoadingSpinner moduleName="Performance Insights" />}>
                {(() => {
                  try {
                    // Safely get analysis data with error handling
                    let analysisData;
                    if (jmeterAnalysis && typeof jmeterAnalysis === 'object') {
                      analysisData = jmeterAnalysis;
                    } else {
                      // Fallback to demo data if jmeterAnalysis is invalid
                      analysisData = getDemoDataWithHistory().current;
                    }
                    
                    return (
                      <div>
                        {!jmeterAnalysis && (
                          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4 mb-6">
                            <div className="flex items-center space-x-2">
                              <Sparkles className="w-5 h-5 text-blue-600" />
                              <span className="font-medium text-blue-800">Demo Mode</span>
                            </div>
                        <p className="text-blue-700 mt-1">
                          Exploring with sample data. Upload your JMeter results to see real insights!
                        </p>
                      </div>
                    )}
                    <PerformanceInsights jmeterAnalysis={analysisData} />
                  </div>
                );
              } catch (error) {
                console.error('Error rendering Performance Insights:', error);
                return (
                  <div className="p-6 bg-white rounded-xl shadow-lg">
                    <h2 className="text-xl font-bold text-red-600 mb-4">Data Error</h2>
                    <p className="text-gray-700 mb-6">There was an error processing the performance data.</p>
                    <button 
                      onClick={() => window.location.reload()} 
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                    >
                      Refresh
                    </button>
                  </div>
                );
              }
              })()}
            </Suspense>
            </ErrorBoundary>
          </ProtectedRoute>
        );



      case 'realtime-monitor':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Real-time Monitor" />}>
              <RealTimeMonitor 
                isActive={isRealTimeActive} 
                onToggle={() => setIsRealTimeActive(!isRealTimeActive)} 
              />
            </Suspense>
          </ProtectedRoute>
        );

      case 'saved-reports':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Saved Reports" />}>
              <div className="p-6">
                <SavedReports 
                  onSelectReport={(reportId) => {
                    // Handle report selection - could load the report and switch to performance view
                    console.log('Selected report:', reportId);
                  }}
                  onCompareReports={(reportIds) => {
                    // Handle report comparison - could switch to comparison view
                    console.log('Compare reports:', reportIds);
                  }}
                />
              </div>
            </Suspense>
          </ProtectedRoute>
        );

      case 'advanced-ai-dashboard':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Advanced AI Dashboard" />}>
              {(() => {
                const analysisData = jmeterAnalysis || getDemoDataWithHistory().current;
                const historicalData = jmeterAnalysis ? comparisonTests.map(test => test.analysis) : getDemoDataWithHistory().historical;
                
                return (
                  <div>
                    {!jmeterAnalysis && (
                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-5 h-5 text-blue-600" />
                          <span className="font-medium text-blue-800">Demo Mode</span>
                        </div>
                        <p className="text-blue-700 mt-1">
                          Exploring with sample data. Upload your JMeter results to see real insights!
                        </p>
                      </div>
                    )}
                    <AdvancedAIDashboard 
                      jmeterAnalysis={analysisData}
                      historicalData={historicalData}
                    />
                  </div>
                );
              })()}
            </Suspense>
          </ProtectedRoute>
        );

      case 'enterprise-ai-dashboard':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Enterprise AI Dashboard" />}>
              {(() => {
                const analysisData = jmeterAnalysis || getDemoDataWithHistory().current;
                const historicalData = jmeterAnalysis ? comparisonTests.map(test => test.analysis) : getDemoDataWithHistory().historical;
                
                return (
                  <div>
                    {!jmeterAnalysis && (
                      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-4 mb-6">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-5 h-5 text-indigo-600" />
                          <span className="font-medium text-indigo-800">Enterprise Demo Mode</span>
                        </div>
                        <p className="text-indigo-700 mt-1">
                          Experiencing enterprise-level AI with sample data. Upload your JMeter results for real-time deep learning analysis!
                        </p>
                      </div>
                    )}
                    <EnterpriseAIDashboard 
                      jmeterAnalysis={analysisData}
                      historicalData={historicalData}
                    />
                  </div>
                );
              })()}
            </Suspense>
          </ProtectedRoute>
        );

      case 'realtime-ai-insights':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Real-time AI Insights" />}>
              {(() => {
                const analysisData = jmeterAnalysis || getDemoDataWithHistory().current;
                const historicalData = jmeterAnalysis ? comparisonTests.map(test => test.analysis) : getDemoDataWithHistory().historical;
                
                return (
                  <div>
                    {!jmeterAnalysis && (
                      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4 mb-6">
                        <div className="flex items-center space-x-2">
                          <Activity className="w-5 h-5 text-green-600" />
                          <span className="font-medium text-green-800">Real-time Demo Mode</span>
                        </div>
                        <p className="text-green-700 mt-1">
                          Simulating real-time monitoring with sample data. Upload your JMeter results for live performance tracking!
                        </p>
                      </div>
                    )}
                    <RealTimeAIInsights 
                      jmeterAnalysis={analysisData}
                      historicalData={historicalData}
                      updateInterval={5000}
                    />
                  </div>
                );
              })()}
            </Suspense>
          </ProtectedRoute>
        );

      case 'logs':
        return (
          <ProtectedRoute requiredPermissions={['log-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Log Analysis Dashboard" />}>
              <LogAnalysisDashboard />
            </Suspense>
          </ProtectedRoute>
        );

      case 'ai-log-demo':
        return (
          <ProtectedRoute requiredPermissions={['log-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="AI Log Analysis Demo" />}>
              <AILogAnalysisDemo />
            </Suspense>
          </ProtectedRoute>
        );

      case 'adaptive-learning':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Adaptive Learning Dashboard" />}>
              <AdaptiveLearningDemo />
            </Suspense>
          </ProtectedRoute>
        );

      case 'adaptive-learning-test':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Adaptive Learning Test" />}>
              <AdaptiveLearningTest />
            </Suspense>
          </ProtectedRoute>
        );

      case 'ai-error-dashboard':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="AI Error Analysis Dashboard" />}>
              {(() => {
                const analysisData = jmeterAnalysis || getDemoDataWithHistory().current;
                return (
                  <div>
                    {!jmeterAnalysis && (
                      <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-4 mb-6">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-5 h-5 text-red-600" />
                          <span className="font-medium text-red-800">Demo Mode</span>
                        </div>
                        <p className="text-red-700 mt-1">
                          Exploring with sample data. Upload your JMeter results to see real error analysis and remediation!
                        </p>
                      </div>
                    )}
                    <AIErrorDashboard jmeterAnalysis={analysisData} />
                  </div>
                );
              })()}
            </Suspense>
          </ProtectedRoute>
        );

      case 'log-analysis-demo':
        return (
          <ProtectedRoute requiredPermissions={['logs-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Log Analysis Demo" />}>
              <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
                <div className="max-w-6xl mx-auto">
                  <LogAnalysisDemo />
                </div>
              </div>
            </Suspense>
          </ProtectedRoute>
        );

      case 'appdynamics-demo':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="AppDynamics Integration" />}>
              <AppDynamicsDemo />
            </Suspense>
          </ProtectedRoute>
        );

      case 'ai-realtime-dashboard':
        return (
          <ProtectedRoute requiredPermissions={['log-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="AI Real-time Dashboard" />}>
              <AIRealtimeDashboard />
            </Suspense>
          </ProtectedRoute>
        );
      
      case 'users':
        return (
          <ProtectedRoute adminOnly>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="User Management" />}>
              <UserManagement />
            </Suspense>
          </ProtectedRoute>
        );
      
      case 'admin':
        return (
          <ProtectedRoute adminOnly>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Admin Panel" />}>
              <AdminPanel />
            </Suspense>
          </ProtectedRoute>
        );
      
      // case 'capacity-planning':
      //   return (
      //     <ProtectedRoute requiredPermissions={['perf-view']}>
      //       <Suspense fallback={<ModuleLoadingSpinner moduleName="Capacity Planning Dashboard" />}>
      //         {(() => {
      //           const analysisData = jmeterAnalysis || getDemoDataWithHistory().current;
      //           return (
      //             <div>
      //               {!jmeterAnalysis && (
      //                 <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4 mb-6">
      //                   <div className="flex items-center space-x-2">
      //                     <Sparkles className="w-5 h-5 text-blue-600" />
      //                     <span className="font-medium text-blue-800">Demo Mode</span>
      //                   </div>
      //                   <p className="text-blue-700 mt-1">
      //                     Exploring with sample data. Upload your JMeter results to see real capacity planning insights!
      //                   </p>
      //                 </div>
      //               )}
      //               <CapacityPlanningDashboard jmeterAnalysis={analysisData} />
      //             </div>
      //           );
      //         })()}
      //       </Suspense>
      //     </ProtectedRoute>
      //   );

      case 'ai-insights-dashboard':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Modern AI Insights Dashboard" />}>
              {(() => {
                const analysisData = jmeterAnalysis || getDemoDataWithHistory().current;
                return (
                  <div>
                    {!jmeterAnalysis && (
                      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4 mb-6">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-purple-600" />
                          <span className="font-medium text-purple-800">Demo Mode - Modern AI Analysis</span>
                        </div>
                        <p className="text-purple-700 mt-1">
                          Upload your JMeter results to experience real AI-powered insights with latest ML algorithms!
                        </p>
                      </div>
                    )}
                    <ModernAIInsightsDashboard data={analysisData} />
                  </div>
                );
              })()}
            </Suspense>
          </ProtectedRoute>
        );

      case 'ai-visualization':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="AI Visualization Dashboard" />}>
              <AIVisualizationDashboard jmeterAnalysis={jmeterAnalysis || getDemoDataWithHistory().current} />
            </Suspense>
          </ProtectedRoute>
        );

      case 'enterprise-upgrade':
        return (
          <ProtectedRoute requiredPermissions={['admin']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Enterprise Upgrade" />}>
              <div className="p-8 text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Enterprise Upgrade</h2>
                <p className="text-gray-600">This feature is coming soon!</p>
              </div>
            </Suspense>
          </ProtectedRoute>
        );

      case 'error-analysis':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Error Analysis Dashboard" />}>
              <ErrorAnalysisDashboard analysis={jmeterAnalysis || getDemoDataWithHistory().current} />
            </Suspense>
          </ProtectedRoute>
        );

      case 'mobile-dashboard':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Mobile Optimized Dashboard" />}>
              <div className="p-8 text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Mobile Optimized Dashboard</h2>
                <p className="text-gray-600">This feature is coming soon!</p>
              </div>
            </Suspense>
          </ProtectedRoute>
        );

      // case 'performance-dashboard':
      //   return (
      //     <ProtectedRoute requiredPermissions={['perf-view']}>
      //       <Suspense fallback={<ModuleLoadingSpinner moduleName="Performance Dashboard" />}>
      //         <div className="p-8 text-center">
      //           <h2 className="text-2xl font-bold text-gray-900 mb-4">Performance Dashboard</h2>
      //           <p className="text-gray-600">This feature is coming soon!</p>
      //         </div>
      //       </Suspense>
      //     </ProtectedRoute>
      //   );

      // case 'predictive-analytics':
      //   return (
      //     <ProtectedRoute requiredPermissions={['perf-view']}>
      //       <Suspense fallback={<ModuleLoadingSpinner moduleName="AI-Powered Predictive Analytics" />}>
      //         {(() => {
      //           const analysisData = jmeterAnalysis || getDemoDataWithHistory().current;
      //           return (
      //           <div>
      //             {!jmeterAnalysis && (
      //               <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-4 mb-6">
      //           <div className="flex items-center space-x-2">
      //             <Brain className="w-5 h-5 text-indigo-600" />
      //             <span className="font-medium text-indigo-800">Demo Mode - AI Predictive Analytics</span>
      //           </div>
      //           <p className="text-indigo-700 mt-1">
      //             Upload your JMeter results to see real AI-powered predictions and capacity planning!
      //           </p>
      //         </div>
      //       )}
      //       <PredictiveAnalyticsDashboard analysis={analysisData} />
      //     </div>
      //   );
      // })()}
      // </Suspense>
      // </ProtectedRoute>
      // );

      case 'real-ai-dashboard':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Real AI Dashboard" />}>
              <div className="p-8 text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Real AI Dashboard</h2>
                <p className="text-gray-600">This feature is coming soon!</p>
              </div>
            </Suspense>
          </ProtectedRoute>
        );

      case 'realtime-analytics':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Real-time Analytics Dashboard" />}>
              <div className="p-8 text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Real-time Analytics Dashboard</h2>
                <p className="text-gray-600">This feature is coming soon!</p>
              </div>
            </Suspense>
          </ProtectedRoute>
        );
      case 'csv-diagnostic':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="CSV Diagnostic Tool" />}>
              <CSVDiagnosticTool onAnalysisLoad={handleAnalysisComplete} />
            </Suspense>
          </ProtectedRoute>
        );
      case 'csv-diagnostic-test':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="CSV Diagnostic Test" />}>
              <CSVDiagnosticTest />
            </Suspense>
          </ProtectedRoute>
        );
      case 'csv-parser-test':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="CSV Parser Test" />}>
              <CSVParserTest onAnalysisLoad={handleAnalysisComplete} />
            </Suspense>
          </ProtectedRoute>
        );
      case 'file-upload-test':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="File Upload Test" />}>
              <FileUploadTest />
            </Suspense>
          </ProtectedRoute>
        );
      case 'debug-file-upload':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Debug File Upload" />}>
              <DebugFileUpload />
            </Suspense>
          </ProtectedRoute>
        );
      case 'simple-file-upload-test':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Simple File Upload Test" />}>
              <SimpleFileUploadTest />
            </Suspense>
          </ProtectedRoute>
        );
      case 'file-upload-debug-test':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="File Upload Debug Test" />}>
              <FileUploadDebugTest />
            </Suspense>
          </ProtectedRoute>
        );
      case 'ai-insights-test':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="AI Insights Test" />}>
              <AIInsightsTest jmeterAnalysis={jmeterAnalysis || undefined} />
            </Suspense>
          </ProtectedRoute>
        );
      case 'error-analysis-test':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="Error Analysis Test" />}>
              <ErrorAnalysisTest jmeterAnalysis={jmeterAnalysis || undefined} />
            </Suspense>
          </ProtectedRoute>
        );
      // case 'predictive-analytics-test':
      //   return (
      //     <ProtectedRoute requiredPermissions={['perf-view']}>
      //       <Suspense fallback={<ModuleLoadingSpinner moduleName="Predictive Analytics Test" />}>
      //         <PredictiveAnalyticsTest jmeterAnalysis={jmeterAnalysis || undefined} />
      //       </Suspense>
      //     </ProtectedRoute>
      //   );
      case 'ai-visualization-test':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <Suspense fallback={<ModuleLoadingSpinner moduleName="AI Visualization Test" />}>
              <AIVisualizationTest jmeterAnalysis={jmeterAnalysis || undefined} />
            </Suspense>
          </ProtectedRoute>
        );

      case 'ml-dashboard':
        return (
          <ProtectedRoute requiredPermissions={['ai-view']}>
            <ErrorBoundary
              componentName="MLDashboard"
              onError={(error, errorInfo) => {
                console.error('ML Dashboard Error:', error);
                console.error('Component Stack:', errorInfo.componentStack);
              }}
              fallback={
                <div className="p-6 bg-white rounded-xl shadow-lg">
                  <h2 className="text-xl font-bold text-red-600 mb-4">ML Dashboard Error</h2>
                  <p className="text-gray-700 mb-6">
                    There was an error loading the Machine Learning Dashboard.
                  </p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Refresh Page
                  </button>
                </div>
              }
            >
              <Suspense 
                fallback={
                  <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                  </div>
                }
              >
                <MLDashboard />
              </Suspense>
            </ErrorBoundary>
          </ProtectedRoute>
        );

      case 'historical-data':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <ErrorBoundary
              componentName="HistoricalDataManager"
              onError={(error, errorInfo) => {
                console.error('Historical Data Manager Error:', error);
                console.error('Component Stack:', errorInfo.componentStack);
              }}
              fallback={
                <div className="p-6 bg-white rounded-xl shadow-lg">
                  <h2 className="text-xl font-bold text-red-600 mb-4">Historical Data Error</h2>
                  <p className="text-gray-700 mb-6">There was an error loading the historical data manager.</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              }
            >
              <Suspense fallback={<ModuleLoadingSpinner moduleName="Historical Data Manager" />}>
                <HistoricalDataManager 
                  currentAnalysis={jmeterAnalysis}
                  onCompareTests={(tests) => {
                    setComparisonTests(tests);
                    setActiveModule('enhanced-comparison');
                  }}
                  onLoadAnalysis={(analysis) => {
                    setJMeterAnalysis(analysis);
                    setActiveModule('performance');
                  }}
                />
              </Suspense>
            </ErrorBoundary>
          </ProtectedRoute>
        );

      case 'enhanced-comparison':
        return (
          <ProtectedRoute requiredPermissions={['perf-view']}>
            <ErrorBoundary
              componentName="EnhancedTestComparison"
              onError={(error, errorInfo) => {
                console.error('Enhanced Test Comparison Error:', error);
                console.error('Component Stack:', errorInfo.componentStack);
              }}
              fallback={
                <div className="p-6 bg-white rounded-xl shadow-lg">
                  <h2 className="text-xl font-bold text-red-600 mb-4">Enhanced Comparison Error</h2>
                  <p className="text-gray-700 mb-6">There was an error loading the enhanced comparison tool.</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              }
            >
              <Suspense fallback={<ModuleLoadingSpinner moduleName="Enhanced Test Comparison" />}>
                <EnhancedTestComparison 
                  tests={comparisonTests}
                  onRemoveTest={(index) => {
                    const newTests = [...comparisonTests];
                    newTests.splice(index, 1);
                    setComparisonTests(newTests);
                  }}
                />
              </Suspense>
            </ErrorBoundary>
          </ProtectedRoute>
        );

      case 'self-training-ai':
        return (
          <ProtectedRoute requiredPermissions={['ai-view']}>
            <ErrorBoundary
              componentName="SelfTrainingAIDashboard"
              onError={(error, errorInfo) => {
                console.error('Self-Training AI Dashboard Error:', error);
                console.error('Component Stack:', errorInfo.componentStack);
              }}
              fallback={
                <div className="p-6 bg-white rounded-xl shadow-lg">
                  <h2 className="text-xl font-bold text-red-600 mb-4">Self-Training AI Error</h2>
                  <p className="text-gray-700 mb-6">There was an error loading the self-training AI dashboard.</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              }
            >
              <Suspense fallback={<ModuleLoadingSpinner moduleName="Self-Training AI Dashboard" />}>
                <SelfTrainingAIDashboard currentAnalysis={jmeterAnalysis} />
              </Suspense>
            </ErrorBoundary>
          </ProtectedRoute>
        );

      default:
        return (
          <div className="p-6">
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Module Not Found</h2>
              <p className="text-gray-600">The requested module could not be found.</p>
            </div>
          </div>
        );
    }
  };

  if (!isAuthenticated) {
    return null; // This will be handled by the main App component
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navbar 
        activeModule={activeModule} 
        onModuleChange={setActiveModule} 
        onOpenNavigationMenu={() => setIsNavigationMenuOpen(true)}
      />
      <div className="flex">
        <Sidebar activeModule={activeModule} onModuleChange={setActiveModule} />
        <div className="flex-1 overflow-auto">
          <Breadcrumb activeModule={activeModule} onModuleChange={setActiveModule} />
          {renderModuleContent()}
        </div>
      </div>
      
      {/* Navigation Menu */}
      <NavigationMenu 
        activeModule={activeModule}
        onModuleChange={setActiveModule}
        isOpen={isNavigationMenuOpen}
        onClose={() => setIsNavigationMenuOpen(false)}
      />
    </div>
  );
};

const App: React.FC = () => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <ReportProvider>
            <AuthWrapper authMode={authMode} setAuthMode={setAuthMode} />
          </ReportProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
};

const AuthWrapper: React.FC<{
  authMode: 'login' | 'register';
  setAuthMode: (mode: 'login' | 'register') => void;
}> = ({ authMode, setAuthMode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return authMode === 'login' ? (
      <LoginForm onSwitchToRegister={() => setAuthMode('register')} />
    ) : (
      <RegisterForm onSwitchToLogin={() => setAuthMode('login')} />
    );
  }

  return (
    <ErrorBoundary
      componentName="AuthenticatedApp"
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-8">
          <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h2>
            <p className="text-gray-700 mb-6">The application encountered an error. Please try refreshing the page or contact support if the issue persists.</p>
            <div className="flex space-x-4">
              <button 
                onClick={() => window.location.reload()} 
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Refresh Page
              </button>
              <button 
                onClick={() => window.location.href = '/'} 
                className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Go to Home
              </button>
            </div>
          </div>
        </div>
      }
      onError={(error, errorInfo) => {
        console.error('AuthenticatedApp Error:', error);
        console.error('Component Stack:', errorInfo.componentStack);
      }}
    >
      <AuthenticatedApp />
    </ErrorBoundary>
  );
};

export default App;