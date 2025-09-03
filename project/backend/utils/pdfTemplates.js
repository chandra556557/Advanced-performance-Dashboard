/**
 * PDF Report Templates
 * Provides HTML templates for different types of PDF reports
 */

// Base CSS styles for all PDF reports
const baseStyles = `
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      background: #fff;
    }
    
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      text-align: center;
      margin-bottom: 30px;
    }
    
    .header h1 {
      font-size: 28px;
      margin-bottom: 10px;
      font-weight: 300;
    }
    
    .header .subtitle {
      font-size: 16px;
      opacity: 0.9;
    }
    
    .container {
      max-width: 800px;
      margin: 0 auto;
      padding: 0 20px;
    }
    
    .section {
      margin-bottom: 40px;
      page-break-inside: avoid;
    }
    
    .section-title {
      font-size: 20px;
      color: #2c3e50;
      border-bottom: 2px solid #3498db;
      padding-bottom: 10px;
      margin-bottom: 20px;
    }
    
    .metric-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    
    .metric-card {
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      padding: 20px;
      text-align: center;
    }
    
    .metric-value {
      font-size: 24px;
      font-weight: bold;
      color: #2c3e50;
      margin-bottom: 5px;
    }
    
    .metric-label {
      font-size: 14px;
      color: #6c757d;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .chart-container {
      margin: 20px 0;
      text-align: center;
      page-break-inside: avoid;
    }
    
    .chart-title {
      font-size: 16px;
      color: #2c3e50;
      margin-bottom: 10px;
    }
    
    .chart-placeholder {
      background: #f8f9fa;
      border: 2px dashed #dee2e6;
      border-radius: 8px;
      padding: 40px;
      color: #6c757d;
      font-style: italic;
    }
    
    .chart-image {
      max-width: 100%;
      height: auto;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      margin: 10px 0;
    }
    
    .insights-list {
      list-style: none;
      padding: 0;
    }
    
    .insights-list li {
      background: #e8f4fd;
      border-left: 4px solid #3498db;
      padding: 15px;
      margin-bottom: 10px;
      border-radius: 0 4px 4px 0;
    }
    
    .alert {
      padding: 15px;
      border-radius: 4px;
      margin-bottom: 20px;
    }
    
    .alert-success {
      background: #d4edda;
      border: 1px solid #c3e6cb;
      color: #155724;
    }
    
    .alert-warning {
      background: #fff3cd;
      border: 1px solid #ffeaa7;
      color: #856404;
    }
    
    .alert-danger {
      background: #f8d7da;
      border: 1px solid #f5c6cb;
      color: #721c24;
    }
    
    .footer {
      margin-top: 50px;
      padding-top: 20px;
      border-top: 1px solid #dee2e6;
      text-align: center;
      color: #6c757d;
      font-size: 12px;
    }
    
    .timestamp {
      color: #6c757d;
      font-size: 12px;
      text-align: right;
      margin-bottom: 20px;
    }
    
    .summary-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    
    .summary-table th,
    .summary-table td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #dee2e6;
    }
    
    .summary-table th {
      background: #f8f9fa;
      font-weight: 600;
      color: #2c3e50;
    }
    
    .summary-table tr:hover {
      background: #f8f9fa;
    }
    
    @media print {
      .section {
        page-break-inside: avoid;
      }
      
      .chart-container {
        page-break-inside: avoid;
      }
    }
  </style>
`;

