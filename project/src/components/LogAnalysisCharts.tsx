import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { LogAnalysis } from '../types/logAnalysis';

interface LogAnalysisChartsProps {
  analysis: LogAnalysis;
}

export const LogAnalysisCharts: React.FC<LogAnalysisChartsProps> = ({ analysis }) => {
  // Color schemes
  const colorScheme = {
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#06b6d4'
  };

  const responseCodeColors = {
    '2xx': '#10b981', // Green
    '3xx': '#06b6d4', // Cyan
    '4xx': '#f59e0b', // Yellow
    '5xx': '#ef4444', // Red
    'other': '#6b7280' // Gray
  };

  // Format time for charts
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format hour for hourly charts
  const formatHour = (hour: number) => {
    return `${hour.toString().padStart(2, '0')}:00`;
  };

  // Prepare data for charts
  const requestsOverTimeData = analysis.requestsOverTime.map(item => ({
    time: formatTime(item.timestamp),
    requests: item.value,
    timestamp: item.timestamp
  }));

  const errorRateData = analysis.errorRateOverTime.map(item => ({
    time: formatTime(item.timestamp),
    errors: item.value,
    timestamp: item.timestamp
  }));

  const hourlyData = analysis.requestsByHour.map(item => ({
    hour: formatHour(item.hour),
    requests: item.requests,
    errors: item.errors,
    avgResponseTime: item.averageResponseTime
  }));

  const responseCodeData = analysis.responseCodeDistribution
    .filter(item => item.count > 0)
    .map(item => ({
      name: `${item.code}`,
      value: item.count,
      percentage: item.percentage,
      category: item.category,
      color: responseCodeColors[item.category]
    }));

  const topEndpointsData = analysis.topEndpoints.slice(0, 10).map(item => ({
    endpoint: item.endpoint.length > 30 ? item.endpoint.substring(0, 30) + '...' : item.endpoint,
    requests: item.requests,
    errorRate: item.errorRate,
    avgResponseTime: item.averageResponseTime
  }));

  const geoData = analysis.requestsByCountry.slice(0, 8).map(item => ({
    country: item.location,
    requests: item.requests,
    percentage: item.percentage
  }));

  const browserData = analysis.topBrowsers.slice(0, 6).map(item => ({
    name: item.name,
    value: item.requests,
    percentage: item.percentage
  }));

  return (
    <div className="space-y-8">
      {/* Traffic Over Time */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Requests Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={requestsOverTimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="time" 
                stroke="#64748b"
                fontSize={12}
                tickMargin={8}
              />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Area
                type="monotone"
                dataKey="requests"
                stroke={colorScheme.primary}
                fill={colorScheme.primary}
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Error Rate Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={errorRateData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="time" 
                stroke="#64748b"
                fontSize={12}
                tickMargin={8}
              />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Line
                type="monotone"
                dataKey="errors"
                stroke={colorScheme.error}
                strokeWidth={2}
                dot={{ fill: colorScheme.error, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: colorScheme.error, strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hourly Patterns */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Traffic Patterns by Hour</h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={hourlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              dataKey="hour" 
              stroke="#64748b"
              fontSize={12}
              tickMargin={8}
            />
            <YAxis yAxisId="left" stroke="#64748b" fontSize={12} />
            <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={12} />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#1f2937',
                border: 'none',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Legend />
            <Bar 
              yAxisId="left"
              dataKey="requests" 
              fill={colorScheme.primary} 
              name="Requests"
              radius={[2, 2, 0, 0]}
            />
            <Bar 
              yAxisId="left"
              dataKey="errors" 
              fill={colorScheme.error} 
              name="Errors"
              radius={[2, 2, 0, 0]}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="avgResponseTime"
              stroke={colorScheme.warning}
              strokeWidth={2}
              name="Avg Response Time (ms)"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Response Codes & Top Endpoints */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Code Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={responseCodeData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
                labelLine={false}
              >
                {responseCodeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Endpoints by Requests</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topEndpointsData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" stroke="#64748b" fontSize={12} />
              <YAxis 
                type="category" 
                dataKey="endpoint" 
                stroke="#64748b" 
                fontSize={10}
                width={120}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Bar 
                dataKey="requests" 
                fill={colorScheme.success}
                radius={[0, 2, 2, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Geographic Distribution & Browsers */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Geographic Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={geoData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="country" 
                stroke="#64748b"
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Bar 
                dataKey="requests" 
                fill={colorScheme.info}
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Browser Usage</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={browserData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
                labelLine={false}
              >
                {browserData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={[
                      colorScheme.primary,
                      colorScheme.secondary,
                      colorScheme.success,
                      colorScheme.warning,
                      colorScheme.error,
                      colorScheme.info
                    ][index % 6]} 
                  />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Analysis */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Endpoint Performance Analysis</h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={topEndpointsData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              dataKey="endpoint" 
              stroke="#64748b"
              fontSize={10}
              angle={-45}
              textAnchor="end"
              height={100}
            />
            <YAxis yAxisId="left" stroke="#64748b" fontSize={12} />
            <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={12} />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#1f2937',
                border: 'none',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Legend />
            <Bar 
              yAxisId="left"
              dataKey="requests" 
              fill={colorScheme.primary} 
              name="Requests"
              radius={[2, 2, 0, 0]}
            />
            <Bar 
              yAxisId="right"
              dataKey="errorRate" 
              fill={colorScheme.error} 
              name="Error Rate (%)"
              radius={[2, 2, 0, 0]}
            />
            <ReferenceLine yAxisId="right" y={5} stroke={colorScheme.warning} strokeDasharray="3 3" />
          </BarChart>
        </ResponsiveContainer>
        <p className="text-xs text-gray-500 mt-2">
          * Dashed line indicates 5% error rate threshold
        </p>
      </div>
    </div>
  );
};