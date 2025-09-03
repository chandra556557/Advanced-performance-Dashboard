import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, AlertTriangle, BarChart3, Cpu, Database, 
  HardDrive, Memory, Monitor, RefreshCw, Settings, 
  TrendingUp, Users, Zap, Clock, CheckCircle, XCircle,
  Info, ChevronDown, ChevronRight, ExternalLink
} from 'lucide-react';
import AppDynamicsService, { 
  AppDynamicsConfig, AppDApplication, AppDTier, AppDNode, 
  AppDHealthRule, AppDEvent, AppDMetric 
} from '../services/appDynamicsService';

interface AppDynamicsDashboardProps {
  config?: AppDynamicsConfig;
}

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  icon: React.ReactNode;
  color: string;
  isLoading?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  title, value, unit, trend, trendValue, icon, color, isLoading 
}) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <div className="flex items-baseline mt-2">
          {isLoading ? (
            <div className="animate-pulse bg-gray-200 h-8 w-20 rounded"></div>
          ) : (
            <>
              <p className="text-2xl font-bold text-gray-900">
                {typeof value === 'number' ? value.toLocaleString() : value}
              </p>
              {unit && <p className="ml-1 text-sm text-gray-500">{unit}</p>}
            </>
          )}
        </div>
        {trend && trendValue && (
          <div className={`flex items-center mt-2 text-sm ${
            trend === 'up' ? 'text-green-600' : 
            trend === 'down' ? 'text-red-600' : 'text-gray-500'
          }`}>
            {trend === 'up' ? <TrendingUp className="w-4 h-4 mr-1" /> :
             trend === 'down' ? <TrendingUp className="w-4 h-4 mr-1 rotate-180" /> :
             <Activity className="w-4 h-4 mr-1" />}
            {trendValue}
          </div>
        )}
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        {icon}
      </div>
    </div>
  </div>
);

const getSeverityColor = (severity: string) => {
  switch (severity.toUpperCase()) {
    case 'CRITICAL': return 'text-red-600 bg-red-50 border-red-200';
    case 'WARN': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case 'INFO': return 'text-blue-600 bg-blue-50 border-blue-200';
    default: return 'text-gray-600 bg-gray-50 border-gray-200';
  }
};

const getSeverityIcon = (severity: string) => {
  switch (severity.toUpperCase()) {
    case 'CRITICAL': return <XCircle className="w-4 h-4" />;
    case 'WARN': return <AlertTriangle className="w-4 h-4" />;
    case 'INFO': return <Info className="w-4 h-4" />;
    default: return <Info className="w-4 h-4" />;
  }
};

