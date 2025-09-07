import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';
import { JMeterResult } from '../types';

interface NetworkTrafficChartProps {
  results: JMeterResult[];
}

interface TrafficDataPoint {
  timestamp: number;
  time: string;
  bytesPerSecond: number;
  requestsPerSecond: number;
  avgResponseSize: number;
  cumulativeBytes: number;
}

export const NetworkTrafficChart: React.FC<NetworkTrafficChartProps> = ({ results }) => {
  if (results.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Network Traffic Analysis</h3>
        <div className="flex items-center justify-center h-64 text-gray-500">
          <p>No data available for network traffic analysis</p>
        </div>
      </div>
    );
  }

  // Calculate network metrics
  const totalBytes = results.reduce((acc, curr) => acc + curr.bytes, 0);
  const avgBytesPerRequest = totalBytes / results.length;
  const minTime = Math.min(...results.map(r => r.timeStamp));
  const maxTime = Math.max(...results.map(r => r.timeStamp));
  const testDuration = (maxTime - minTime) / 1000; // in seconds
  const throughputBytesPerSecond = totalBytes / testDuration;

  // Group data by time intervals (10-second intervals)
  const intervalSize = 10000; // 10 seconds in milliseconds
  const intervals: Record<number, { bytes: number; requests: number; responseSizes: number[] }> = {};

  results.forEach(result => {
    const interval = Math.floor((result.timeStamp - minTime) / intervalSize) * intervalSize;
    if (!intervals[interval]) {
      intervals[interval] = { bytes: 0, requests: 0, responseSizes: [] };
    }
    intervals[interval].bytes += result.bytes;
    intervals[interval].requests += 1;
    intervals[interval].responseSizes.push(result.bytes);
  });

  // Convert to chart data
  const trafficData: TrafficDataPoint[] = Object.entries(intervals)
    .sort(([a], [b]) => parseInt(a) - parseInt(b))
    .map(([interval, data], index) => {
      const intervalNum = parseInt(interval);
      const timeInSeconds = intervalNum / 1000;
      const bytesPerSecond = data.bytes / (intervalSize / 1000);
      const requestsPerSecond = data.requests / (intervalSize / 1000);
      const avgResponseSize = data.bytes / data.requests;
      const cumulativeBytes = Object.entries(intervals)
        .filter(([i]) => parseInt(i) <= intervalNum)
        .reduce((acc, [, d]) => acc + d.bytes, 0);

      return {
        timestamp: intervalNum,
        time: `${Math.floor(timeInSeconds / 60)}:${(timeInSeconds % 60).toFixed(0).padStart(2, '0')}`,
        bytesPerSecond: Math.round(bytesPerSecond),
        requestsPerSecond: Math.round(requestsPerSecond * 10) / 10,
        avgResponseSize: Math.round(avgResponseSize),
        cumulativeBytes: cumulativeBytes
      };
    });

  // Traffic distribution by endpoint
  const trafficByEndpoint = results.reduce((acc, result) => {
    acc[result.label] = (acc[result.label] || 0) + result.bytes;
    return acc;
  }, {} as Record<string, number>);

  const endpointTrafficData = Object.entries(trafficByEndpoint)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([endpoint, bytes]) => ({
      name: endpoint.length > 25 ? endpoint.substring(0, 22) + '...' : endpoint,
      bytes: bytes,
      mb: Math.round((bytes / 1024 / 1024) * 100) / 100,
      percentage: Math.round((bytes / totalBytes) * 100 * 10) / 10
    }));

  return (
    <div className="space-y-6 network-traffic-chart">
      {/* Summary Cards */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Network Traffic Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {(totalBytes / 1024 / 1024).toFixed(2)} MB
            </div>
            <div className="text-sm text-blue-700">Total Data Transferred</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {(avgBytesPerRequest / 1024).toFixed(2)} KB
            </div>
            <div className="text-sm text-green-700">Avg Response Size</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {(throughputBytesPerSecond / 1024).toFixed(2)} KB/s
            </div>
            <div className="text-sm text-purple-700">Avg Throughput</div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">
              {((throughputBytesPerSecond * 8) / 1024 / 1024).toFixed(2)} Mbps
            </div>
            <div className="text-sm text-orange-700">Peak Bandwidth</div>
          </div>
        </div>
      </div>

      {/* Traffic Over Time Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Throughput Over Time */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h4 className="text-md font-semibold text-gray-900 mb-4">Throughput Over Time</h4>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trafficData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  name === 'bytesPerSecond' ? `${(value / 1024).toFixed(2)} KB/s` : `${value} req/s`,
                  name === 'bytesPerSecond' ? 'Data Throughput' : 'Request Rate'
                ]}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="bytesPerSecond" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="Bytes/sec"
              />
              <Line 
                type="monotone" 
                dataKey="requestsPerSecond" 
                stroke="#10b981" 
                strokeWidth={2}
                name="Requests/sec"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Cumulative Data Transfer */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h4 className="text-md font-semibold text-gray-900 mb-4">Cumulative Data Transfer</h4>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={trafficData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip 
                formatter={(value: number) => [`${(value / 1024 / 1024).toFixed(2)} MB`, 'Cumulative Data']}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <Area 
                type="monotone" 
                dataKey="cumulativeBytes" 
                stroke="#8b5cf6" 
                fill="#8b5cf6" 
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Traffic Distribution by Endpoint */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h4 className="text-md font-semibold text-gray-900 mb-4">Traffic Distribution by Endpoint</h4>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={endpointTrafficData} margin={{ top: 5, right: 30, left: 20, bottom: 80 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="name" 
              angle={-45}
              textAnchor="end"
              height={100}
              fontSize={10}
            />
            <YAxis />
            <Tooltip 
              formatter={(value: number, name: string) => [
                name === 'bytes' ? `${(value / 1024 / 1024).toFixed(2)} MB` : `${value}%`,
                name === 'bytes' ? 'Data Transfer' : 'Percentage'
              ]}
              labelFormatter={(label) => `Endpoint: ${label}`}
            />
            <Legend />
            <Bar dataKey="bytes" fill="#06b6d4" name="Bytes Transferred" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Traffic Table */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h4 className="text-md font-semibold text-gray-900 mb-4">Traffic Details by Endpoint</h4>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Endpoint
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Data (MB)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Percentage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg Response Size
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {endpointTrafficData.map((item, index) => {
                const requestCount = results.filter(r => r.label === item.name).length;
                const avgSize = item.bytes / requestCount;
                
                return (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.mb.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.percentage}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {(avgSize / 1024).toFixed(2)} KB
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};