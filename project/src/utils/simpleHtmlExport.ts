import { JMeterAnalysis } from '../types';
import { format } from 'date-fns';

export interface SimpleHTMLExportOptions {
  filename?: string;
  includeTitle?: boolean;
  includeTimestamp?: boolean;
}

const showToast = (message: string, type: 'success' | 'error' = 'success') => {
  const toast = document.createElement('div');
  const bgColor = type === 'success' ? '#10b981' : '#ef4444';
  const icon = type === 'success' ? '✅' : '❌';
  
  toast.innerHTML = `
    <div style="position: fixed; top: 20px; right: 20px; background: ${bgColor}; color: white; padding: 16px 24px; border-radius: 12px; z-index: 10000; font-family: system-ui; box-shadow: 0 10px 25px rgba(0,0,0,0.2); display: flex; align-items: center; gap: 12px;">
      <span style="font-size: 16px;">${icon}</span>
      <span style="font-weight: 600;">${message}</span>
    </div>
  `;
  
  document.body.appendChild(toast);
  setTimeout(() => {
    if (document.body.contains(toast)) {
      document.body.removeChild(toast);
    }
  }, 4000);
};

const generateSimpleHTMLReport = (jmeterAnalysis: JMeterAnalysis, options: SimpleHTMLExportOptions): string => {
  const timestamp = new Date().toLocaleString();
  const errorRate = (jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100;
  const avgResponseTime = jmeterAnalysis.averageResponseTime;
  
  // Generate performance insights
  const getPerformanceGrade = () => {
    if (errorRate < 1 && avgResponseTime < 1000) return { grade: 'A+', color: '#10b981' };
    if (errorRate < 5 && avgResponseTime < 2000) return { grade: 'B', color: '#f59e0b' };
    return { grade: 'C', color: '#ef4444' };
  };
  
  const performanceGrade = getPerformanceGrade();
  
  // Generate chart data for visualizations
  const generateResponseTimeChart = () => {
    const timePoints = jmeterAnalysis.results
      .slice(0, 100) // Sample first 100 points for performance
      .map((result, index) => ({
        time: index,
        responseTime: result.elapsed,
        timestamp: new Date(result.timeStamp).toLocaleTimeString()
      }));
    
    const maxTime = Math.max(...timePoints.map(p => p.responseTime));
    const chartHeight = 200;
    
    return timePoints.map((point, index) => {
      const height = (point.responseTime / maxTime) * chartHeight;
      const x = (index / timePoints.length) * 100;
      return `<rect x="${x}%" y="${chartHeight - height}" width="${100/timePoints.length}%" height="${height}" fill="#3b82f6" opacity="0.7" title="${point.timestamp}: ${point.responseTime}ms"/>`;
    }).join('');
  };
  
  const generateThroughputChart = () => {
    // Calculate throughput over time (requests per second in 10-second intervals)
    const intervals = [];
    const intervalSize = 10000; // 10 seconds
    const startTime = Math.min(...jmeterAnalysis.results.map(r => r.timeStamp));
    const endTime = Math.max(...jmeterAnalysis.results.map(r => r.timeStamp));
    
    for (let time = startTime; time < endTime; time += intervalSize) {
      const requestsInInterval = jmeterAnalysis.results.filter(
        r => r.timeStamp >= time && r.timeStamp < time + intervalSize
      ).length;
      intervals.push({
        time: new Date(time).toLocaleTimeString(),
        throughput: requestsInInterval / (intervalSize / 1000)
      });
    }
    
    const maxThroughput = Math.max(...intervals.map(i => i.throughput));
    const chartHeight = 200;
    
    return intervals.map((interval, index) => {
      const height = (interval.throughput / maxThroughput) * chartHeight;
      const x = (index / intervals.length) * 100;
      return `<rect x="${x}%" y="${chartHeight - height}" width="${100/intervals.length}%" height="${height}" fill="#10b981" opacity="0.7" title="${interval.time}: ${interval.throughput.toFixed(2)} req/s"/>`;
    }).join('');
  };
  
  const generateErrorChart = () => {
    const errorCounts = {};
    jmeterAnalysis.results.forEach(result => {
      if (!result.success) {
        const code = result.responseCode || 'Unknown';
        errorCounts[code] = (errorCounts[code] || 0) + 1;
      }
    });
    
    const errorEntries = Object.entries(errorCounts).slice(0, 5); // Top 5 errors
    const total = Object.values(errorCounts).reduce((sum: number, count: number) => sum + count, 0);
    
    if (errorEntries.length === 0) {
      return '<text x="50%" y="50%" text-anchor="middle" fill="#10b981" font-size="16" font-weight="bold">No Errors Found ✅</text>';
    }
    
    let currentAngle = 0;
    const colors = ['#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];
    
    return errorEntries.map(([code, count], index) => {
      const percentage = (count as number) / total;
      const angle = percentage * 360;
      const x1 = 50 + 40 * Math.cos((currentAngle - 90) * Math.PI / 180);
      const y1 = 50 + 40 * Math.sin((currentAngle - 90) * Math.PI / 180);
      const x2 = 50 + 40 * Math.cos((currentAngle + angle - 90) * Math.PI / 180);
      const y2 = 50 + 40 * Math.sin((currentAngle + angle - 90) * Math.PI / 180);
      
      const largeArc = angle > 180 ? 1 : 0;
      const path = `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`;
      
      currentAngle += angle;
      
      return `<path d="${path}" fill="${colors[index]}" opacity="0.8" title="${code}: ${count} errors (${(percentage * 100).toFixed(1)}%)"/>`;
    }).join('');
  };
  
  const titleSection = options.includeTitle ? `
    <div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; text-align: center; padding: 3rem; border-radius: 16px; margin-bottom: 2rem;">
      <h1 style="font-size: 2.5rem; font-weight: 800; margin: 0 0 1rem 0;">
        📊 JMeter Performance Report
      </h1>
      <p style="font-size: 1.1rem; margin: 0 0 2rem 0; opacity: 0.9;">
        Comprehensive Performance Analysis
      </p>
      
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-top: 2rem;">
        <div style="background: rgba(255,255,255,0.1); padding: 1.5rem; border-radius: 12px;">
          <div style="font-size: 0.875rem; opacity: 0.8; margin-bottom: 0.5rem;">Total Samples</div>
          <div style="font-size: 2rem; font-weight: 800;">${jmeterAnalysis.totalSamples.toLocaleString()}</div>
        </div>
        <div style="background: rgba(255,255,255,0.1); padding: 1.5rem; border-radius: 12px;">
          <div style="font-size: 0.875rem; opacity: 0.8; margin-bottom: 0.5rem;">Avg Response Time</div>
          <div style="font-size: 2rem; font-weight: 800;">${Math.round(avgResponseTime)}ms</div>
        </div>
        <div style="background: rgba(255,255,255,0.1); padding: 1.5rem; border-radius: 12px;">
          <div style="font-size: 0.875rem; opacity: 0.8; margin-bottom: 0.5rem;">Error Rate</div>
          <div style="font-size: 2rem; font-weight: 800;">${errorRate.toFixed(2)}%</div>
        </div>
        <div style="background: rgba(255,255,255,0.1); padding: 1.5rem; border-radius: 12px;">
          <div style="font-size: 0.875rem; opacity: 0.8; margin-bottom: 0.5rem;">Performance Grade</div>
          <div style="font-size: 2rem; font-weight: 800;">${performanceGrade.grade}</div>
        </div>
      </div>
      
      ${options.includeTimestamp ? `
        <p style="margin-top: 2rem; opacity: 0.8;">
          📅 Generated: ${timestamp}
        </p>
      ` : ''}
    </div>
  ` : '';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>JMeter Performance Report - ${format(new Date(), 'yyyy-MM-dd')}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #374151;
            background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
            min-height: 100vh;
            padding: 2rem;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        
        .section {
            background: white;
            border-radius: 16px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            padding: 2rem;
            margin-bottom: 2rem;
            border: 1px solid #e5e7eb;
        }
        
        .section-title {
            font-size: 1.5rem;
            font-weight: 700;
            color: #1f2937;
            margin-bottom: 1.5rem;
            padding-bottom: 0.75rem;
            border-bottom: 2px solid #e5e7eb;
        }
        
        .stats-table {
            width: 100%;
            border-collapse: collapse;
            margin: 1rem 0;
        }
        
        .stats-table th {
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
            color: white;
            padding: 0.75rem;
            text-align: left;
            font-weight: 600;
            font-size: 0.875rem;
        }
        
        .stats-table td {
            padding: 0.75rem;
            border-bottom: 1px solid #f3f4f6;
            font-size: 0.875rem;
        }
        
        .stats-table tr:nth-child(even) {
            background: #f9fafb;
        }
        
        .insight-box {
            background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
            border: 1px solid #f59e0b;
            border-radius: 12px;
            padding: 1.5rem;
            margin: 1rem 0;
        }
        
        .insight-title {
            color: #92400e;
            font-weight: 600;
            font-size: 1.1rem;
            margin-bottom: 0.5rem;
        }
        
        .insight-content {
            color: #78350f;
        }
        
        .chart-container {
            background: white;
            border-radius: 12px;
            padding: 1.5rem;
            margin: 1rem 0;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            border: 1px solid #e5e7eb;
        }
        
        .chart-title {
            font-size: 1.1rem;
            font-weight: 600;
            color: #374151;
            margin-bottom: 1rem;
            text-align: center;
        }
        
        .chart-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 1.5rem;
            margin: 2rem 0;
        }
        
        .chart-svg {
            width: 100%;
            height: 250px;
            border: 1px solid #f3f4f6;
            border-radius: 8px;
            background: #fafafa;
        }
        
        .legend {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 1rem;
            margin-top: 1rem;
            font-size: 0.875rem;
        }
        
        .legend-item {
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .legend-color {
            width: 16px;
            height: 16px;
            border-radius: 4px;
        }
        
        .print-btn {
            position: fixed;
            top: 20px;
            right: 20px;
            background: #3b82f6;
            color: white;
            border: none;
            padding: 12px 20px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1000;
        }
        
        .print-btn:hover {
            background: #2563eb;
        }
        
        @media print {
            body {
                background: white;
                padding: 1rem;
            }
            
            .print-btn {
                display: none;
            }
            
            .section {
                break-inside: avoid;
                box-shadow: none;
                border: 1px solid #e5e7eb;
            }
        }
        
        @media (max-width: 768px) {
            body {
                padding: 1rem;
            }
            
            .section {
                padding: 1.5rem;
            }
            
            .stats-table {
                font-size: 0.75rem;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        ${titleSection}
        
        <!-- Performance Statistics -->
        <div class="section">
            <h2 class="section-title">📊 Performance Statistics</h2>
            <table class="stats-table">
                <thead>
                    <tr>
                        <th>Request Label</th>
                        <th>Samples</th>
                        <th>Average (ms)</th>
                        <th>Median (ms)</th>
                        <th>90% Line</th>
                        <th>95% Line</th>
                        <th>99% Line</th>
                        <th>Error Rate</th>
                        <th>Throughput</th>
                    </tr>
                </thead>
                <tbody>
                    ${jmeterAnalysis.stats.map(stat => `
                        <tr>
                            <td style="font-weight: 600;">${stat.label}</td>
                            <td>${stat.samples.toLocaleString()}</td>
                            <td>${Math.round(stat.average)}ms</td>
                            <td>${Math.round(stat.median)}ms</td>
                            <td>${Math.round(stat.p90)}ms</td>
                            <td>${Math.round(stat.p95)}ms</td>
                            <td>${Math.round(stat.p99)}ms</td>
                            <td style="color: ${stat.errorRate > 5 ? '#ef4444' : stat.errorRate > 1 ? '#f59e0b' : '#10b981'};">
                                ${stat.errorRate.toFixed(2)}%
                            </td>
                            <td>${stat.throughput.toFixed(2)}/s</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        
        <!-- Performance Insights -->
        <div class="section">
            <h2 class="section-title">🧠 Performance Insights</h2>
            
            ${errorRate > 5 ? `
                <div class="insight-box">
                    <div class="insight-title">⚠️ High Error Rate Detected</div>
                    <div class="insight-content">
                        Error rate of ${errorRate.toFixed(2)}% exceeds the recommended threshold of 5%. 
                        Consider investigating failed requests and server capacity.
                    </div>
                </div>
            ` : errorRate > 1 ? `
                <div class="insight-box">
                    <div class="insight-title">⚡ Moderate Error Rate</div>
                    <div class="insight-content">
                        Error rate of ${errorRate.toFixed(2)}% is within acceptable range but could be improved.
                    </div>
                </div>
            ` : `
                <div class="insight-box">
                    <div class="insight-title">✅ Excellent Error Rate</div>
                    <div class="insight-content">
                        Error rate of ${errorRate.toFixed(2)}% is excellent and within optimal performance standards.
                    </div>
                </div>
            `}
            
            ${avgResponseTime > 2000 ? `
                <div class="insight-box">
                    <div class="insight-title">🐌 Slow Response Times</div>
                    <div class="insight-content">
                        Average response time of ${avgResponseTime.toFixed(0)}ms is above the recommended 2000ms threshold. 
                        Consider optimizing server performance.
                    </div>
                </div>
            ` : avgResponseTime > 1000 ? `
                <div class="insight-box">
                    <div class="insight-title">⏱️ Moderate Response Times</div>
                    <div class="insight-content">
                        Average response time of ${avgResponseTime.toFixed(0)}ms is acceptable but could be optimized 
                        for better user experience.
                    </div>
                </div>
            ` : `
                <div class="insight-box">
                    <div class="insight-title">🚀 Fast Response Times</div>
                    <div class="insight-content">
                        Average response time of ${avgResponseTime.toFixed(0)}ms is excellent and provides 
                        great user experience.
                    </div>
                </div>
            `}
        </div>
        
        <!-- Performance Charts -->
        <div class="section">
            <h2 class="section-title">📈 Performance Visualizations</h2>
            
            <div class="chart-grid">
                <!-- Response Time Chart -->
                <div class="chart-container">
                    <div class="chart-title">⏱️ Response Time Over Time</div>
                    <svg class="chart-svg" viewBox="0 0 100 200">
                        <defs>
                            <linearGradient id="responseTimeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:0.8" />
                                <stop offset="100%" style="stop-color:#3b82f6;stop-opacity:0.3" />
                            </linearGradient>
                        </defs>
                        ${generateResponseTimeChart()}
                        <!-- Y-axis labels -->
                        <text x="2" y="15" font-size="3" fill="#6b7280">High</text>
                        <text x="2" y="195" font-size="3" fill="#6b7280">Low</text>
                        <!-- X-axis labels -->
                        <text x="5" y="198" font-size="3" fill="#6b7280">Start</text>
                        <text x="85" y="198" font-size="3" fill="#6b7280">End</text>
                    </svg>
                    <p style="text-align: center; color: #6b7280; font-size: 0.875rem; margin-top: 0.5rem;">
                        Average: ${Math.round(avgResponseTime)}ms | 
                        Max: ${Math.max(...jmeterAnalysis.results.map(r => r.elapsed))}ms
                    </p>
                </div>
                
                <!-- Throughput Chart -->
                <div class="chart-container">
                    <div class="chart-title">🚀 Throughput Over Time</div>
                    <svg class="chart-svg" viewBox="0 0 100 200">
                        <defs>
                            <linearGradient id="throughputGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" style="stop-color:#10b981;stop-opacity:0.8" />
                                <stop offset="100%" style="stop-color:#10b981;stop-opacity:0.3" />
                            </linearGradient>
                        </defs>
                        ${generateThroughputChart()}
                        <!-- Y-axis labels -->
                        <text x="2" y="15" font-size="3" fill="#6b7280">High</text>
                        <text x="2" y="195" font-size="3" fill="#6b7280">Low</text>
                        <!-- X-axis labels -->
                        <text x="5" y="198" font-size="3" fill="#6b7280">Start</text>
                        <text x="85" y="198" font-size="3" fill="#6b7280">End</text>
                    </svg>
                    <p style="text-align: center; color: #6b7280; font-size: 0.875rem; margin-top: 0.5rem;">
                        Average: ${(jmeterAnalysis.totalSamples / (jmeterAnalysis.testDuration / 1000)).toFixed(1)} req/s
                    </p>
                </div>
                
                <!-- Error Distribution Chart -->
                <div class="chart-container">
                    <div class="chart-title">⚠️ Error Distribution</div>
                    <svg class="chart-svg" viewBox="0 0 100 100">
                        ${generateErrorChart()}
                    </svg>
                    <p style="text-align: center; color: #6b7280; font-size: 0.875rem; margin-top: 0.5rem;">
                        Total Errors: ${jmeterAnalysis.totalErrors} (${errorRate.toFixed(2)}%)
                    </p>
                </div>
                
                <!-- Response Code Distribution -->
                <div class="chart-container">
                    <div class="chart-title">📊 Response Code Distribution</div>
                    <div style="padding: 1rem;">
                        ${(() => {
                            const codeCounts = {};
                            jmeterAnalysis.results.forEach(result => {
                                const code = result.responseCode || 'Unknown';
                                codeCounts[code] = (codeCounts[code] || 0) + 1;
                            });
                            
                            return Object.entries(codeCounts)
                                .sort(([,a], [,b]) => (b as number) - (a as number))
                                .slice(0, 5)
                                .map(([code, count]) => {
                                    const percentage = ((count as number) / jmeterAnalysis.totalSamples * 100).toFixed(1);
                                    const color = code.startsWith('2') ? '#10b981' : code.startsWith('4') ? '#f59e0b' : '#ef4444';
                                    return `
                                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid #f3f4f6;">
                                            <div style="display: flex; align-items: center; gap: 0.5rem;">
                                                <div style="width: 12px; height: 12px; background: ${color}; border-radius: 50%;"></div>
                                                <span style="font-weight: 600;">${code}</span>
                                            </div>
                                            <div style="text-align: right;">
                                                <div style="font-weight: 600;">${(count as number).toLocaleString()}</div>
                                                <div style="font-size: 0.75rem; color: #6b7280;">${percentage}%</div>
                                            </div>
                                        </div>
                                    `;
                                }).join('');
                        })()}
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Summary Statistics -->
        <div class="section">
            <h2 class="section-title">📋 Test Summary</h2>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem;">
                <div class="chart-container">
                    <h3 style="color: #374151; font-weight: 600; margin-bottom: 1rem;">⏱️ Response Time Statistics</h3>
                    <div style="space-y: 0.5rem;">
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #f3f4f6;">
                            <span>Average:</span>
                            <span style="font-weight: 600;">${Math.round(avgResponseTime)}ms</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #f3f4f6;">
                            <span>Minimum:</span>
                            <span style="font-weight: 600;">${Math.min(...jmeterAnalysis.results.map(r => r.elapsed))}ms</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #f3f4f6;">
                            <span>Maximum:</span>
                            <span style="font-weight: 600;">${Math.max(...jmeterAnalysis.results.map(r => r.elapsed))}ms</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0;">
                            <span>90th Percentile:</span>
                            <span style="font-weight: 600;">${(() => {
                                const sorted = jmeterAnalysis.results.map(r => r.elapsed).sort((a, b) => a - b);
                                return sorted[Math.floor(sorted.length * 0.9)];
                            })()}ms</span>
                        </div>
                    </div>
                </div>
                
                <div class="chart-container">
                    <h3 style="color: #374151; font-weight: 600; margin-bottom: 1rem;">🎯 Test Configuration</h3>
                    <div style="space-y: 0.5rem;">
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #f3f4f6;">
                            <span>Total Requests:</span>
                            <span style="font-weight: 600;">${jmeterAnalysis.totalSamples.toLocaleString()}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #f3f4f6;">
                            <span>Test Duration:</span>
                            <span style="font-weight: 600;">${Math.round(jmeterAnalysis.testDuration / 1000)}s</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #f3f4f6;">
                            <span>Max Concurrent Users:</span>
                            <span style="font-weight: 600;">${jmeterAnalysis.maxConcurrentUsers}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0;">
                            <span>Unique Endpoints:</span>
                            <span style="font-weight: 600;">${jmeterAnalysis.stats.length}</span>
                        </div>
                    </div>
                </div>
                
                <div class="chart-container">
                    <h3 style="color: #374151; font-weight: 600; margin-bottom: 1rem;">📊 Performance Metrics</h3>
                    <div style="space-y: 0.5rem;">
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #f3f4f6;">
                            <span>Throughput:</span>
                            <span style="font-weight: 600;">${(jmeterAnalysis.totalSamples / (jmeterAnalysis.testDuration / 1000)).toFixed(1)} req/s</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #f3f4f6;">
                            <span>Success Rate:</span>
                            <span style="font-weight: 600; color: ${100 - errorRate > 95 ? '#10b981' : 100 - errorRate > 90 ? '#f59e0b' : '#ef4444'};">
                                ${(100 - errorRate).toFixed(2)}%
                            </span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #f3f4f6;">
                            <span>Error Rate:</span>
                            <span style="font-weight: 600; color: ${errorRate < 1 ? '#10b981' : errorRate < 5 ? '#f59e0b' : '#ef4444'};">
                                ${errorRate.toFixed(2)}%
                            </span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0;">
                            <span>Performance Grade:</span>
                            <span style="font-weight: 600; color: ${performanceGrade.color};">
                                ${performanceGrade.grade}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="section" style="text-align: center; background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);">
            <p style="color: #64748b; font-weight: 600;">
                🚀 JMeter Performance Report
            </p>
            <p style="color: #94a3b8; font-size: 0.875rem; margin-top: 0.5rem;">
                Generated by Performance Analysis Tool • ${timestamp}
            </p>
        </div>
    </div>
    
    <button class="print-btn" onclick="window.print()">🖨️ Print Report</button>
    
    <script>
        // Add scroll to top functionality
        const scrollBtn = document.createElement('button');
        scrollBtn.innerHTML = '↑';
        scrollBtn.style.cssText = 'position: fixed; bottom: 20px; right: 20px; background: #6b7280; color: white; border: none; width: 50px; height: 50px; border-radius: 50%; cursor: pointer; font-size: 20px; font-weight: bold; box-shadow: 0 4px 12px rgba(0,0,0,0.2); z-index: 1000; display: none;';
        scrollBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
        document.body.appendChild(scrollBtn);
        
        window.addEventListener('scroll', () => {
            scrollBtn.style.display = window.scrollY > 300 ? 'block' : 'none';
        });
    </script>
</body>
</html>`;
};

export const exportSimpleHTMLReport = async (
  jmeterAnalysis: JMeterAnalysis,
  options: SimpleHTMLExportOptions = {}
): Promise<void> => {
  try {
    const {
      filename = `jmeter-performance-report-${format(new Date(), 'yyyy-MM-dd_HH-mm-ss')}.html`,
      includeTitle = true,
      includeTimestamp = true
    } = options;

    // Show loading message
    showToast('🔄 Generating HTML report...', 'success');

    // Generate HTML content
    const htmlContent = generateSimpleHTMLReport(jmeterAnalysis, {
      filename,
      includeTitle,
      includeTimestamp
    });

    // Create and download file
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);

    // Show success message
    showToast('✅ HTML report exported successfully!', 'success');

  } catch (error) {
    console.error('HTML export error:', error);
    showToast('❌ Failed to export HTML report', 'error');
    throw error;
  }
};