export const AppDynamicsDashboard: React.FC<AppDynamicsDashboardProps> = ({ config }) => {
  const [appDService, setAppDService] = useState<AppDynamicsService | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Data states
  const [application, setApplication] = useState<AppDApplication | null>(null);
  const [tiers, setTiers] = useState<AppDTier[]>([]);
  const [nodes, setNodes] = useState<AppDNode[]>([]);
  const [healthRules, setHealthRules] = useState<AppDHealthRule[]>([]);
  const [events, setEvents] = useState<AppDEvent[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  
  // UI states
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Initialize AppDynamics service
  useEffect(() => {
    if (config) {
      const service = new AppDynamicsService(config);
      setAppDService(service);
    }
  }, [config]);

  // Test connection
  const testConnection = useCallback(async () => {
    if (!appDService) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      // Test by getting application info
      const appInfo = await appDService.getApplication();
      setApplication(appInfo);
      setIsConnected(true);
      
      // Load initial data
      await loadDashboardData();
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to AppDynamics');
      setIsConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, [appDService]);

  // Load dashboard data
  const loadDashboardData = useCallback(async () => {
    if (!appDService) return;
    
    try {
      const [
        tiersData,
        nodesData,
        healthRulesData,
        eventsData,
        dashboardMetrics
      ] = await Promise.all([
        appDService.getTiers(),
        appDService.getNodes(),
        appDService.getHealthRules(),
        appDService.getEvents('BEFORE_NOW', 60),
        appDService.getDashboardData(60)
      ]);
      
      setTiers(tiersData);
      setNodes(nodesData);
      setHealthRules(healthRulesData);
      setEvents(eventsData);
      setDashboardData(dashboardMetrics);
      
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    }
  }, [appDService]);

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh || !isConnected) return;
    
    const interval = setInterval(() => {
      loadDashboardData();
    }, refreshInterval);
    
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, isConnected, loadDashboardData]);

  // Initial connection test
  useEffect(() => {
    if (appDService) {
      testConnection();
    }
  }, [appDService, testConnection]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getLatestMetricValue = (metrics: AppDMetric[]) => {
    if (!metrics || metrics.length === 0) return 0;
    const latestMetric = metrics[0];
    if (!latestMetric.metricValues || latestMetric.metricValues.length === 0) return 0;
    return latestMetric.metricValues[0].value;
  };

  if (!config) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 max-w-md w-full">
          <div className="text-center">
            <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              AppDynamics Configuration Required
            </h2>
            <p className="text-gray-600 mb-4">
              Please provide AppDynamics configuration to connect to your Controller.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
              <h3 className="font-medium text-blue-900 mb-2">Required Configuration:</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Controller URL</li>
                <li>• OAuth Client ID</li>
                <li>• OAuth Client Secret</li>
                <li>• Application ID</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Connecting to AppDynamics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 max-w-md w-full">
          <div className="text-center">
            <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Connection Failed
            </h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={testConnection}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Monitor className="w-8 h-8 text-blue-500" />
                <h1 className="text-2xl font-bold text-gray-900">
                  AppDynamics Dashboard
                </h1>
              </div>
              {application && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span>•</span>
                  <span className="font-medium">{application.name}</span>
                  <span>•</span>
                  <span>{application.tiers} tiers</span>
                  <span>•</span>
                  <span>{application.nodes} nodes</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              
              <button
                onClick={loadDashboardData}
                className="flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', name: 'Overview', icon: BarChart3 },
              { id: 'performance', name: 'Performance', icon: Activity },
              { id: 'infrastructure', name: 'Infrastructure', icon: Cpu },
              { id: 'events', name: 'Events', icon: AlertTriangle },
              { id: 'health', name: 'Health Rules', icon: CheckCircle },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Response Time"
                value={dashboardData?.responseTimes ? getLatestMetricValue(dashboardData.responseTimes) : 0}
                unit="ms"
                icon={<Activity className="w-6 h-6 text-blue-500" />}
                color="bg-blue-50"
                isLoading={!dashboardData}
              />
              <MetricCard
                title="Throughput"
                value={dashboardData?.throughput ? getLatestMetricValue(dashboardData.throughput) : 0}
                unit="calls/min"
                icon={<TrendingUp className="w-6 h-6 text-green-500" />}
                color="bg-green-50"
                isLoading={!dashboardData}
              />
              <MetricCard
                title="Error Rate"
                value={dashboardData?.errorRates ? getLatestMetricValue(dashboardData.errorRates) : 0}
                unit="errors/min"
                icon={<AlertTriangle className="w-6 h-6 text-red-500" />}
                color="bg-red-50"
                isLoading={!dashboardData}
              />
              <MetricCard
                title="CPU Usage"
                value={dashboardData?.cpuUsage ? getLatestMetricValue(dashboardData.cpuUsage) : 0}
                unit="%"
                icon={<Cpu className="w-6 h-6 text-purple-500" />}
                color="bg-purple-50"
                isLoading={!dashboardData}
              />
            </div>

            {/* Recent Events */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Recent Events</h2>
              </div>
              <div className="p-6">
                {events.length > 0 ? (
                  <div className="space-y-4">
                    {events.slice(0, 5).map((event) => (
                      <div key={event.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className={`p-2 rounded-full ${getSeverityColor(event.severity)}`}>
                            {getSeverityIcon(event.severity)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{event.summary}</p>
                            <p className="text-sm text-gray-600">{event.affectedEntity}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">{formatTimestamp(event.timestamp)}</p>
                          <a
                            href={event.deepLinkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:text-blue-600 text-sm flex items-center"
                          >
                            View <ExternalLink className="w-3 h-3 ml-1" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No recent events</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'performance' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h2>
              <p className="text-gray-600">Performance metrics visualization will be implemented here.</p>
            </div>
          </div>
        )}

        {activeTab === 'infrastructure' && (
          <div className="space-y-6">
            {/* Tiers */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Application Tiers</h2>
              </div>
              <div className="p-6">
                {tiers.length > 0 ? (
                  <div className="space-y-4">
                    {tiers.map((tier) => (
                      <div key={tier.id} className="border border-gray-200 rounded-lg">
                        <button
                          onClick={() => toggleSection(`tier-${tier.id}`)}
                          className="w-full flex items-center justify-between p-4 hover:bg-gray-50"
                        >
                          <div className="flex items-center space-x-4">
                            <Database className="w-5 h-5 text-blue-500" />
                            <div>
                              <p className="font-medium text-gray-900">{tier.name}</p>
                              <p className="text-sm text-gray-600">{tier.type}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-600">{tier.numberOfNodes} nodes</span>
                            {expandedSections.includes(`tier-${tier.id}`) ? (
                              <ChevronDown className="w-4 h-4 text-gray-500" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-gray-500" />
                            )}
                          </div>
                        </button>
                        
                        {expandedSections.includes(`tier-${tier.id}`) && (
                          <div className="px-4 pb-4">
                            <div className="border-t border-gray-200 pt-4">
                              <h4 className="font-medium text-gray-900 mb-2">Nodes</h4>
                              <div className="space-y-2">
                                {nodes
                                  .filter(node => node.tierId === tier.id)
                                  .map((node) => (
                                    <div key={node.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                      <div className="flex items-center space-x-3">
                                        <HardDrive className="w-4 h-4 text-gray-500" />
                                        <span className="font-medium text-gray-900">{node.name}</span>
                                      </div>
                                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                                        <span>{node.agentType}</span>
                                        <div className="flex items-center space-x-2">
                                          <div className={`w-2 h-2 rounded-full ${node.machineAgentPresent ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                          <span>Machine Agent</span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                          <div className={`w-2 h-2 rounded-full ${node.appAgentPresent ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                          <span>App Agent</span>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No tiers found</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">All Events</h2>
              </div>
              <div className="p-6">
                {events.length > 0 ? (
                  <div className="space-y-4">
                    {events.map((event) => (
                      <div key={event.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className={`p-2 rounded-full ${getSeverityColor(event.severity)}`}>
                            {getSeverityIcon(event.severity)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{event.summary}</p>
                            <p className="text-sm text-gray-600">{event.affectedEntity}</p>
                            <p className="text-xs text-gray-500">{event.eventType}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">{formatTimestamp(event.timestamp)}</p>
                          <a
                            href={event.deepLinkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:text-blue-600 text-sm flex items-center"
                          >
                            View <ExternalLink className="w-3 h-3 ml-1" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No events found</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'health' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Health Rules</h2>
              </div>
              <div className="p-6">
                {healthRules.length > 0 ? (
                  <div className="space-y-4">
                    {healthRules.map((rule) => (
                      <div key={rule.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className={`p-2 rounded-full ${getSeverityColor(rule.severity)}`}>
                            {getSeverityIcon(rule.severity)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{rule.name}</p>
                            <p className="text-sm text-gray-600">
                              {rule.affectedEntities.length} affected entities
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className={`px-3 py-1 rounded-full text-sm ${
                            rule.enabled 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {rule.enabled ? 'Enabled' : 'Disabled'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No health rules found</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppDynamicsDashboard;
