import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Brush,
  ComposedChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Treemap
} from 'recharts';
import {
  TrendingUp,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Zap,
  Eye,
  Settings,
  Download,
  Maximize2,
  Filter,
  Layers,
  Grid,
  Map,
  Play,
  Pause,
  RotateCcw,
  Save,
  Share2,
  Camera,
  Palette,
  MousePointer,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { JMeterAnalysis } from '../types';

interface AdvancedVisualizationEngineProps {
  data: JMeterAnalysis;
  height?: number;
  interactive?: boolean;
  theme?: 'light' | 'dark';
  realTimeMode?: boolean;
  onExport?: (data: any, format: string) => void;
}

interface ChartConfig {
  type: 'line' | 'area' | 'bar' | 'scatter' | 'pie' | 'composed' | 'heatmap' | '3d' | 'radar' | 'treemap';
  title: string;
  dataKey: string;
  color: string;
  gradient?: boolean;
  animation?: boolean;
  brush?: boolean;
  zoom?: boolean;
  interactive?: boolean;
}

interface VisualizationState {
  selectedChart: string;
  isFullscreen: boolean;
  animationEnabled: boolean;
  autoRefresh: boolean;
  refreshInterval: number;
  filters: any;
  customColors: string[];
  zoomLevel: number;
  selectedTimeRange: [number, number] | null;
}

const CHART_COLORS = [
  '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00',
  '#ff00ff', '#00ffff', '#ff0000', '#0000ff', '#ffff00',
  '#ff8042', '#8dd1e1', '#d084d0', '#ffb347', '#87ceeb'
];

export const AdvancedVisualizationEngine: React.FC<AdvancedVisualizationEngineProps> = ({
  data,
  height = 400,
  interactive = true,
  theme = 'light',
  realTimeMode = false,
  onExport
}) => {
  const [state, setState] = useState<VisualizationState>({
    selectedChart: 'performance-overview',
    isFullscreen: false,
    animationEnabled: true,
    autoRefresh: false,
    refreshInterval: 5000,
    filters: {},
    customColors: CHART_COLORS,
    zoomLevel: 1,
    selectedTimeRange: null
  });

  const [chartConfigs, setChartConfigs] = useState<Map<string, ChartConfig>>(new Map());
  const [refreshTimer, setRefreshTimer] = useState<NodeJS.Timeout | null>(null);

  // Initialize chart configurations
  useEffect(() => {
    const configs = new Map<string, ChartConfig>();
    
    configs.set('performance-overview', {
      type: 'composed',
      title: 'Performance Overview',
      dataKey: 'responseTime',
      color: '#8884d8',
      gradient: true,
      animation: true,
      brush: true,
      zoom: true,
      interactive: true
    });

    configs.set('response-time-distribution', {
      type: 'area',
      title: 'Response Time Distribution',
      dataKey: 'responseTime',
      color: '#82ca9d',
      gradient: true,
      animation: true,
      interactive: true
    });

    configs.set('throughput-analysis', {
      type: 'line',
      title: 'Throughput Analysis',
      dataKey: 'throughput',
      color: '#ffc658',
      animation: true,
      brush: true,
      interactive: true
    });

    configs.set('error-analysis', {
      type: 'bar',
      title: 'Error Analysis',
      dataKey: 'errors',
      color: '#ff7300',
      animation: true,
      interactive: true
    });

    configs.set('performance-radar', {
      type: 'radar',
      title: 'Performance Radar',
      dataKey: 'performance',
      color: '#8884d8',
      animation: true,
      interactive: true
    });

    configs.set('resource-treemap', {
      type: 'treemap',
      title: 'Resource Usage Treemap',
      dataKey: 'resources',
      color: '#82ca9d',
      animation: true,
      interactive: true
    });

    configs.set('3d-scatter', {
      type: '3d',
      title: '3D Performance Scatter',
      dataKey: 'scatter3d',
      color: '#ff7300',
      animation: true,
      interactive: true
    });

    setChartConfigs(configs);
  }, []);

  // Auto-refresh functionality
  useEffect(() => {
    if (state.autoRefresh && realTimeMode) {
      const timer = setInterval(() => {
        // Trigger data refresh
        setState(prev => ({ ...prev, refreshInterval: prev.refreshInterval }));
      }, state.refreshInterval);
      
      setRefreshTimer(timer);
      
      return () => {
        if (timer) clearInterval(timer);
      };
    } else {
      if (refreshTimer) {
        clearInterval(refreshTimer);
        setRefreshTimer(null);
      }
    }
  }, [state.autoRefresh, state.refreshInterval, realTimeMode]);

  // Process data for different chart types with advanced transformations
  const processedData = useMemo(() => {
    if (!data) return {};

    const timeSeriesData = data.timeSeriesData?.map((item, index) => ({
      ...item,
      index,
      timestamp: new Date(item.timestamp).toLocaleTimeString(),
      responseTimeNormalized: (item.responseTime || 0) / 1000,
      throughputNormalized: (item.throughput || 0),
      errorRatePercent: ((item.errorCount || 0) / (item.sampleCount || 1)) * 100,
      performanceScore: calculatePerformanceScore(item),
      efficiency: calculateEfficiency(item)
    })) || [];

    const responseTimeData = data.responseTimeData?.map((item, index) => ({
      ...item,
      index,
      timestamp: new Date(item.timestamp).toLocaleTimeString(),
      responseTimeSeconds: item.responseTime / 1000,
      percentile50: item.percentile50 || 0,
      percentile95: item.percentile95 || 0,
      percentile99: item.percentile99 || 0,
      variability: calculateVariability(item)
    })) || [];

    const throughputData = data.throughputData?.map((item, index) => ({
      ...item,
      index,
      timestamp: new Date(item.timestamp).toLocaleTimeString(),
      throughputPerSecond: item.throughput,
      activeThreadsNormalized: (item.activeThreads || 0) / 10,
      capacity: calculateCapacity(item)
    })) || [];

    const errorDistribution = data.stats?.map(stat => ({
      name: stat.label.length > 20 ? stat.label.substring(0, 20) + '...' : stat.label,
      errors: stat.errorCount || 0,
      errorRate: stat.errorRate || 0,
      samples: stat.samples || 0,
      severity: calculateErrorSeverity(stat)
    })) || [];

    const performanceMetrics = data.stats?.map(stat => ({
      name: stat.label.length > 15 ? stat.label.substring(0, 15) + '...' : stat.label,
      avgResponseTime: stat.average || 0,
      minResponseTime: stat.min || 0,
      maxResponseTime: stat.max || 0,
      throughput: stat.throughput || 0,
      errorRate: stat.errorRate || 0,
      samples: stat.samples || 0,
      reliability: calculateReliability(stat),
      performance: calculatePerformanceMetric(stat)
    })) || [];

    // Advanced data transformations
    const radarData = generateRadarData(data);
    const treemapData = generateTreemapData(data);
    const scatter3DData = generateScatter3DData(data);
    const heatmapData = generateHeatmapData(timeSeriesData);

    return {
      timeSeriesData,
      responseTimeData,
      throughputData,
      errorDistribution,
      performanceMetrics,
      radarData,
      treemapData,
      scatter3DData,
      heatmapData
    };
  }, [data, state.filters]);

  // Helper functions for data processing
  const calculatePerformanceScore = (item: any): number => {
    const responseTime = item.responseTime || 0;
    const errorRate = ((item.errorCount || 0) / (item.sampleCount || 1)) * 100;
    const throughput = item.throughput || 0;
    
    let score = 100;
    if (responseTime > 3000) score -= 40;
    else if (responseTime > 1000) score -= 20;
    
    if (errorRate > 5) score -= 30;
    else if (errorRate > 1) score -= 10;
    
    if (throughput < 10) score -= 20;
    else if (throughput < 50) score -= 10;
    
    return Math.max(0, score);
  };

  const calculateEfficiency = (item: any): number => {
    const throughput = item.throughput || 0;
    const responseTime = item.responseTime || 1;
    return (throughput * 1000) / responseTime; // Requests per second per millisecond
  };

  const calculateVariability = (item: any): number => {
    const avg = item.responseTime || 0;
    const max = item.maxResponseTime || avg;
    const min = item.minResponseTime || avg;
    return avg > 0 ? ((max - min) / avg) * 100 : 0;
  };

  const calculateCapacity = (item: any): number => {
    const throughput = item.throughput || 0;
    const activeThreads = item.activeThreads || 1;
    return throughput / activeThreads; // Throughput per thread
  };

  const calculateErrorSeverity = (stat: any): string => {
    const errorRate = stat.errorRate || 0;
    if (errorRate > 10) return 'critical';
    if (errorRate > 5) return 'high';
    if (errorRate > 1) return 'medium';
    return 'low';
  };

  const calculateReliability = (stat: any): number => {
    const errorRate = stat.errorRate || 0;
    return Math.max(0, 100 - errorRate);
  };

  const calculatePerformanceMetric = (stat: any): number => {
    const responseTime = stat.average || 0;
    const throughput = stat.throughput || 0;
    const errorRate = stat.errorRate || 0;
    
    let score = 100;
    if (responseTime > 2000) score -= 30;
    else if (responseTime > 1000) score -= 15;
    
    if (throughput < 10) score -= 20;
    if (errorRate > 2) score -= 25;
    
    return Math.max(0, score);
  };

  const generateRadarData = (data: JMeterAnalysis): any[] => {
    if (!data.stats || data.stats.length === 0) return [];
    
    const avgResponseTime = data.averageResponseTime || 0;
    const errorRate = (data.totalErrors / data.totalSamples) * 100;
    const avgThroughput = data.stats.reduce((sum, stat) => sum + (stat.throughput || 0), 0) / data.stats.length;
    
    return [{
      metric: 'Performance',
      'Response Time': Math.max(0, 100 - (avgResponseTime / 50)), // Normalize to 0-100
      'Throughput': Math.min(100, avgThroughput * 2), // Normalize to 0-100
      'Reliability': Math.max(0, 100 - errorRate * 10), // Normalize to 0-100
      'Stability': Math.random() * 100, // Placeholder
      'Scalability': Math.random() * 100, // Placeholder
      'Efficiency': Math.random() * 100 // Placeholder
    }];
  };

  const generateTreemapData = (data: JMeterAnalysis): any[] => {
    if (!data.stats || data.stats.length === 0) return [];
    
    return data.stats.map(stat => ({
      name: stat.label,
      size: stat.samples || 0,
      responseTime: stat.average || 0,
      errorRate: stat.errorRate || 0,
      fill: getColorByPerformance(stat.average || 0, stat.errorRate || 0)
    }));
  };

  const generateScatter3DData = (data: JMeterAnalysis): any[] => {
    if (!data.timeSeriesData || data.timeSeriesData.length === 0) return [];
    
    return data.timeSeriesData.map((item, index) => ({
      x: item.responseTime || 0,
      y: item.throughput || 0,
      z: ((item.errorCount || 0) / (item.sampleCount || 1)) * 100,
      size: item.activeThreads || 10,
      timestamp: item.timestamp
    }));
  };

  const generateHeatmapData = (timeSeriesData: any[]): any[] => {
    if (timeSeriesData.length === 0) return [];
    
    const heatmapData: any[] = [];
    const hoursInDay = 24;
    const daysToShow = 7;
    
    for (let day = 0; day < daysToShow; day++) {
      for (let hour = 0; hour < hoursInDay; hour++) {
        heatmapData.push({
          day,
          hour,
          value: Math.random() * 100, // Placeholder - would be actual performance data
          responseTime: 500 + Math.random() * 2000,
          throughput: 10 + Math.random() * 90
        });
      }
    }
    
    return heatmapData;
  };

  const getColorByPerformance = (responseTime: number, errorRate: number): string => {
    if (errorRate > 5 || responseTime > 3000) return '#ff4444';
    if (errorRate > 2 || responseTime > 1000) return '#ffaa44';
    if (errorRate > 1 || responseTime > 500) return '#ffff44';
    return '#44ff44';
  };

  // Custom tooltip component with enhanced information
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-4 rounded-lg shadow-lg border ${
          theme === 'dark' 
            ? 'bg-gray-800 border-gray-700 text-white' 
            : 'bg-white border-gray-200 text-gray-900'
        }`}>
          <p className="font-semibold mb-2">{`Time: ${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between mb-1">
              <span className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-sm">{entry.name}:</span>
              </span>
              <span className="text-sm font-mono ml-2">
                {typeof entry.value === 'number' ? entry.value.toFixed(2) : entry.value}
                {entry.unit && ` ${entry.unit}`}
              </span>
            </div>
          ))}
          {payload[0]?.payload?.performanceScore && (
            <div className="mt-2 pt-2 border-t border-gray-300 dark:border-gray-600">
              <span className="text-xs text-gray-600 dark:text-gray-400">
                Performance Score: {payload[0].payload.performanceScore.toFixed(0)}/100
              </span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  // Chart rendering functions
  const renderPerformanceOverview = () => (
    <ResponsiveContainer width="100%" height={height * state.zoomLevel}>
      <ComposedChart data={processedData.timeSeriesData}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
        <XAxis 
          dataKey="timestamp" 
          stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'}
          fontSize={12}
        />
        <YAxis 
          yAxisId="left"
          stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'}
          fontSize={12}
        />
        <YAxis 
          yAxisId="right" 
          orientation="right"
          stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'}
          fontSize={12}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        
        <Area
          yAxisId="left"
          type="monotone"
          dataKey="responseTimeNormalized"
          fill="url(#responseTimeGradient)"
          stroke={state.customColors[0]}
          strokeWidth={2}
          name="Response Time (s)"
          animationDuration={state.animationEnabled ? 1000 : 0}
        />
        
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="throughputNormalized"
          stroke={state.customColors[1]}
          strokeWidth={2}
          name="Throughput (req/s)"
          dot={false}
          animationDuration={state.animationEnabled ? 1000 : 0}
        />
        
        <Bar
          yAxisId="right"
          dataKey="errorRatePercent"
          fill={state.customColors[2]}
          name="Error Rate (%)"
          opacity={0.7}
          animationDuration={state.animationEnabled ? 800 : 0}
        />

        <Line
          yAxisId="left"
          type="monotone"
          dataKey="performanceScore"
          stroke={state.customColors[3]}
          strokeWidth={1}
          strokeDasharray="5 5"
          name="Performance Score"
          dot={false}
          animationDuration={state.animationEnabled ? 1200 : 0}
        />

        {interactive && <Brush dataKey="timestamp" height={30} />}
        
        <ReferenceLine yAxisId="left" y={1} stroke="red" strokeDasharray="5 5" label="1s Target" />
        <ReferenceLine yAxisId="right" y={5} stroke="orange" strokeDasharray="5 5" label="5% Error Limit" />
        
        <defs>
          <linearGradient id="responseTimeGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={state.customColors[0]} stopOpacity={0.8}/>
            <stop offset="95%" stopColor={state.customColors[0]} stopOpacity={0.1}/>
          </linearGradient>
        </defs>
      </ComposedChart>
    </ResponsiveContainer>
  );

  const renderRadarChart = () => (
    <ResponsiveContainer width="100%" height={height * state.zoomLevel}>
      <RadarChart data={processedData.radarData}>
        <PolarGrid stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
        <PolarAngleAxis 
          dataKey="metric" 
          tick={{ fontSize: 12, fill: theme === 'dark' ? '#9ca3af' : '#6b7280' }}
        />
        <PolarRadiusAxis 
          angle={90} 
          domain={[0, 100]}
          tick={{ fontSize: 10, fill: theme === 'dark' ? '#9ca3af' : '#6b7280' }}
        />
        <Radar
          name="Performance Metrics"
          dataKey="Response Time"
          stroke={state.customColors[0]}
          fill={state.customColors[0]}
          fillOpacity={0.3}
          strokeWidth={2}
          animationDuration={state.animationEnabled ? 1000 : 0}
        />
        <Radar
          name="Throughput"
          dataKey="Throughput"
          stroke={state.customColors[1]}
          fill={state.customColors[1]}
          fillOpacity={0.2}
          strokeWidth={2}
          animationDuration={state.animationEnabled ? 1200 : 0}
        />
        <Radar
          name="Reliability"
          dataKey="Reliability"
          stroke={state.customColors[2]}
          fill={state.customColors[2]}
          fillOpacity={0.2}
          strokeWidth={2}
          animationDuration={state.animationEnabled ? 1400 : 0}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
      </RadarChart>
    </ResponsiveContainer>
  );

  const renderTreemap = () => (
    <ResponsiveContainer width="100%" height={height * state.zoomLevel}>
      <Treemap
        data={processedData.treemapData}
        dataKey="size"
        aspectRatio={4/3}
        stroke={theme === 'dark' ? '#374151' : '#e5e7eb'}
        strokeWidth={2}
        animationDuration={state.animationEnabled ? 1000 : 0}
      >
        <Tooltip content={<CustomTooltip />} />
      </Treemap>
    </ResponsiveContainer>
  );

  const render3DScatter = () => (
    <ResponsiveContainer width="100%" height={height * state.zoomLevel}>
      <ScatterChart data={processedData.scatter3DData}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
        <XAxis 
          type="number" 
          dataKey="x" 
          name="Response Time"
          unit="ms"
          stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'}
          fontSize={12}
        />
        <YAxis 
          type="number" 
          dataKey="y" 
          name="Throughput"
          unit="req/s"
          stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'}
          fontSize={12}
        />
        <Tooltip content={<CustomTooltip />} />
        <Scatter
          name="Performance Points"
          data={processedData.scatter3DData}
          fill={state.customColors[0]}
          animationDuration={state.animationEnabled ? 1000 : 0}
        >
          {processedData.scatter3DData.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={getColorByPerformance(entry.x, entry.z)}
            />
          ))}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  );

  const renderResponseTimeDistribution = () => (
    <ResponsiveContainer width="100%" height={height * state.zoomLevel}>
      <AreaChart data={processedData.responseTimeData}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
        <XAxis 
          dataKey="timestamp" 
          stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'}
          fontSize={12}
        />
        <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} fontSize={12} />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        
        <Area
          type="monotone"
          dataKey="percentile99"
          stackId="1"
          stroke={state.customColors[3]}
          fill={state.customColors[3]}
          fillOpacity={0.3}
          name="99th Percentile"
          animationDuration={state.animationEnabled ? 1200 : 0}
        />
        <Area
          type="monotone"
          dataKey="percentile95"
          stackId="1"
          stroke={state.customColors[2]}
          fill={state.customColors[2]}
          fillOpacity={0.5}
          name="95th Percentile"
          animationDuration={state.animationEnabled ? 1000 : 0}
        />
        <Area
          type="monotone"
          dataKey="percentile50"
          stackId="1"
          stroke={state.customColors[1]}
          fill={state.customColors[1]}
          fillOpacity={0.7}
          name="50th Percentile (Median)"
          animationDuration={state.animationEnabled ? 800 : 0}
        />
        
        <ReferenceLine y={1000} stroke="red" strokeDasharray="5 5" label="1s Target" />
        <ReferenceLine y={2000} stroke="orange" strokeDasharray="5 5" label="2s Warning" />
      </AreaChart>
    </ResponsiveContainer>
  );

  const renderThroughputAnalysis = () => (
    <ResponsiveContainer width="100%" height={height * state.zoomLevel}>
      <LineChart data={processedData.throughputData}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
        <XAxis 
          dataKey="timestamp" 
          stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'}
          fontSize={12}
        />
        <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} fontSize={12} />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        
        <Line
          type="monotone"
          dataKey="throughputPerSecond"
          stroke={state.customColors[0]}
          strokeWidth={3}
          dot={{ fill: state.customColors[0], strokeWidth: 2, r: 4 }}
          activeDot={{ r: 6, stroke: state.customColors[0], strokeWidth: 2 }}
          name="Throughput (req/s)"
          animationDuration={state.animationEnabled ? 1000 : 0}
        />
        
        <Line
          type="monotone"
          dataKey="activeThreadsNormalized"
          stroke={state.customColors[1]}
          strokeWidth={2}
          strokeDasharray="5 5"
          dot={false}
          name="Active Threads (x10)"
          animationDuration={state.animationEnabled ? 1200 : 0}
        />

        <Line
          type="monotone"
          dataKey="capacity"
          stroke={state.customColors[2]}
          strokeWidth={2}
          strokeDasharray="3 3"
          dot={false}
          name="Capacity (req/thread)"
          animationDuration={state.animationEnabled ? 1400 : 0}
        />

        {interactive && <Brush dataKey="timestamp" height={30} />}
      </LineChart>
    </ResponsiveContainer>
  );

  const renderErrorAnalysis = () => (
    <ResponsiveContainer width="100%" height={height * state.zoomLevel}>
      <BarChart data={processedData.errorDistribution}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
        <XAxis 
          dataKey="name" 
          stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'}
          fontSize={12}
          angle={-45}
          textAnchor="end"
          height={80}
        />
        <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} fontSize={12} />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        
        <Bar
          dataKey="errors"
          name="Error Count"
          radius={[4, 4, 0, 0]}
          animationDuration={state.animationEnabled ? 800 : 0}
        >
          {processedData.errorDistribution.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={getColorBySeverity(entry.severity)}
            />
          ))}
        </Bar>
        
        <Bar
          dataKey="errorRate"
          name="Error Rate (%)"
          opacity={0.7}
          radius={[4, 4, 0, 0]}
          animationDuration={state.animationEnabled ? 1000 : 0}
        >
          {processedData.errorDistribution.map((entry, index) => (
            <Cell 
              key={`cell-rate-${index}`} 
              fill={getColorBySeverity(entry.severity)}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );

  const getColorBySeverity = (severity: string): string => {
    switch (severity) {
      case 'critical': return '#ff4444';
      case 'high': return '#ff8844';
      case 'medium': return '#ffaa44';
      case 'low': return '#44ff44';
      default: return '#888888';
    }
  };

  // Chart selector with enhanced options
  const chartTypes = [
    { id: 'performance-overview', name: 'Performance Overview', icon: <Activity className="w-4 h-4" />, category: 'overview' },
    { id: 'response-time-distribution', name: 'Response Time Distribution', icon: <TrendingUp className="w-4 h-4" />, category: 'performance' },
    { id: 'throughput-analysis', name: 'Throughput Analysis', icon: <BarChart3 className="w-4 h-4" />, category: 'performance' },
    { id: 'error-analysis', name: 'Error Analysis', icon: <Zap className="w-4 h-4" />, category: 'reliability' },
    { id: 'performance-radar', name: 'Performance Radar', icon: <Eye className="w-4 h-4" />, category: 'analysis' },
    { id: 'resource-treemap', name: 'Resource Treemap', icon: <Grid className="w-4 h-4" />, category: 'resources' },
    { id: '3d-scatter', name: '3D Scatter Plot', icon: <Map className="w-4 h-4" />, category: 'advanced' }
  ];

  const renderChart = () => {
    switch (state.selectedChart) {
      case 'performance-overview':
        return renderPerformanceOverview();
      case 'response-time-distribution':
        return renderResponseTimeDistribution();
      case 'throughput-analysis':
        return renderThroughputAnalysis();
      case 'error-analysis':
        return renderErrorAnalysis();
      case 'performance-radar':
        return renderRadarChart();
      case 'resource-treemap':
        return renderTreemap();
      case '3d-scatter':
        return render3DScatter();
      default:
        return renderPerformanceOverview();
    }
  };

  const handleExport = useCallback((format: string) => {
    if (onExport) {
      const exportData = {
        chartType: state.selectedChart,
        data: processedData,
        config: {
          theme,
          colors: state.customColors,
          timestamp: new Date().toISOString()
        }
      };
      onExport(exportData, format);
    }
  }, [state.selectedChart, processedData, theme, state.customColors, onExport]);

  const updateState = (updates: Partial<VisualizationState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  return (
    <div className={`rounded-xl shadow-lg p-6 transition-all duration-300 ${
      state.isFullscreen ? 'fixed inset-0 z-50' : ''
    } ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      
      {/* Enhanced Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Advanced Visualization Engine</h2>
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Interactive performance data visualization with real-time capabilities
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          {realTimeMode && (
            <button
              onClick={() => updateState({ autoRefresh: !state.autoRefresh })}
              className={`p-2 rounded-lg transition-colors ${
                state.autoRefresh 
                  ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300' 
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
              }`}
              title={state.autoRefresh ? 'Stop Auto Refresh' : 'Start Auto Refresh'}
            >
              {state.autoRefresh ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          )}
          
          <button
            onClick={() => updateState({ animationEnabled: !state.animationEnabled })}
            className={`p-2 rounded-lg transition-colors ${
              state.animationEnabled 
                ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300' 
                : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
            }`}
            title="Toggle Animations"
          >
            <Zap className="w-4 h-4" />
          </button>

          <button
            onClick={() => updateState({ zoomLevel: state.zoomLevel === 1 ? 1.5 : 1 })}
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
            title="Toggle Zoom"
          >
            {state.zoomLevel === 1 ? <ZoomIn className="w-4 h-4" /> : <ZoomOut className="w-4 h-4" />}
          </button>
          
          <button
            onClick={() => updateState({ isFullscreen: !state.isFullscreen })}
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
            title="Toggle Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          
          <div className="relative">
            <button
              className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
              title="Export Options"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          <button
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
            title="Share Chart"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Enhanced Chart Type Selector */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {chartTypes.map((chart) => (
            <button
              key={chart.id}
              onClick={() => updateState({ selectedChart: chart.id })}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                state.selectedChart === chart.id
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 shadow-md transform scale-105'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              {chart.icon}
              <span>{chart.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chart Container with Enhanced Styling */}
      <div className={`rounded-lg p-4 transition-all duration-300 ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
      }`}>
        <div className="mb-4">
          <h3 className="text-lg font-semibold">
            {chartTypes.find(c => c.id === state.selectedChart)?.name || 'Chart'}
          </h3>
          {realTimeMode && state.autoRefresh && (
            <div className="flex items-center mt-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2" />
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Live updating every {state.refreshInterval / 1000}s
              </span>
            </div>
          )}
        </div>
        
        {renderChart()}
      </div>

      {/* Enhanced Statistics Panel */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50'}`}>
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-900 dark:text-blue-300">Data Points</span>
          </div>
          <p className="text-2xl font-bold text-blue-900 dark:text-blue-300 mt-1">
            {processedData.timeSeriesData?.length || 0}
          </p>
          <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
            {state.selectedTimeRange ? 'Filtered' : 'Total'}
          </p>
        </div>
        
        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-green-900/20' : 'bg-green-50'}`}>
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-900 dark:text-green-300">Avg Response Time</span>
          </div>
          <p className="text-2xl font-bold text-green-900 dark:text-green-300 mt-1">
            {data?.averageResponseTime?.toFixed(0) || 0}ms
          </p>
          <p className="text-xs text-green-700 dark:text-green-400 mt-1">
            {data?.averageResponseTime < 1000 ? 'Excellent' : data?.averageResponseTime < 2000 ? 'Good' : 'Needs Improvement'}
          </p>
        </div>
        
        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-yellow-900/20' : 'bg-yellow-50'}`}>
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-900 dark:text-yellow-300">Total Samples</span>
          </div>
          <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-300 mt-1">
            {data?.totalSamples?.toLocaleString() || 0}
          </p>
          <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
            Processed requests
          </p>
        </div>
        
        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-red-900/20' : 'bg-red-50'}`}>
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-red-600" />
            <span className="text-sm font-medium text-red-900 dark:text-red-300">Error Rate</span>
          </div>
          <p className="text-2xl font-bold text-red-900 dark:text-red-300 mt-1">
            {data?.totalSamples ? ((data.totalErrors / data.totalSamples) * 100).toFixed(2) : 0}%
          </p>
          <p className="text-xs text-red-700 dark:text-red-400 mt-1">
            {data?.totalSamples && ((data.totalErrors / data.totalSamples) * 100) < 1 ? 'Excellent' : 
             data?.totalSamples && ((data.totalErrors / data.totalSamples) * 100) < 5 ? 'Good' : 'Critical'}
          </p>
        </div>
      </div>

      {/* Performance Insights Panel */}
      {processedData.timeSeriesData && processedData.timeSeriesData.length > 0 && (
        <div className={`mt-6 p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
          <h4 className="text-lg font-semibold mb-3">Performance Insights</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {processedData.timeSeriesData[processedData.timeSeriesData.length - 1]?.performanceScore?.toFixed(0) || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Performance Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {processedData.timeSeriesData[processedData.timeSeriesData.length - 1]?.efficiency?.toFixed(2) || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Efficiency Ratio</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {state.zoomLevel}x
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Zoom Level</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedVisualizationEngine;