import { JMeterAnalysis } from '../types';
import { calculatePerformanceScore, detectBottlenecks } from './performanceScoring';

interface ChartDataPoint {
  name: string;
  value: number;
  timestamp?: number;
  [key: string]: any;
}

interface HTMLExportOptions {
  includeCharts: boolean;
  includeRawData: boolean;
  includeRecommendations: boolean;
  chartWidth?: number;
  chartHeight?: number;
  theme?: 'light' | 'dark';
  title?: string;
}

/**
 * Enhanced HTML Export with all charts and interactive features
 */
export const exportToEnhancedHTML = (analysis: JMeterAnalysis, options: HTMLExportOptions = {}) => {
  const {
    includeCharts = true,
    includeRawData = false,
    includeRecommendations = true,
    chartWidth = 800,
    chartHeight = 400,
    theme = 'light',
    title = 'JMeter Performance Analysis Report'
  } = options;

  const performanceScore = calculatePerformanceScore(analysis);
  const bottlenecks = detectBottlenecks(analysis);
  const timestamp = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  // Prepare chart data
  const responseTimeChartData = prepareResponseTimeData(analysis);
  const throughputChartData = prepareThroughputData(analysis);
  const errorChartData = prepareErrorData(analysis);
  const labelDistributionData = prepareLabelDistributionData(analysis);
  const timeSeriesData = prepareTimeSeriesData(analysis);

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/date-fns@2.29.3/index.min.js"></script>
    <style>
        ${getEnhancedCSS(theme)}
    </style>
</head>
<body class="${theme}">
    <div class="container">
        <!-- Header -->
        <header class="header">
            <div class="header-content">
                <h1 class="title">${title}</h1>
                <div class="meta-info">
                    <div class="date">Generated: ${timestamp}</div>
                    <div class="grade grade-${performanceScore.grade.toLowerCase()}">
                        Performance Grade: ${performanceScore.grade} (${performanceScore.overall}/100)
                    </div>
                </div>
            </div>
        </header>

        <!-- Executive Summary -->
        <section class="section">
            <h2 class="section-title">📊 Executive Summary</h2>
            <div class="summary-grid">
                <div class="metric-card">
                    <div class="metric-value">${analysis.totalSamples.toLocaleString()}</div>
                    <div class="metric-label">Total Samples</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${Math.round(analysis.averageResponseTime)}ms</div>
                    <div class="metric-label">Avg Response Time</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${analysis.maxConcurrentUsers}</div>
                    <div class="metric-label">Peak Users</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${((analysis.totalErrors / analysis.totalSamples) * 100).toFixed(2)}%</div>
                    <div class="metric-label">Error Rate</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${Math.round(analysis.testDuration / 1000)}s</div>
                    <div class="metric-label">Test Duration</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${Math.max(...analysis.throughputData.map(d => d.throughput)).toFixed(1)}</div>
                    <div class="metric-label">Peak Throughput/sec</div>
                </div>
            </div>
        </section>

        <!-- Performance Scores -->
        <section class="section">
            <h2 class="section-title">🎯 Performance Scores</h2>
            <div class="score-grid">
                ${generateScoreCards(performanceScore)}
            </div>
        </section>

        ${includeCharts ? generateChartsSection(responseTimeChartData, throughputChartData, errorChartData, labelDistributionData, timeSeriesData, chartWidth, chartHeight) : ''}

        <!-- Detailed Statistics -->
        <section class="section">
            <h2 class="section-title">📈 Request Statistics</h2>
            <div class="table-container">
                <table class="stats-table">
                    <thead>
                        <tr>
                            <th>Request Label</th>
                            <th>Samples</th>
                            <th>Average</th>
                            <th>Median</th>
                            <th>90%</th>
                            <th>95%</th>
                            <th>99%</th>
                            <th>Min</th>
                            <th>Max</th>
                            <th>Error%</th>
                            <th>Throughput</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${analysis.stats && analysis.stats.length > 0 ? analysis.stats.map(stat => `
                            <tr>
                                <td class="label-cell">${stat.label}</td>
                                <td>${stat.samples.toLocaleString()}</td>
                                <td>${Math.round(stat.average)}ms</td>
                                <td>${Math.round(stat.median)}ms</td>
                                <td>${Math.round(stat.percentile90)}ms</td>
                                <td>${Math.round(stat.percentile95)}ms</td>
                                <td>${Math.round(stat.percentile99)}ms</td>
                                <td>${Math.round(stat.min)}ms</td>
                                <td>${Math.round(stat.max)}ms</td>
                                <td class="error-cell ${stat.errorRate > 5 ? 'high-error' : ''}">${stat.errorRate.toFixed(2)}%</td>
                                <td>${stat.throughput.toFixed(2)}/sec</td>
                            </tr>
                        `).join('') : '<tr><td colspan="11">No statistics available</td></tr>'}
                    </tbody>
                </table>
            </div>
        </section>

        ${includeRecommendations ? generateRecommendationsSection(bottlenecks, performanceScore) : ''}

        ${analysis.errorAnalysis && analysis.errorAnalysis.errorsByType && analysis.errorAnalysis.errorsByType.length > 0 ? generateErrorAnalysisSection(analysis) : ''}

        ${includeRawData ? generateRawDataSection(analysis) : ''}

        <!-- Footer -->
        <footer class="footer">
            <p>Generated by JMeter Enhanced Dashboard - ${timestamp}</p>
            <p>Total Processing Time: ${Math.round(analysis.testDuration / 1000)} seconds | 
               Samples Processed: ${analysis.totalSamples.toLocaleString()}</p>
        </footer>
    </div>

    ${includeCharts ? generateChartsJavaScript(responseTimeChartData, throughputChartData, errorChartData, labelDistributionData, timeSeriesData) : ''}
</body>
</html>`;

  // Download the HTML file
  downloadHTMLFile(html, `jmeter-enhanced-report-${new Date().toISOString().slice(0, 10)}.html`);
};

const prepareResponseTimeData = (analysis: JMeterAnalysis): ChartDataPoint[] => {
  if (!analysis.stats || analysis.stats.length === 0) {
    return [];
  }
  return analysis.stats.map(stat => ({
    name: stat.label.length > 20 ? stat.label.substring(0, 20) + '...' : stat.label,
    average: Math.round(stat.average),
    median: Math.round(stat.median),
    p90: Math.round(stat.percentile90),
    p95: Math.round(stat.percentile95),
    p99: Math.round(stat.percentile99),
    value: Math.round(stat.average)
  }));
};

const prepareThroughputData = (analysis: JMeterAnalysis): ChartDataPoint[] => {
  if (!analysis.throughputData || analysis.throughputData.length === 0) {
    return [];
  }
  return analysis.throughputData.map((data, index) => ({
    name: new Date(data.timestamp).toLocaleTimeString(),
    throughput: data.throughput,
    value: data.throughput,
    timestamp: data.timestamp
  }));
};

const prepareErrorData = (analysis: JMeterAnalysis): ChartDataPoint[] => {
  if (!analysis.errorAnalysis || !analysis.errorAnalysis.errorsByType || analysis.errorAnalysis.errorsByType.length === 0) {
    return [];
  }
  return analysis.errorAnalysis.errorsByType.map(error => ({
    name: error.errorType.length > 30 ? error.errorType.substring(0, 30) + '...' : error.errorType,
    count: error.count,
    percentage: error.percentage,
    value: error.count
  }));
};

const prepareLabelDistributionData = (analysis: JMeterAnalysis): ChartDataPoint[] => {
  if (!analysis.stats || analysis.stats.length === 0) {
    return [];
  }
  return analysis.stats.map(stat => ({
    name: stat.label.length > 15 ? stat.label.substring(0, 15) + '...' : stat.label,
    samples: stat.samples,
    errors: Math.round(stat.samples * stat.errorRate / 100),
    value: stat.samples
  }));
};

const prepareTimeSeriesData = (analysis: JMeterAnalysis): ChartDataPoint[] => {
  if (!analysis.timeSeriesData || analysis.timeSeriesData.length === 0) {
    return [];
  }
  return analysis.timeSeriesData.map(data => ({
    name: new Date(data.timestamp).toLocaleTimeString(),
    responseTime: Math.round(data.responseTime),
    activeThreads: data.activeThreads,
    sampleCount: data.sampleCount,
    errorCount: data.errorCount,
    timestamp: data.timestamp,
    value: Math.round(data.responseTime)
  }));
};

const generateScoreCards = (performanceScore: any): string => {
  const scores = [
    { label: 'Response Time', score: performanceScore.responseTime, icon: '⚡' },
    { label: 'Throughput', score: performanceScore.throughput, icon: '🚀' },
    { label: 'Error Rate', score: performanceScore.errorRate, icon: '🎯' },
    { label: 'Stability', score: performanceScore.stability, icon: '🛡️' },
    { label: 'Scalability', score: performanceScore.scalability, icon: '📈' }
  ];

  return scores.map(item => `
    <div class="score-card">
      <div class="score-icon">${item.icon}</div>
      <div class="score-content">
        <div class="score-value">${item.score}/100</div>
        <div class="score-label">${item.label}</div>
      </div>
      <div class="score-bar">
        <div class="score-fill" style="width: ${item.score}%; background-color: ${getScoreColor(item.score)}"></div>
      </div>
    </div>
  `).join('');
};

const generateChartsSection = (responseTimeData: any[], throughputData: any[], errorData: any[], labelData: any[], timeSeriesData: any[], width: number, height: number): string => {
  return `
    <section class="section">
      <h2 class="section-title">📊 Performance Charts</h2>
      
      <div class="charts-grid">
        <div class="chart-container">
          <h3 class="chart-title">Response Time Analysis</h3>
          <canvas id="responseTimeChart" width="${width}" height="${height}"></canvas>
        </div>
        
        <div class="chart-container">
          <h3 class="chart-title">Throughput Over Time</h3>
          <canvas id="throughputChart" width="${width}" height="${height}"></canvas>
        </div>
        
        ${errorData.length > 0 ? `
        <div class="chart-container">
          <h3 class="chart-title">Error Distribution</h3>
          <canvas id="errorChart" width="${width}" height="${height}"></canvas>
        </div>` : ''}
        
        <div class="chart-container">
          <h3 class="chart-title">Request Distribution</h3>
          <canvas id="labelChart" width="${width}" height="${height}"></canvas>
        </div>
        
        <div class="chart-container full-width">
          <h3 class="chart-title">Performance Over Time</h3>
          <canvas id="timeSeriesChart" width="${width * 1.5}" height="${height}"></canvas>
        </div>
      </div>
    </section>
  `;
};

const generateRecommendationsSection = (bottlenecks: any[], performanceScore: any): string => {
  return `
    <section class="section">
      <h2 class="section-title">💡 Performance Recommendations</h2>
      
      ${bottlenecks.length > 0 ? `
      <div class="bottlenecks-section">
        <h3 class="subsection-title">🚨 Identified Bottlenecks</h3>
        <div class="bottlenecks-grid">
          ${bottlenecks.map(bottleneck => `
            <div class="bottleneck-card severity-${bottleneck.severity}">
              <div class="bottleneck-header">
                <span class="severity-badge">${bottleneck.severity.toUpperCase()}</span>
                <span class="bottleneck-type">${bottleneck.type}</span>
              </div>
              <div class="bottleneck-description">${bottleneck.description}</div>
              <div class="bottleneck-impact">Impact: ${bottleneck.impact}</div>
              <div class="bottleneck-recommendation">
                <strong>Recommendation:</strong> ${bottleneck.recommendation}
              </div>
            </div>
          `).join('')}
        </div>
      </div>` : ''}
      
      <div class="recommendations-section">
        <h3 class="subsection-title">✨ Optimization Suggestions</h3>
        <div class="recommendations-list">
          ${performanceScore.recommendations.map((rec: string) => `
            <div class="recommendation-item">
              <span class="recommendation-icon">→</span>
              <span class="recommendation-text">${rec}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
};

const generateErrorAnalysisSection = (analysis: JMeterAnalysis): string => {
  return `
    <section class="section">
      <h2 class="section-title">⚠️ Error Analysis</h2>
      <div class="error-summary">
        <div class="error-stats">
          <div class="error-stat">
            <span class="error-value">${analysis.totalErrors}</span>
            <span class="error-label">Total Errors</span>
          </div>
          <div class="error-stat">
            <span class="error-value">${((analysis.totalErrors / analysis.totalSamples) * 100).toFixed(2)}%</span>
            <span class="error-label">Error Rate</span>
          </div>
        </div>
        
        <div class="error-types">
          <h3 class="subsection-title">Error Types</h3>
          <div class="error-list">
            ${analysis.errorAnalysis.errorsByType.map(error => `
              <div class="error-item">
                <div class="error-type">${error.errorType}</div>
                <div class="error-details">
                  <span class="error-count">${error.count} occurrences</span>
                  <span class="error-percentage">(${error.percentage.toFixed(2)}%)</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </section>
  `;
};

const generateRawDataSection = (analysis: JMeterAnalysis): string => {
  const sampleData = analysis.results.slice(0, 100); // Show first 100 samples
  return `
    <section class="section">
      <h2 class="section-title">📋 Raw Data Sample (First 100 records)</h2>
      <div class="table-container">
        <table class="raw-data-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Label</th>
              <th>Response Time</th>
              <th>Status</th>
              <th>Bytes</th>
              <th>Thread Group</th>
            </tr>
          </thead>
          <tbody>
            ${sampleData.map(result => `
              <tr>
                <td>${new Date(result.timestamp).toLocaleString()}</td>
                <td class="label-cell">${result.label}</td>
                <td>${result.responseTime}ms</td>
                <td class="status-cell ${result.success ? 'success' : 'error'}">${result.success ? 'Success' : 'Error'}</td>
                <td>${result.bytes}</td>
                <td>${result.threadName}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        ${analysis.results.length > 100 ? `<p class="note">Showing 100 of ${analysis.results.length} total records</p>` : ''}
      </div>
    </section>
  `;
};

const getScoreColor = (score: number): string => {
  if (score >= 80) return '#10b981'; // green
  if (score >= 60) return '#f59e0b'; // yellow
  if (score >= 40) return '#f97316'; // orange
  return '#ef4444'; // red
};

const generateChartsJavaScript = (responseTimeData: any[], throughputData: any[], errorData: any[], labelData: any[], timeSeriesData: any[]): string => {
  return `
    <script>
      // Wait for DOM to be ready
      document.addEventListener('DOMContentLoaded', function() {
        // Response Time Chart
        const responseTimeCtx = document.getElementById('responseTimeChart');
        if (responseTimeCtx) {
          new Chart(responseTimeCtx, {
            type: 'bar',
            data: {
              labels: ${JSON.stringify(responseTimeData.map(d => d.name))},
              datasets: [{
                label: 'Average Response Time (ms)',
                data: ${JSON.stringify(responseTimeData.map(d => d.average))},
                backgroundColor: 'rgba(59, 130, 246, 0.8)',
                borderColor: 'rgba(59, 130, 246, 1)',
                borderWidth: 1
              }, {
                label: '95th Percentile (ms)',
                data: ${JSON.stringify(responseTimeData.map(d => d.p95))},
                backgroundColor: 'rgba(239, 68, 68, 0.8)',
                borderColor: 'rgba(239, 68, 68, 1)',
                borderWidth: 1
              }]
            },
            options: {
              responsive: true,
              scales: {
                y: { beginAtZero: true }
              }
            }
          });
        }

        // Throughput Chart
        const throughputCtx = document.getElementById('throughputChart');
        if (throughputCtx) {
          new Chart(throughputCtx, {
            type: 'line',
            data: {
              labels: ${JSON.stringify(throughputData.map(d => d.name))},
              datasets: [{
                label: 'Throughput (req/sec)',
                data: ${JSON.stringify(throughputData.map(d => d.throughput))},
                borderColor: 'rgba(16, 185, 129, 1)',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.1,
                fill: true
              }]
            },
            options: {
              responsive: true,
              scales: {
                y: { beginAtZero: true }
              }
            }
          });
        }

        ${errorData.length > 0 ? `
        // Error Chart
        const errorCtx = document.getElementById('errorChart');
        if (errorCtx) {
          new Chart(errorCtx, {
            type: 'doughnut',
            data: {
              labels: ${JSON.stringify(errorData.map(d => d.name))},
              datasets: [{
                data: ${JSON.stringify(errorData.map(d => d.count))},
                backgroundColor: [
                  'rgba(239, 68, 68, 0.8)',
                  'rgba(245, 158, 11, 0.8)',
                  'rgba(59, 130, 246, 0.8)',
                  'rgba(16, 185, 129, 0.8)',
                  'rgba(139, 92, 246, 0.8)'
                ]
              }]
            },
            options: {
              responsive: true,
              plugins: {
                legend: { position: 'bottom' }
              }
            }
          });
        }` : ''}

        // Label Distribution Chart
        const labelCtx = document.getElementById('labelChart');
        if (labelCtx) {
          new Chart(labelCtx, {
            type: 'pie',
            data: {
              labels: ${JSON.stringify(labelData.map(d => d.name))},
              datasets: [{
                data: ${JSON.stringify(labelData.map(d => d.samples))},
                backgroundColor: [
                  'rgba(59, 130, 246, 0.8)',
                  'rgba(16, 185, 129, 0.8)',
                  'rgba(245, 158, 11, 0.8)',
                  'rgba(239, 68, 68, 0.8)',
                  'rgba(139, 92, 246, 0.8)',
                  'rgba(236, 72, 153, 0.8)'
                ]
              }]
            },
            options: {
              responsive: true,
              plugins: {
                legend: { position: 'bottom' }
              }
            }
          });
        }

        // Time Series Chart
        const timeSeriesCtx = document.getElementById('timeSeriesChart');
        if (timeSeriesCtx) {
          new Chart(timeSeriesCtx, {
            type: 'line',
            data: {
              labels: ${JSON.stringify(timeSeriesData.map(d => d.name))},
              datasets: [{
                label: 'Response Time (ms)',
                data: ${JSON.stringify(timeSeriesData.map(d => d.responseTime))},
                borderColor: 'rgba(59, 130, 246, 1)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                yAxisID: 'y'
              }, {
                label: 'Active Threads',
                data: ${JSON.stringify(timeSeriesData.map(d => d.activeThreads))},
                borderColor: 'rgba(16, 185, 129, 1)',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                yAxisID: 'y1'
              }]
            },
            options: {
              responsive: true,
              scales: {
                y: {
                  type: 'linear',
                  display: true,
                  position: 'left',
                },
                y1: {
                  type: 'linear',
                  display: true,
                  position: 'right',
                  grid: {
                    drawOnChartArea: false,
                  },
                }
              }
            }
          });
        }
      });
    </script>
  `;
};

const getEnhancedCSS = (theme: string): string => {
  return `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: ${theme === 'dark' ? '#e5e7eb' : '#374151'};
      background: ${theme === 'dark' ? '#1f2937' : '#f9fafb'};
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .header {
      background: ${theme === 'dark' ? '#374151' : '#ffffff'};
      border-radius: 12px;
      padding: 30px;
      margin-bottom: 30px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .title {
      font-size: 2.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 10px;
    }

    .meta-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 15px;
    }

    .date {
      color: ${theme === 'dark' ? '#9ca3af' : '#6b7280'};
      font-size: 1.1rem;
    }

    .grade {
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 1.1rem;
    }

    .grade-a { background: #dcfce7; color: #166534; }
    .grade-b { background: #fef3c7; color: #92400e; }
    .grade-c { background: #fed7aa; color: #9a3412; }
    .grade-d { background: #fecaca; color: #991b1b; }

    .section {
      background: ${theme === 'dark' ? '#374151' : '#ffffff'};
      border-radius: 12px;
      padding: 30px;
      margin-bottom: 30px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .section-title {
      font-size: 1.8rem;
      font-weight: 600;
      margin-bottom: 25px;
      color: ${theme === 'dark' ? '#f3f4f6' : '#1f2937'};
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
    }

    .metric-card {
      background: ${theme === 'dark' ? '#4b5563' : '#f8fafc'};
      border-radius: 8px;
      padding: 20px;
      text-align: center;
      border: 2px solid transparent;
      transition: all 0.3s ease;
    }

    .metric-card:hover {
      border-color: #3b82f6;
      transform: translateY(-2px);
    }

    .metric-value {
      font-size: 2rem;
      font-weight: 700;
      color: #3b82f6;
      margin-bottom: 8px;
    }

    .metric-label {
      color: ${theme === 'dark' ? '#d1d5db' : '#6b7280'};
      font-weight: 500;
    }

    .score-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }

    .score-card {
      background: ${theme === 'dark' ? '#4b5563' : '#f8fafc'};
      border-radius: 8px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .score-icon {
      font-size: 2rem;
    }

    .score-content {
      flex: 1;
    }

    .score-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #3b82f6;
    }

    .score-label {
      color: ${theme === 'dark' ? '#d1d5db' : '#6b7280'};
      font-weight: 500;
    }

    .score-bar {
      width: 60px;
      height: 8px;
      background: ${theme === 'dark' ? '#6b7280' : '#e5e7eb'};
      border-radius: 4px;
      overflow: hidden;
    }

    .score-fill {
      height: 100%;
      transition: width 0.3s ease;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 30px;
    }

    .chart-container {
      background: ${theme === 'dark' ? '#4b5563' : '#f8fafc'};
      border-radius: 8px;
      padding: 20px;
    }

    .chart-container.full-width {
      grid-column: 1 / -1;
    }

    .chart-title {
      font-size: 1.2rem;
      font-weight: 600;
      margin-bottom: 15px;
      color: ${theme === 'dark' ? '#f3f4f6' : '#374151'};
    }

    .table-container {
      overflow-x: auto;
    }

    .stats-table, .raw-data-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 15px;
    }

    .stats-table th, .stats-table td,
    .raw-data-table th, .raw-data-table td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid ${theme === 'dark' ? '#4b5563' : '#e5e7eb'};
    }

    .stats-table th, .raw-data-table th {
      background: ${theme === 'dark' ? '#4b5563' : '#f3f4f6'};
      font-weight: 600;
    }

    .label-cell {
      font-weight: 500;
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .error-cell.high-error {
      background: #fecaca;
      color: #991b1b;
      font-weight: 600;
    }

    .status-cell.success {
      color: #059669;
      font-weight: 600;
    }

    .status-cell.error {
      color: #dc2626;
      font-weight: 600;
    }

    .bottlenecks-grid {
      display: grid;
      gap: 20px;
    }

    .bottleneck-card {
      border-radius: 8px;
      padding: 20px;
      border-left: 4px solid;
    }

    .bottleneck-card.severity-critical {
      background: #fef2f2;
      border-color: #dc2626;
    }

    .bottleneck-card.severity-high {
      background: #fff7ed;
      border-color: #ea580c;
    }

    .bottleneck-card.severity-medium {
      background: #fefce8;
      border-color: #ca8a04;
    }

    .bottleneck-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;
    }

    .severity-badge {
      background: #dc2626;
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .recommendations-list {
      display: grid;
      gap: 15px;
    }

    .recommendation-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 15px;
      background: ${theme === 'dark' ? '#4b5563' : '#f0f9ff'};
      border-radius: 8px;
      border-left: 4px solid #3b82f6;
    }

    .recommendation-icon {
      color: #3b82f6;
      font-weight: bold;
      margin-top: 2px;
    }

    .footer {
      text-align: center;
      padding: 30px;
      color: ${theme === 'dark' ? '#9ca3af' : '#6b7280'};
      border-top: 1px solid ${theme === 'dark' ? '#4b5563' : '#e5e7eb'};
      margin-top: 30px;
    }

    .note {
      font-style: italic;
      color: ${theme === 'dark' ? '#9ca3af' : '#6b7280'};
      margin-top: 10px;
    }

    @media (max-width: 768px) {
      .container {
        padding: 15px;
      }
      
      .section {
        padding: 20px;
      }
      
      .charts-grid {
        grid-template-columns: 1fr;
      }
      
      .summary-grid, .score-grid {
        grid-template-columns: 1fr;
      }
    }

    /* Recommendations Section */
    .bottlenecks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin: 20px 0;
    }

    .bottleneck-card {
      background: ${theme === 'dark' ? '#374151' : '#ffffff'};
      border-radius: 8px;
      padding: 20px;
      border-left: 4px solid #ef4444;
    }

    .bottleneck-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
    }

    .severity-badge {
      background: #ef4444;
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .recommendations-list {
      display: grid;
      gap: 15px;
    }

    .recommendation-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 15px;
      background: ${theme === 'dark' ? '#374151' : '#ffffff'};
      border-radius: 8px;
    }

    /* Error Analysis Section */
    .error-types-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
      margin: 20px 0;
    }

    .error-type-card {
      background: ${theme === 'dark' ? '#374151' : '#ffffff'};
      border-radius: 8px;
      padding: 15px;
      border-left: 4px solid #f59e0b;
    }

    /* Raw Data Section */
    .raw-data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
    }

    .raw-data-table th,
    .raw-data-table td {
      padding: 8px 12px;
      text-align: left;
      border-bottom: 1px solid ${theme === 'dark' ? '#4b5563' : '#e5e7eb'};
    }

    .success {
      color: #10b981;
      font-weight: 600;
    }

    .error {
      color: #ef4444;
      font-weight: 600;
    }

    @media print {
      body {
        background: white;
        color: black;
      }
      
      .section {
        break-inside: avoid;
        page-break-inside: avoid;
      }
    }
  `;
};



const downloadHTMLFile = (content: string, filename: string): void => {
  const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};