// AI Dashboard Report Template
function generateAIDashboardTemplate(data) {
  const {
    title = 'AI Dashboard Report',
    summary = {},
    aiAnalysis = {},
    performanceMetrics = {},
    logAnalysis = {},
    predictions = {},
    charts = [],
    chartImages = {},
    timestamp = new Date().toISOString()
  } = data;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      ${baseStyles}
    </head>
    <body>
      <div class="header">
        <h1>${title}</h1>
        <div class="subtitle">AI-Powered Performance Analysis Report</div>
      </div>
      
      <div class="container">
        <div class="timestamp">
          Generated on: ${new Date(timestamp).toLocaleString()}
        </div>
        
        <!-- Executive Summary -->
        <div class="section">
          <h2 class="section-title">Executive Summary</h2>
          <div class="metric-grid">
            <div class="metric-card">
              <div class="metric-value">${summary.totalRequests || 'N/A'}</div>
              <div class="metric-label">Total Requests</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${summary.avgResponseTime || 'N/A'}ms</div>
              <div class="metric-label">Avg Response Time</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${summary.errorRate || 'N/A'}%</div>
              <div class="metric-label">Error Rate</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${summary.throughput || 'N/A'}/sec</div>
              <div class="metric-label">Throughput</div>
            </div>
          </div>
        </div>
        
        <!-- AI Analysis -->
        <div class="section">
          <h2 class="section-title">AI Analysis & Insights</h2>
          ${aiAnalysis.overallHealth ? `
            <div class="alert alert-${aiAnalysis.overallHealth === 'Good' ? 'success' : aiAnalysis.overallHealth === 'Warning' ? 'warning' : 'danger'}">
              <strong>System Health:</strong> ${aiAnalysis.overallHealth}
            </div>
          ` : ''}
          
          ${aiAnalysis.insights && aiAnalysis.insights.length > 0 ? `
            <ul class="insights-list">
              ${aiAnalysis.insights.map(insight => `<li>${insight}</li>`).join('')}
            </ul>
          ` : '<p>No AI insights available for this report.</p>'}
        </div>
        
        <!-- Performance Metrics -->
        <div class="section">
          <h2 class="section-title">Performance Metrics</h2>
          <table class="summary-table">
            <thead>
              <tr>
                <th>Metric</th>
                <th>Value</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Response Time (95th percentile)</td>
                <td>${performanceMetrics.p95ResponseTime || 'N/A'}ms</td>
                <td>${performanceMetrics.p95ResponseTime && performanceMetrics.p95ResponseTime < 1000 ? '✅ Good' : '⚠️ Needs Attention'}</td>
              </tr>
              <tr>
                <td>CPU Utilization</td>
                <td>${performanceMetrics.cpuUtilization || 'N/A'}%</td>
                <td>${performanceMetrics.cpuUtilization && performanceMetrics.cpuUtilization < 80 ? '✅ Good' : '⚠️ High'}</td>
              </tr>
              <tr>
                <td>Memory Usage</td>
                <td>${performanceMetrics.memoryUsage || 'N/A'}%</td>
                <td>${performanceMetrics.memoryUsage && performanceMetrics.memoryUsage < 85 ? '✅ Good' : '⚠️ High'}</td>
              </tr>
              <tr>
                <td>Active Connections</td>
                <td>${performanceMetrics.activeConnections || 'N/A'}</td>
                <td>📊 Monitoring</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Log Analysis -->
        <div class="section">
          <h2 class="section-title">Log Analysis</h2>
          <div class="metric-grid">
            <div class="metric-card">
              <div class="metric-value">${logAnalysis.totalLogs || 'N/A'}</div>
              <div class="metric-label">Total Log Entries</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${logAnalysis.errorLogs || 'N/A'}</div>
              <div class="metric-label">Error Logs</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${logAnalysis.warningLogs || 'N/A'}</div>
              <div class="metric-label">Warning Logs</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${logAnalysis.criticalIssues || 'N/A'}</div>
              <div class="metric-label">Critical Issues</div>
            </div>
          </div>
        </div>
        
        <!-- Predictions -->
        <div class="section">
          <h2 class="section-title">AI Predictions & Recommendations</h2>
          ${predictions.forecast ? `
            <div class="alert alert-info">
              <strong>Performance Forecast:</strong> ${predictions.forecast}
            </div>
          ` : ''}
          
          ${predictions.recommendations && predictions.recommendations.length > 0 ? `
            <h3>Recommendations:</h3>
            <ul class="insights-list">
              ${predictions.recommendations.map(rec => `<li>${rec}</li>`).join('')}
            </ul>
          ` : ''}
        </div>
        
        <!-- Charts Section -->
        ${charts && charts.length > 0 ? `
          <div class="section">
            <h2 class="section-title">Performance Charts</h2>
            ${charts.map(chart => `
              <div class="chart-container">
                <div class="chart-title">${chart.title || 'Performance Chart'}</div>
                ${chart.image ? `<img src="${chart.image}" alt="${chart.title}" class="chart-image">` : `
                  <div class="chart-placeholder">
                    Chart: ${chart.title || 'Performance Visualization'}<br>
                    <small>Chart data will be embedded here</small>
                  </div>
                `}
              </div>
            `).join('')}
          </div>
        ` : ''}
        
        <div class="footer">
          <p>This report was generated automatically by the AI-powered JMeter Dashboard</p>
          <p>For questions or support, please contact your system administrator</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Log Analysis Report Template
function generateLogAnalysisTemplate(data) {
  const {
    title = 'Log Analysis Report',
    timeRange = {},
    summary = {},
    errorAnalysis = {},
    patterns = [],
    recommendations = [],
    chartImages = {},
    timestamp = new Date().toISOString()
  } = data;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      ${baseStyles}
    </head>
    <body>
      <div class="header">
        <h1>${title}</h1>
        <div class="subtitle">Comprehensive Log Analysis & Error Detection</div>
      </div>
      
      <div class="container">
        <div class="timestamp">
          Generated on: ${new Date(timestamp).toLocaleString()}
        </div>
        
        <!-- Time Range -->
        <div class="section">
          <h2 class="section-title">Analysis Period</h2>
          <p><strong>From:</strong> ${timeRange.start || 'N/A'}</p>
          <p><strong>To:</strong> ${timeRange.end || 'N/A'}</p>
          <p><strong>Duration:</strong> ${timeRange.duration || 'N/A'}</p>
        </div>
        
        <!-- Summary -->
        <div class="section">
          <h2 class="section-title">Log Summary</h2>
          <div class="metric-grid">
            <div class="metric-card">
              <div class="metric-value">${summary.totalEntries || 'N/A'}</div>
              <div class="metric-label">Total Log Entries</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${summary.errorCount || 'N/A'}</div>
              <div class="metric-label">Error Entries</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${summary.warningCount || 'N/A'}</div>
              <div class="metric-label">Warning Entries</div>
            </div>
            <div class="metric-card">
              <div class="metric-value">${summary.uniqueErrors || 'N/A'}</div>
              <div class="metric-label">Unique Errors</div>
            </div>
          </div>
        </div>
        
        <!-- Error Analysis -->
        <div class="section">
          <h2 class="section-title">Error Analysis</h2>
          ${errorAnalysis.topErrors && errorAnalysis.topErrors.length > 0 ? `
            <table class="summary-table">
              <thead>
                <tr>
                  <th>Error Type</th>
                  <th>Count</th>
                  <th>Percentage</th>
                  <th>Severity</th>
                </tr>
              </thead>
              <tbody>
                ${errorAnalysis.topErrors.map(error => `
                  <tr>
                    <td>${error.type || 'Unknown'}</td>
                    <td>${error.count || 0}</td>
                    <td>${error.percentage || 0}%</td>
                    <td>${error.severity || 'Medium'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : '<p>No error analysis data available.</p>'}
        </div>
        
        <!-- Patterns -->
        <div class="section">
          <h2 class="section-title">Detected Patterns</h2>
          ${patterns && patterns.length > 0 ? `
            <ul class="insights-list">
              ${patterns.map(pattern => `<li>${pattern}</li>`).join('')}
            </ul>
          ` : '<p>No significant patterns detected in the logs.</p>'}
        </div>
        
        <!-- Recommendations -->
        <div class="section">
          <h2 class="section-title">Recommendations</h2>
          ${recommendations && recommendations.length > 0 ? `
            <ul class="insights-list">
              ${recommendations.map(rec => `<li>${rec}</li>`).join('')}
            </ul>
          ` : '<p>No specific recommendations at this time.</p>'}
        </div>
        
        <div class="footer">
          <p>This log analysis report was generated automatically</p>
          <p>For detailed investigation, please review the full log files</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Custom Report Template
function generateCustomTemplate(data) {
  const {
    title = 'Custom Report',
    sections = {},
    charts = [],
    chartImages = {},
    timestamp = new Date().toISOString()
  } = data;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      ${baseStyles}
    </head>
    <body>
      <div class="header">
        <h1>${title}</h1>
        <div class="subtitle">Custom Performance Analysis Report</div>
      </div>
      
      <div class="container">
        <div class="timestamp">
          Generated on: ${new Date(timestamp).toLocaleString()}
        </div>
        
        ${sections.map((sectionData, index) => `
          <div class="section">
            <h2 class="section-title">${sectionData.title || `Section ${index + 1}`}</h2>
            ${sectionData.content ? `<div>${sectionData.content}</div>` : ''}
            ${sectionData.metrics ? `
              <div class="metric-grid">
                ${Object.entries(sectionData.metrics).map(([key, value]) => `
                  <div class="metric-card">
                    <div class="metric-value">${value}</div>
                    <div class="metric-label">${key}</div>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `).join('')}
        
        ${charts && charts.length > 0 ? `
          <div class="section">
            <h2 class="section-title">Charts & Visualizations</h2>
            ${charts.map(chart => `
              <div class="chart-container">
                <div class="chart-title">${chart.title || 'Chart'}</div>
                ${chart.image ? `<img src="${chart.image}" alt="${chart.title}" class="chart-image">` : `
                  <div class="chart-placeholder">
                    ${chart.title || 'Chart Placeholder'}
                  </div>
                `}
              </div>
            `).join('')}
          </div>
        ` : ''}
        
        <div class="footer">
          <p>Custom report generated by JMeter Dashboard</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

module.exports = {
  generateAIDashboardTemplate,
  generateLogAnalysisTemplate,
  generateCustomTemplate,
  baseStyles
};