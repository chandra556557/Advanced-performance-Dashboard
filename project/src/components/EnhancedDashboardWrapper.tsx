import React, { useState, useEffect, useMemo } from 'react';
import { JMeterResult, AggregateStats, LogAnalysis, EnhancedLogAnalysis } from '../types';
import { Dashboard } from './Dashboard';
import { EnhancedLogDashboard } from './EnhancedLogDashboard';
import { LogAnomalyService } from '../utils/logAnomalyService';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { AlertTriangle, BarChart3, Zap, TrendingUp } from 'lucide-react';

interface EnhancedDashboardWrapperProps {
  results: JMeterResult[];
  stats: AggregateStats[];
  logAnalysis: LogAnalysis | null;
  enableEnhancedAnalysis?: boolean;
}

export const EnhancedDashboardWrapper: React.FC<EnhancedDashboardWrapperProps> = ({
  results,
  stats,
  logAnalysis,
  enableEnhancedAnalysis = true
}) => {
  const [enhancedAnalysis, setEnhancedAnalysis] = useState<EnhancedLogAnalysis | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [anomalyService] = useState(() => new LogAnomalyService());
  const [realtimeAlerts, setRealtimeAlerts] = useState<any[]>([]);

  // Process enhanced analysis when log analysis is available
  useEffect(() => {
    if (logAnalysis && enableEnhancedAnalysis && !enhancedAnalysis) {
      processEnhancedAnalysis();
    }
  }, [logAnalysis, enableEnhancedAnalysis]);

  // Subscribe to real-time alerts
  useEffect(() => {
    if (enhancedAnalysis) {
      const unsubscribe = anomalyService.subscribeToAlerts((alert) => {
        setRealtimeAlerts(prev => [alert, ...prev.slice(0, 9)]); // Keep last 10 alerts
        
        // Show browser notification for critical alerts
        if (alert.severity === 'critical' || alert.severity === 'high') {
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`${alert.severity.toUpperCase()}: ${alert.title}`, {
              body: alert.description,
              icon: '/favicon.ico'
            });
          }
        }
      });

      return unsubscribe;
    }
  }, [enhancedAnalysis, anomalyService]);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const processEnhancedAnalysis = async () => {
    if (!logAnalysis) return;

    setIsProcessing(true);
    setError(null);

    try {
      // Convert JMeter results to performance data for correlation
      const performanceData = results.map(result => {
        const responseTime = result.responseTime || result.elapsed;
        return {
          timestamp: result.timeStamp,
          responseTime,
          throughput: 1000 / responseTime, // Simple throughput calculation
          errorRate: result.success ? 0 : 1,
          label: result.label
        };
      });

      // Analyze logs with performance data
      const enhanced = await anomalyService.analyzeLogs(
        logAnalysis.entries,
        performanceData
      );

      setEnhancedAnalysis(enhanced);
      
      // Initialize real-time monitoring
      const alertingSystem = anomalyService.getAlertingSystem();
      alertingSystem.startMonitoring();
    } catch (err) {
      console.error('Enhanced analysis failed:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    if (enhancedAnalysis) {
      const updatedAlerts = enhancedAnalysis.alerts.map(alert =>
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      );
      setEnhancedAnalysis({
        ...enhancedAnalysis,
        alerts: updatedAlerts
      });
    }
  };

  const handleViewAnomalyDetails = (anomaly: any) => {
    // Open modal or detailed view for anomaly
    console.log('Viewing anomaly details:', anomaly);
    // TODO: Implement detailed anomaly view
  };

  const handleViewCorrelationDetails = (correlation: any) => {
    // Open modal or detailed view for correlation
    console.log('Viewing correlation details:', correlation);
    // TODO: Implement detailed correlation view
  };

  const activeAlertsCount = enhancedAnalysis?.alerts.filter(alert => !alert.acknowledged).length || 0;
  const hasEnhancedData = enhancedAnalysis && enableEnhancedAnalysis;

  // If no log analysis, show regular dashboard
  if (!logAnalysis) {
    return <Dashboard results={results} stats={stats} logAnalysis={null} />;
  }

  // If enhanced analysis is disabled, show regular log dashboard
  if (!enableEnhancedAnalysis) {
    return <Dashboard results={results} stats={stats} logAnalysis={logAnalysis} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Processing Indicator */}
      {isProcessing && (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-3"></div>
            <p className="text-blue-700">Processing enhanced log analysis...</p>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
          <div className="flex items-center">
            <AlertTriangle className="w-4 h-4 text-red-600 mr-3" />
            <p className="text-red-700">Enhanced analysis failed: {error}</p>
            <button
              onClick={processEnhancedAnalysis}
              className="ml-4 px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Dashboard Tabs */}
      <Tabs defaultValue={hasEnhancedData ? "enhanced" : "traditional"} className="w-full">
        <div className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <TabsList className="grid w-full grid-cols-2 max-w-md">
              <TabsTrigger value="traditional" className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4" />
                <span>Traditional Analysis</span>
              </TabsTrigger>
              <TabsTrigger value="enhanced" className="flex items-center space-x-2" disabled={!hasEnhancedData}>
                <Zap className="w-4 h-4" />
                <span>Enhanced Analysis</span>
                {activeAlertsCount > 0 && (
                  <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 ml-1">
                    {activeAlertsCount}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        <TabsContent value="traditional" className="mt-0">
          <Dashboard results={results} stats={stats} logAnalysis={logAnalysis} />
        </TabsContent>

        <TabsContent value="enhanced" className="mt-0">
          {hasEnhancedData ? (
            <EnhancedLogDashboard
              analysis={enhancedAnalysis}
              onAcknowledgeAlert={handleAcknowledgeAlert}
              onViewAnomalyDetails={handleViewAnomalyDetails}
              onViewCorrelationDetails={handleViewCorrelationDetails}
            />
          ) : (
            <div className="p-6">
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                <div className="flex items-center">
                  <AlertTriangle className="w-4 h-4 text-yellow-600 mr-3" />
                  <div>
                    <p className="text-yellow-700 font-medium">Enhanced Analysis Not Available</p>
                    <p className="text-yellow-600 text-sm mt-1">
                      Enhanced analysis is still processing or encountered an error. Please check the traditional analysis tab.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Quick Stats Bar */}
      {hasEnhancedData && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-600">Templates: {enhancedAnalysis.templateStats.totalTemplates}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span className="text-gray-600">Anomalies: {enhancedAnalysis.anomalyStats.totalAnomalies}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-gray-600">Correlations: {enhancedAnalysis.correlationStats.totalCorrelations}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span className="text-gray-600">Active Alerts: {activeAlertsCount}</span>
                </div>
              </div>
              <div className="text-gray-500">
                Last Updated: {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};