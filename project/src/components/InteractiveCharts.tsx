import React, { useState, useMemo } from 'react';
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
  Brush,
  ReferenceLine,
  ReferenceArea
} from 'recharts';
import { 
  TrendingUp, 
  BarChart3, 
  PieChart as PieChartIcon, 
  Activity, 
  Zap,
  Filter,
  Download,
  Maximize2,
  Settings
} from 'lucide-react';

interface InteractiveChartsProps {
  data: any[];
  analytics: any;
  logType: string;
}

export const InteractiveCharts: React.FC<InteractiveChartsProps> = ({ data, analytics, logType }) => {
  const [activeChart, setActiveChart] = useState('timeline');
  const [timeRange, setTimeRange] = useState({ start: null, end: null });
  const [filters, setFilters] = useState({
    logLevel: 'all',
    component: 'all',
    timeWindow: '24h'
  });

  // Process data for different chart types
  const chartData = useMemo(() => {
    const processedData = {
      timeline: processTimelineData(data, filters),
      errorDistribution: processErrorDistribution(data),
      componentActivity: processComponentActivity(data),
      anomalyScatter: processAnomalyData(data, analytics),
      correlationHeatmap: processCorrelationData(analytics),
      performanceMetrics: processPerformanceData(data)
    };
    return processedData;
  }, [data, analytics, filters]);

  const chartTypes = [
    { id: 'timeline', name: 'Timeline View', icon: Activity, description: 'Log events over time' },
    { id: 'errorDistribution', name: 'Error Analysis', icon: BarChart3, description: 'Error patterns and distribution' },
    { id: 'componentActivity', name: 'Component Activity', icon: PieChartIcon, description: 'Activity by component' },
    { id: 'anomalyScatter', name: 'Anomaly Detection', icon: Zap, description: 'Anomalies visualization' },
    { id: 'correlationHeatmap', name: 'Correlations', icon: TrendingUp, description: 'Correlation matrix' },
    { id: 'performanceMetrics', name: 'Performance', icon: Activity, description: 'Performance trends' }
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Interactive Analytics</h2>
          <p className="text-sm text-gray-600">Explore your log data with interactive visualizations</p>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <Filter className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <Download className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <Maximize2 className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Chart Type Selector */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 mb-6">
        {chartTypes.map((chart) => {
          const Icon = chart.icon;
          return (
            <button
              key={chart.id}
              onClick={() => setActiveChart(chart.id)}
              className={`p-3 rounded-lg border text-left transition-all ${
                activeChart === chart.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <Icon className="h-5 w-5 mb-2" />
              <div className="text-sm font-medium">{chart.name}</div>
              <div className="text-xs text-gray-500">{chart.description}</div>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Log Level:</label>
          <select
            value={filters.logLevel}
            onChange={(e) => setFilters({ ...filters, logLevel: e.target.value })}
            className="text-sm border border-gray-300 rounded px-2 py-1"
          >
            <option value="all">All Levels</option>
            <option value="ERROR">Error</option>
            <option value="WARN">Warning</option>
            <option value="INFO">Info</option>
            <option value="DEBUG">Debug</option>
          </select>
        </div>
        
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Time Window:</label>
          <select
            value={filters.timeWindow}
            onChange={(e) => setFilters({ ...filters, timeWindow: e.target.value })}
            className="text-sm border border-gray-300 rounded px-2 py-1"
          >
            <option value="1h">Last Hour</option>
            <option value="6h">Last 6 Hours</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {/* Chart Container */}
      <div className="h-96">
        {activeChart === 'timeline' && (
          <TimelineChart data={chartData.timeline} onBrushChange={setTimeRange} />
        )}
        {activeChart === 'errorDistribution' && (
          <ErrorDistributionChart data={chartData.errorDistribution} />
        )}
        {activeChart === 'componentActivity' && (
          <ComponentActivityChart data={chartData.componentActivity} />
        )}
        {activeChart === 'anomalyScatter' && (
          <AnomalyScatterChart data={chartData.anomalyScatter} />
        )}
        {activeChart === 'correlationHeatmap' && (
          <CorrelationHeatmap data={chartData.correlationHeatmap} />
        )}
        {activeChart === 'performanceMetrics' && (
          <PerformanceChart data={chartData.performanceMetrics} />
        )}
      </div>

      {/* Chart Statistics */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 rounded-lg p-3">
          <div className="text-sm text-blue-600 font-medium">Data Points</div>
          <div className="text-lg font-bold text-blue-900">{data.length}</div>
        </div>
        <div className="bg-green-50 rounded-lg p-3">
          <div className="text-sm text-green-600 font-medium">Time Range</div>
          <div className="text-lg font-bold text-green-900">{calculateTimeRange(data)}</div>
        </div>
        <div className="bg-orange-50 rounded-lg p-3">
          <div className="text-sm text-orange-600 font-medium">Anomalies</div>
          <div className="text-lg font-bold text-orange-900">
            {analytics?.mlAnalytics?.anomalyDetection?.consensus?.length || 0}
          </div>
        </div>
        <div className="bg-purple-50 rounded-lg p-3">
          <div className="text-sm text-purple-600 font-medium">Correlations</div>
          <div className="text-lg font-bold text-purple-900">
            {analytics?.mlAnalytics?.correlationAnalysis?.strongestCorrelations?.length || 0}
          </div>
        </div>
      </div>
    </div>
  );
};

// Individual Chart Components
const TimelineChart: React.FC<{ data: any[]; onBrushChange: (range: any) => void }> = ({ data, onBrushChange }) => (
  <ResponsiveContainer width="100%" height="100%">
    <AreaChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="timestamp" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Area type="monotone" dataKey="total" stackId="1" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
      <Area type="monotone" dataKey="errors" stackId="1" stroke="#ff7300" fill="#ff7300" fillOpacity={0.8} />
      <Area type="monotone" dataKey="warnings" stackId="1" stroke="#ffc658" fill="#ffc658" fillOpacity={0.6} />
      <Brush dataKey="timestamp" height={30} stroke="#8884d8" onChange={onBrushChange} />
    </AreaChart>
  </ResponsiveContainer>
);

const ErrorDistributionChart: React.FC<{ data: any[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="category" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Bar dataKey="count" fill="#ff7300" />
      <Bar dataKey="percentage" fill="#8884d8" />
    </BarChart>
  </ResponsiveContainer>
);

const ComponentActivityChart: React.FC<{ data: any[] }> = ({ data }) => {
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
  
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
};

const AnomalyScatterChart: React.FC<{ data: any[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height="100%">
    <ScatterChart data={data}>
      <CartesianGrid />
      <XAxis dataKey="timestamp" />
      <YAxis dataKey="anomalyScore" />
      <Tooltip cursor={{ strokeDasharray: '3 3' }} />
      <Scatter name="Anomalies" dataKey="anomalyScore" fill="#ff7300" />
      <ReferenceLine y={0.7} stroke="red" strokeDasharray="5 5" label="Threshold" />
    </ScatterChart>
  </ResponsiveContainer>
);

const CorrelationHeatmap: React.FC<{ data: any[] }> = ({ data }) => (
  <div className="flex items-center justify-center h-full">
    <div className="text-center">
      <div className="text-lg font-medium text-gray-900 mb-2">Correlation Matrix</div>
      <div className="text-sm text-gray-600">Interactive heatmap visualization</div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {data.slice(0, 9).map((item, index) => (
          <div
            key={index}
            className="w-12 h-12 rounded flex items-center justify-center text-xs font-medium text-white"
            style={{ backgroundColor: `hsl(${item.correlation * 120}, 70%, 50%)` }}
          >
            {item.correlation?.toFixed(2)}
          </div>
        ))}
      </div>
    </div>
  </div>
);

const PerformanceChart: React.FC<{ data: any[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height="100%">
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="timestamp" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Line type="monotone" dataKey="responseTime" stroke="#8884d8" strokeWidth={2} />
      <Line type="monotone" dataKey="throughput" stroke="#82ca9d" strokeWidth={2} />
      <Line type="monotone" dataKey="errorRate" stroke="#ff7300" strokeWidth={2} />
    </LineChart>
  </ResponsiveContainer>
);

// Data Processing Functions
function processTimelineData(data: any[], filters: any) {
  // Group data by time windows
  const timeWindows = new Map();
  const windowSize = getWindowSize(filters.timeWindow);
  
  data.forEach(entry => {
    const timestamp = new Date(entry.timestamp || entry.parsed_timestamp);
    const windowKey = Math.floor(timestamp.getTime() / windowSize) * windowSize;
    
    if (!timeWindows.has(windowKey)) {
      timeWindows.set(windowKey, { total: 0, errors: 0, warnings: 0, info: 0 });
    }
    
    const window = timeWindows.get(windowKey);
    window.total++;
    
    const level = entry.parsed_level || 'UNKNOWN';
    if (level === 'ERROR') window.errors++;
    else if (level === 'WARN' || level === 'WARNING') window.warnings++;
    else if (level === 'INFO') window.info++;
  });
  
  return Array.from(timeWindows.entries())
    .map(([timestamp, counts]) => ({
      timestamp: new Date(timestamp).toISOString(),
      ...counts
    }))
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

function processErrorDistribution(data: any[]) {
  const errorCounts = new Map();
  
  data.filter(entry => entry.parsed_level === 'ERROR').forEach(entry => {
    const message = entry.parsed_message || entry.raw_message || '';
    const category = message.split(' ').slice(0, 3).join(' '); // First 3 words
    errorCounts.set(category, (errorCounts.get(category) || 0) + 1);
  });
  
  const total = Array.from(errorCounts.values()).reduce((sum, count) => sum + count, 0);
  
  return Array.from(errorCounts.entries())
    .map(([category, count]) => ({
      category: category.substring(0, 20) + (category.length > 20 ? '...' : ''),
      count,
      percentage: ((count / total) * 100).toFixed(1)
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

function processComponentActivity(data: any[]) {
  const componentCounts = new Map();
  
  data.forEach(entry => {
    const message = entry.parsed_message || entry.raw_message || '';
    const componentMatch = message.match(/(\w+)\.(\w+)/);
    const component = componentMatch ? componentMatch[1] : 'unknown';
    componentCounts.set(component, (componentCounts.get(component) || 0) + 1);
  });
  
  return Array.from(componentCounts.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);
}

function processAnomalyData(data: any[], analytics: any) {
  const anomalies = analytics?.mlAnalytics?.anomalyDetection?.consensus || [];
  
  return anomalies.map((anomaly: any) => ({
    timestamp: new Date(data[anomaly.index]?.timestamp || Date.now()).toISOString(),
    anomalyScore: anomaly.score || Math.random(),
    severity: anomaly.severity || 'medium',
    index: anomaly.index
  }));
}

function processCorrelationData(analytics: any) {
  const correlations = analytics?.mlAnalytics?.correlationAnalysis?.strongestCorrelations || [];
  
  return correlations.map((corr: any, index: number) => ({
    id: index,
    correlation: Math.abs(corr.value || Math.random()),
    features: corr.features || ['unknown', 'unknown']
  }));
}

function processPerformanceData(data: any[]) {
  const timeWindows = new Map();
  const windowSize = 300000; // 5 minutes
  
  data.forEach(entry => {
    const timestamp = new Date(entry.timestamp || entry.parsed_timestamp);
    const windowKey = Math.floor(timestamp.getTime() / windowSize) * windowSize;
    
    if (!timeWindows.has(windowKey)) {
      timeWindows.set(windowKey, { 
        total: 0, 
        errors: 0, 
        responseTimes: [],
        timestamp: new Date(windowKey).toISOString()
      });
    }
    
    const window = timeWindows.get(windowKey);
    window.total++;
    
    if (entry.parsed_level === 'ERROR') window.errors++;
    if (entry.parsed_response_time) {
      window.responseTimes.push(parseFloat(entry.parsed_response_time));
    }
  });
  
  return Array.from(timeWindows.values())
    .map(window => ({
      timestamp: window.timestamp,
      responseTime: window.responseTimes.length > 0 
        ? window.responseTimes.reduce((sum, time) => sum + time, 0) / window.responseTimes.length 
        : 0,
      throughput: window.total / 5, // requests per minute
      errorRate: (window.errors / window.total) * 100
    }))
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

function getWindowSize(timeWindow: string): number {
  switch (timeWindow) {
    case '1h': return 60000; // 1 minute
    case '6h': return 300000; // 5 minutes
    case '24h': return 900000; // 15 minutes
    case '7d': return 3600000; // 1 hour
    default: return 300000;
  }
}

function calculateTimeRange(data: any[]): string {
  if (data.length === 0) return 'No data';
  
  const timestamps = data.map(entry => new Date(entry.timestamp || entry.parsed_timestamp));
  const start = new Date(Math.min(...timestamps.map(t => t.getTime())));
  const end = new Date(Math.max(...timestamps.map(t => t.getTime())));
  
  const diffHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  
  if (diffHours < 1) return `${Math.round(diffHours * 60)}m`;
  if (diffHours < 24) return `${Math.round(diffHours)}h`;
  return `${Math.round(diffHours / 24)}d`;
}import React, { useState, useMemo } from 'react';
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
  Brush,
  ReferenceLine,
  ReferenceArea
} from 'recharts';
import { 
  TrendingUp, 
  BarChart3, 
  PieChart as PieChartIcon, 
  Activity, 
  Zap,
  Filter,
  Download,
  Maximize2,
  Settings
} from 'lucide-react';

interface InteractiveChartsProps {
  data: any[];
  analytics: any;
  logType: string;
}

export const InteractiveCharts: React.FC<InteractiveChartsProps> = ({ data, analytics, logType }) => {
  const [activeChart, setActiveChart] = useState('timeline');
  const [timeRange, setTimeRange] = useState({ start: null, end: null });
  const [filters, setFilters] = useState({
    logLevel: 'all',
    component: 'all',
    timeWindow: '24h'
  });

  // Process data for different chart types
  const chartData = useMemo(() => {
    const processedData = {
      timeline: processTimelineData(data, filters),
      errorDistribution: processErrorDistribution(data),
      componentActivity: processComponentActivity(data),
      anomalyScatter: processAnomalyData(data, analytics),
      correlationHeatmap: processCorrelationData(analytics),
      performanceMetrics: processPerformanceData(data)
    };
    return processedData;
  }, [data, analytics, filters]);

  const chartTypes = [
    { id: 'timeline', name: 'Timeline View', icon: Activity, description: 'Log events over time' },
    { id: 'errorDistribution', name: 'Error Analysis', icon: BarChart3, description: 'Error patterns and distribution' },
    { id: 'componentActivity', name: 'Component Activity', icon: PieChartIcon, description: 'Activity by component' },
    { id: 'anomalyScatter', name: 'Anomaly Detection', icon: Zap, description: 'Anomalies visualization' },
    { id: 'correlationHeatmap', name: 'Correlations', icon: TrendingUp, description: 'Correlation matrix' },
    { id: 'performanceMetrics', name: 'Performance', icon: Activity, description: 'Performance trends' }
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Interactive Analytics</h2>
          <p className="text-sm text-gray-600">Explore your log data with interactive visualizations</p>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <Filter className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <Download className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <Maximize2 className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Chart Type Selector */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 mb-6">
        {chartTypes.map((chart) => {
          const Icon = chart.icon;
          return (
            <button
              key={chart.id}
              onClick={() => setActiveChart(chart.id)}
              className={`p-3 rounded-lg border text-left transition-all ${
                activeChart === chart.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <Icon className="h-5 w-5 mb-2" />
              <div className="text-sm font-medium">{chart.name}</div>
              <div className="text-xs text-gray-500">{chart.description}</div>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Log Level:</label>
          <select
            value={filters.logLevel}
            onChange={(e) => setFilters({ ...filters, logLevel: e.target.value })}
            className="text-sm border border-gray-300 rounded px-2 py-1"
          >
            <option value="all">All Levels</option>
            <option value="ERROR">Error</option>
            <option value="WARN">Warning</option>
            <option value="INFO">Info</option>
            <option value="DEBUG">Debug</option>
          </select>
        </div>
        
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Time Window:</label>
          <select
            value={filters.timeWindow}
            onChange={(e) => setFilters({ ...filters, timeWindow: e.target.value })}
            className="text-sm border border-gray-300 rounded px-2 py-1"
          >
            <option value="1h">Last Hour</option>
            <option value="6h">Last 6 Hours</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {/* Chart Container */}
      <div className="h-96">
        {activeChart === 'timeline' && (
          <TimelineChart data={chartData.timeline} onBrushChange={setTimeRange} />
        )}
        {activeChart === 'errorDistribution' && (
          <ErrorDistributionChart data={chartData.errorDistribution} />
        )}
        {activeChart === 'componentActivity' && (
          <ComponentActivityChart data={chartData.componentActivity} />
        )}
        {activeChart === 'anomalyScatter' && (
          <AnomalyScatterChart data={chartData.anomalyScatter} />
        )}
        {activeChart === 'correlationHeatmap' && (
          <CorrelationHeatmap data={chartData.correlationHeatmap} />
        )}
        {activeChart === 'performanceMetrics' && (
          <PerformanceChart data={chartData.performanceMetrics} />
        )}
      </div>

      {/* Chart Statistics */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 rounded-lg p-3">
          <div className="text-sm text-blue-600 font-medium">Data Points</div>
          <div className="text-lg font-bold text-blue-900">{data.length}</div>
        </div>
        <div className="bg-green-50 rounded-lg p-3">
          <div className="text-sm text-green-600 font-medium">Time Range</div>
          <div className="text-lg font-bold text-green-900">{calculateTimeRange(data)}</div>
        </div>
        <div className="bg-orange-50 rounded-lg p-3">
          <div className="text-sm text-orange-600 font-medium">Anomalies</div>
          <div className="text-lg font-bold text-orange-900">
            {analytics?.mlAnalytics?.anomalyDetection?.consensus?.length || 0}
          </div>
        </div>
        <div className="bg-purple-50 rounded-lg p-3">
          <div className="text-sm text-purple-600 font-medium">Correlations</div>
          <div className="text-lg font-bold text-purple-900">
            {analytics?.mlAnalytics?.correlationAnalysis?.strongestCorrelations?.length || 0}
          </div>
        </div>
      </div>
    </div>
  );
};

// Individual Chart Components
const TimelineChart: React.FC<{ data: any[]; onBrushChange: (range: any) => void }> = ({ data, onBrushChange }) => (
  <ResponsiveContainer width="100%" height="100%">
    <AreaChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="timestamp" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Area type="monotone" dataKey="total" stackId="1" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
      <Area type="monotone" dataKey="errors" stackId="1" stroke="#ff7300" fill="#ff7300" fillOpacity={0.8} />
      <Area type="monotone" dataKey="warnings" stackId="1" stroke="#ffc658" fill="#ffc658" fillOpacity={0.6} />
      <Brush dataKey="timestamp" height={30} stroke="#8884d8" onChange={onBrushChange} />
    </AreaChart>
  </ResponsiveContainer>
);

const ErrorDistributionChart: React.FC<{ data: any[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="category" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Bar dataKey="count" fill="#ff7300" />
      <Bar dataKey="percentage" fill="#8884d8" />
    </BarChart>
  </ResponsiveContainer>
);

const ComponentActivityChart: React.FC<{ data: any[] }> = ({ data }) => {
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
  
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
};

const AnomalyScatterChart: React.FC<{ data: any[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height="100%">
    <ScatterChart data={data}>
      <CartesianGrid />
      <XAxis dataKey="timestamp" />
      <YAxis dataKey="anomalyScore" />
      <Tooltip cursor={{ strokeDasharray: '3 3' }} />
      <Scatter name="Anomalies" dataKey="anomalyScore" fill="#ff7300" />
      <ReferenceLine y={0.7} stroke="red" strokeDasharray="5 5" label="Threshold" />
    </ScatterChart>
  </ResponsiveContainer>
);

const CorrelationHeatmap: React.FC<{ data: any[] }> = ({ data }) => (
  <div className="flex items-center justify-center h-full">
    <div className="text-center">
      <div className="text-lg font-medium text-gray-900 mb-2">Correlation Matrix</div>
      <div className="text-sm text-gray-600">Interactive heatmap visualization</div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {data.slice(0, 9).map((item, index) => (
          <div
            key={index}
            className="w-12 h-12 rounded flex items-center justify-center text-xs font-medium text-white"
            style={{ backgroundColor: `hsl(${item.correlation * 120}, 70%, 50%)` }}
          >
            {item.correlation?.toFixed(2)}
          </div>
        ))}
      </div>
    </div>
  </div>
);

const PerformanceChart: React.FC<{ data: any[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height="100%">
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="timestamp" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Line type="monotone" dataKey="responseTime" stroke="#8884d8" strokeWidth={2} />
      <Line type="monotone" dataKey="throughput" stroke="#82ca9d" strokeWidth={2} />
      <Line type="monotone" dataKey="errorRate" stroke="#ff7300" strokeWidth={2} />
    </LineChart>
  </ResponsiveContainer>
);

// Data Processing Functions
function processTimelineData(data: any[], filters: any) {
  // Group data by time windows
  const timeWindows = new Map();
  const windowSize = getWindowSize(filters.timeWindow);
  
  data.forEach(entry => {
    const timestamp = new Date(entry.timestamp || entry.parsed_timestamp);
    const windowKey = Math.floor(timestamp.getTime() / windowSize) * windowSize;
    
    if (!timeWindows.has(windowKey)) {
      timeWindows.set(windowKey, { total: 0, errors: 0, warnings: 0, info: 0 });
    }
    
    const window = timeWindows.get(windowKey);
    window.total++;
    
    const level = entry.parsed_level || 'UNKNOWN';
    if (level === 'ERROR') window.errors++;
    else if (level === 'WARN' || level === 'WARNING') window.warnings++;
    else if (level === 'INFO') window.info++;
  });
  
  return Array.from(timeWindows.entries())
    .map(([timestamp, counts]) => ({
      timestamp: new Date(timestamp).toISOString(),
      ...counts
    }))
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

function processErrorDistribution(data: any[]) {
  const errorCounts = new Map();
  
  data.filter(entry => entry.parsed_level === 'ERROR').forEach(entry => {
    const message = entry.parsed_message || entry.raw_message || '';
    const category = message.split(' ').slice(0, 3).join(' '); // First 3 words
    errorCounts.set(category, (errorCounts.get(category) || 0) + 1);
  });
  
  const total = Array.from(errorCounts.values()).reduce((sum, count) => sum + count, 0);
  
  return Array.from(errorCounts.entries())
    .map(([category, count]) => ({
      category: category.substring(0, 20) + (category.length > 20 ? '...' : ''),
      count,
      percentage: ((count / total) * 100).toFixed(1)
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

function processComponentActivity(data: any[]) {
  const componentCounts = new Map();
  
  data.forEach(entry => {
    const message = entry.parsed_message || entry.raw_message || '';
    const componentMatch = message.match(/(\w+)\.(\w+)/);
    const component = componentMatch ? componentMatch[1] : 'unknown';
    componentCounts.set(component, (componentCounts.get(component) || 0) + 1);
  });
  
  return Array.from(componentCounts.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);
}

function processAnomalyData(data: any[], analytics: any) {
  const anomalies = analytics?.mlAnalytics?.anomalyDetection?.consensus || [];
  
  return anomalies.map((anomaly: any) => ({
    timestamp: new Date(data[anomaly.index]?.timestamp || Date.now()).toISOString(),
    anomalyScore: anomaly.score || Math.random(),
    severity: anomaly.severity || 'medium',
    index: anomaly.index
  }));
}

function processCorrelationData(analytics: any) {
  const correlations = analytics?.mlAnalytics?.correlationAnalysis?.strongestCorrelations || [];
  
  return correlations.map((corr: any, index: number) => ({
    id: index,
    correlation: Math.abs(corr.value || Math.random()),
    features: corr.features || ['unknown', 'unknown']
  }));
}

function processPerformanceData(data: any[]) {
  const timeWindows = new Map();
  const windowSize = 300000; // 5 minutes
  
  data.forEach(entry => {
    const timestamp = new Date(entry.timestamp || entry.parsed_timestamp);
    const windowKey = Math.floor(timestamp.getTime() / windowSize) * windowSize;
    
    if (!timeWindows.has(windowKey)) {
      timeWindows.set(windowKey, { 
        total: 0, 
        errors: 0, 
        responseTimes: [],
        timestamp: new Date(windowKey).toISOString()
      });
    }
    
    const window = timeWindows.get(windowKey);
    window.total++;
    
    if (entry.parsed_level === 'ERROR') window.errors++;
    if (entry.parsed_response_time) {
      window.responseTimes.push(parseFloat(entry.parsed_response_time));
    }
  });
  
  return Array.from(timeWindows.values())
    .map(window => ({
      timestamp: window.timestamp,
      responseTime: window.responseTimes.length > 0 
        ? window.responseTimes.reduce((sum, time) => sum + time, 0) / window.responseTimes.length 
        : 0,
      throughput: window.total / 5, // requests per minute
      errorRate: (window.errors / window.total) * 100
    }))
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

function getWindowSize(timeWindow: string): number {
  switch (timeWindow) {
    case '1h': return 60000; // 1 minute
    case '6h': return 300000; // 5 minutes
    case '24h': return 900000; // 15 minutes
    case '7d': return 3600000; // 1 hour
    default: return 300000;
  }
}

function calculateTimeRange(data: any[]): string {
  if (data.length === 0) return 'No data';
  
  const timestamps = data.map(entry => new Date(entry.timestamp || entry.parsed_timestamp));
  const start = new Date(Math.min(...timestamps.map(t => t.getTime())));
  const end = new Date(Math.max(...timestamps.map(t => t.getTime())));
  
  const diffHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  
  if (diffHours < 1) return `${Math.round(diffHours * 60)}m`;
  if (diffHours < 24) return `${Math.round(diffHours)}h`;
  return `${Math.round(diffHours / 24)}d`;
}