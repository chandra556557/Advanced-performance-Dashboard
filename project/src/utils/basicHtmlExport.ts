import { JMeterAnalysis } from '../types';
import { format } from 'date-fns';
import { PerformanceFormatter } from './numberFormatter';

export interface BasicHTMLExportOptions {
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

export const exportBasicHTMLReport = async (
  jmeterAnalysis: JMeterAnalysis,
  options: BasicHTMLExportOptions = {}
): Promise<void> => {
  try {
    const {
      filename = `jmeter-report-${format(new Date(), 'yyyy-MM-dd_HH-mm-ss')}.html`,
      includeTitle = true,
      includeTimestamp = true
    } = options;

    showToast('🔄 Generating HTML report...', 'success');

    const timestamp = new Date().toLocaleString();
    const errorRate = (jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100;
    const avgResponseTime = jmeterAnalysis.averageResponseTime;
    
    // Simple performance grade calculation
    let performanceGrade = 'C';
    let gradeColor = '#ef4444';
    if (errorRate < 1 && avgResponseTime < 1000) {
      performanceGrade = 'A+';
      gradeColor = '#10b981';
    } else if (errorRate < 5 && avgResponseTime < 2000) {
      performanceGrade = 'B';
      gradeColor = '#f59e0b';
    }

    // Calculate basic statistics
    const responseTimes = jmeterAnalysis.results.map(r => r.elapsed);
    const minResponseTime = Math.min(...responseTimes);
    const maxResponseTime = Math.max(...responseTimes);
    const sortedTimes = responseTimes.sort((a, b) => a - b);
    const p90ResponseTime = sortedTimes[Math.floor(sortedTimes.length * 0.9)];
    const throughput = (jmeterAnalysis.totalSamples / (jmeterAnalysis.testDuration / 1000)).toFixed(1);

    // Count response codes
    const responseCodes = {};
    jmeterAnalysis.results.forEach(result => {
      const code = result.responseCode || 'Unknown';
      responseCodes[code] = (responseCodes[code] || 0) + 1;
    });

    // Count errors by type
    const errorCounts = {};
    jmeterAnalysis.results.forEach(result => {
      if (!result.success) {
        const code = result.responseCode || 'Unknown';
        errorCounts[code] = (errorCounts[code] || 0) + 1;
      }
    });

    const htmlContent = `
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
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin: 1rem 0;
        }
        
        .stat-card {
            background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            padding: 1.5rem;
            text-align: center;
        }
        
        .stat-value {
            font-size: 2rem;
            font-weight: 800;
            margin: 0.5rem 0;
        }
        
        .stat-label {
            color: #6b7280;
            font-size: 0.875rem;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.05em;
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
        
        .chart-placeholder {
            background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
            border: 2px dashed #d1d5db;
            border-radius: 12px;
            padding: 3rem;
            text-align: center;
            color: #6b7280;
            margin: 1rem 0;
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
        ${includeTitle ? `
        <div class="section" style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; text-align: center;">
            <h1 style="font-size: 2.5rem; font-weight: 800; margin: 0 0 1rem 0;">
                📊 JMeter Performance Report
            </h1>
            <p style="font-size: 1.1rem; margin: 0 0 2rem 0; opacity: 0.9;">
                Comprehensive Performance Analysis
            </p>
            
            <div class="stats-grid">
                <div class="stat-card" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white;">
                    <div class="stat-label" style="color: rgba(255,255,255,0.8);">Total Samples</div>
                    <div class="stat-value">${PerformanceFormatter.largeNumber(jmeterAnalysis.totalSamples)}</div>
                </div>
                <div class="stat-card" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white;">
                    <div class="stat-label" style="color: rgba(255,255,255,0.8);">Avg Response Time</div>
                    <div class="stat-value">${PerformanceFormatter.responseTime(avgResponseTime)}</div>
                </div>
                <div class="stat-card" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white;">
                    <div class="stat-label" style="color: rgba(255,255,255,0.8);">Error Rate</div>
                    <div class="stat-value">${PerformanceFormatter.percentage(errorRate)}</div>
                </div>
                <div class="stat-card" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white;">
                    <div class="stat-label" style="color: rgba(255,255,255,0.8);">Performance Grade</div>
                    <div class="stat-value">${performanceGrade}</div>
                </div>
            </div>
            
            ${includeTimestamp ? `
                <p style="margin-top: 2rem; opacity: 0.8;">
                    📅 Generated: ${timestamp}
                </p>
            ` : ''}
        </div>
        ` : ''}
        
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
                            <td>${PerformanceFormatter.largeNumber(stat.samples)}</td>
                            <td>${PerformanceFormatter.responseTime(stat.average)}</td>
                            <td>${PerformanceFormatter.responseTime(stat.median)}</td>
                            <td>${PerformanceFormatter.responseTime(stat.p90)}</td>
                            <td>${PerformanceFormatter.responseTime(stat.p95)}</td>
                            <td>${PerformanceFormatter.responseTime(stat.p99)}</td>
                            <td style="color: ${stat.errorRate > 5 ? '#ef4444' : stat.errorRate > 1 ? '#f59e0b' : '#10b981'};">
                                ${PerformanceFormatter.percentage(stat.errorRate)}
                            </td>
                            <td>${PerformanceFormatter.throughput(stat.throughput)}</td>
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
                        Error rate of ${PerformanceFormatter.percentage(errorRate)} exceeds the recommended threshold of 5%. 
                        Consider investigating failed requests and server capacity.
                    </div>
                </div>
            ` : errorRate > 1 ? `
                <div class="insight-box">
                    <div class="insight-title">⚡ Moderate Error Rate</div>
                    <div class="insight-content">
                        Error rate of ${PerformanceFormatter.percentage(errorRate)} is within acceptable range but could be improved.
                    </div>
                </div>
            ` : `
                <div class="insight-box">
                    <div class="insight-title">✅ Excellent Error Rate</div>
                    <div class="insight-content">
                        Error rate of ${PerformanceFormatter.percentage(errorRate)} is excellent and within optimal performance standards.
                    </div>
                </div>
            `}
            
            ${avgResponseTime > 2000 ? `
                <div class="insight-box">
                    <div class="insight-title">🐌 Slow Response Times</div>
                    <div class="insight-content">
                        Average response time of ${PerformanceFormatter.responseTime(avgResponseTime)} is above the recommended 2000ms threshold. 
                        Consider optimizing server performance.
                    </div>
                </div>
            ` : avgResponseTime > 1000 ? `
                <div class="insight-box">
                    <div class="insight-title">⏱️ Moderate Response Times</div>
                    <div class="insight-content">
                        Average response time of ${PerformanceFormatter.responseTime(avgResponseTime)} is acceptable but could be optimized 
                        for better user experience.
                    </div>
                </div>
            ` : `
                <div class="insight-box">
                    <div class="insight-title">🚀 Fast Response Times</div>
                    <div class="insight-content">
                        Average response time of ${PerformanceFormatter.responseTime(avgResponseTime)} is excellent and provides 
                        great user experience.
                    </div>
                </div>
            `}
        </div>
        
        <!-- Performance Charts Placeholder -->
        <div class="section">
            <h2 class="section-title">📈 Performance Visualizations</h2>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem;">
                <div class="chart-placeholder">
                    <h3 style="margin-bottom: 1rem;">⏱️ Response Time Trend</h3>
                    <p>Average: ${Math.round(avgResponseTime)}ms</p>
                    <p>Range: ${minResponseTime}ms - ${maxResponseTime}ms</p>
                    <p>90th Percentile: ${p90ResponseTime}ms</p>
                </div>
                
                <div class="chart-placeholder">
                    <h3 style="margin-bottom: 1rem;">🚀 Throughput Analysis</h3>
                    <p>Average Throughput: ${throughput} req/s</p>
                    <p>Total Requests: ${jmeterAnalysis.totalSamples.toLocaleString()}</p>
                    <p>Test Duration: ${Math.round(jmeterAnalysis.testDuration / 1000)}s</p>
                </div>
                
                <div class="chart-placeholder">
                    <h3 style="margin-bottom: 1rem;">📊 Response Codes</h3>
                    ${Object.entries(responseCodes).slice(0, 3).map(([code, count]) => 
                        `<p>${code}: ${count} (${((count as number) / jmeterAnalysis.totalSamples * 100).toFixed(1)}%)</p>`
                    ).join('')}
                </div>
                
                <div class="chart-placeholder">
                    <h3 style="margin-bottom: 1rem;">⚠️ Error Summary</h3>
                    <p>Total Errors: ${jmeterAnalysis.totalErrors}</p>
                    <p>Error Rate: ${errorRate.toFixed(2)}%</p>
                    <p>Success Rate: ${(100 - errorRate).toFixed(2)}%</p>
                </div>
            </div>
        </div>
        
        <!-- Summary Statistics -->
        <div class="section">
            <h2 class="section-title">📋 Test Summary</h2>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem;">
                <div style="background: #f9fafb; border-radius: 12px; padding: 1.5rem;">
                    <h3 style="color: #374151; font-weight: 600; margin-bottom: 1rem;">⏱️ Response Time Statistics</h3>
                    <div style="space-y: 0.5rem;">
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #e5e7eb;">
                            <span>Average:</span>
                            <span style="font-weight: 600;">${Math.round(avgResponseTime)}ms</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #e5e7eb;">
                            <span>Minimum:</span>
                            <span style="font-weight: 600;">${minResponseTime}ms</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #e5e7eb;">
                            <span>Maximum:</span>
                            <span style="font-weight: 600;">${maxResponseTime}ms</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0;">
                            <span>90th Percentile:</span>
                            <span style="font-weight: 600;">${p90ResponseTime}ms</span>
                        </div>
                    </div>
                </div>
                
                <div style="background: #f9fafb; border-radius: 12px; padding: 1.5rem;">
                    <h3 style="color: #374151; font-weight: 600; margin-bottom: 1rem;">🎯 Test Configuration</h3>
                    <div style="space-y: 0.5rem;">
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #e5e7eb;">
                            <span>Total Requests:</span>
                            <span style="font-weight: 600;">${jmeterAnalysis.totalSamples.toLocaleString()}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #e5e7eb;">
                            <span>Test Duration:</span>
                            <span style="font-weight: 600;">${Math.round(jmeterAnalysis.testDuration / 1000)}s</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #e5e7eb;">
                            <span>Max Concurrent Users:</span>
                            <span style="font-weight: 600;">${jmeterAnalysis.maxConcurrentUsers}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0;">
                            <span>Unique Endpoints:</span>
                            <span style="font-weight: 600;">${jmeterAnalysis.stats.length}</span>
                        </div>
                    </div>
                </div>
                
                <div style="background: #f9fafb; border-radius: 12px; padding: 1.5rem;">
                    <h3 style="color: #374151; font-weight: 600; margin-bottom: 1rem;">📊 Performance Metrics</h3>
                    <div style="space-y: 0.5rem;">
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #e5e7eb;">
                            <span>Throughput:</span>
                            <span style="font-weight: 600;">${throughput} req/s</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #e5e7eb;">
                            <span>Success Rate:</span>
                            <span style="font-weight: 600; color: ${100 - errorRate > 95 ? '#10b981' : 100 - errorRate > 90 ? '#f59e0b' : '#ef4444'};">
                                ${(100 - errorRate).toFixed(2)}%
                            </span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #e5e7eb;">
                            <span>Error Rate:</span>
                            <span style="font-weight: 600; color: ${errorRate < 1 ? '#10b981' : errorRate < 5 ? '#f59e0b' : '#ef4444'};">
                                ${errorRate.toFixed(2)}%
                            </span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0;">
                            <span>Performance Grade:</span>
                            <span style="font-weight: 600; color: ${gradeColor};">
                                ${performanceGrade}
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

    showToast('✅ HTML report exported successfully!', 'success');

  } catch (error) {
    console.error('HTML export error:', error);
    showToast('❌ Failed to export HTML report', 'error');
    throw error;
  }
};