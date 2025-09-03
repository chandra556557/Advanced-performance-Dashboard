import { JMeterAnalysis } from '../types';

// Demo function to show what the comprehensive HTML export will generate
export const generateHTMLExportDemo = (jmeterAnalysis: JMeterAnalysis): string => {
  const timestamp = new Date().toLocaleString();
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>JMeter Comprehensive Dashboard Report - Demo</title>
    <style>
        @import url('https://cdn.tailwindcss.com');
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
        
        .comprehensive-dashboard {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #374151;
            background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
            min-height: 100vh;
        }
        
        .dashboard-section {
            margin-bottom: 3rem;
            background: white;
            border-radius: 16px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            padding: 2rem;
            border: 1px solid #e5e7eb;
        }
        
        .section-header {
            border-bottom: 2px solid #e5e7eb;
            padding-bottom: 1rem;
            margin-bottom: 2rem;
        }
        
        .section-title {
            font-size: 1.75rem;
            font-weight: 700;
            color: #1f2937;
            margin: 0;
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1.5rem;
            margin: 2rem 0;
        }
        
        .stat-card {
            background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            padding: 1.5rem;
            text-align: center;
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }
        
        .stat-value {
            font-size: 2.25rem;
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
        
        .data-table {
            width: 100%;
            border-collapse: collapse;
            margin: 1.5rem 0;
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }
        
        .data-table th {
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
            color: white;
            padding: 1rem;
            text-align: left;
            font-weight: 600;
            font-size: 0.875rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        
        .data-table td {
            padding: 0.875rem 1rem;
            border-bottom: 1px solid #f3f4f6;
            font-size: 0.875rem;
        }
        
        .data-table tr:nth-child(even) {
            background: #f9fafb;
        }
        
        .insight-card {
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
            line-height: 1.6;
        }
    </style>
</head>
<body class="comprehensive-dashboard">
    <div class="container mx-auto px-4 py-8 max-w-7xl">
        <!-- Title Section -->
        <div class="dashboard-section" style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; text-align: center;">
            <h1 style="font-size: 3rem; font-weight: 800; margin: 0 0 1rem 0; background: linear-gradient(135deg, #ffffff 0%, #e0f2fe 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                📊 JMeter Performance Dashboard Report
            </h1>
            <p style="font-size: 1.25rem; margin: 0 0 2rem 0; opacity: 0.9;">
                Comprehensive Performance Analysis & Insights
            </p>
            
            <div class="stats-grid" style="margin-top: 2rem;">
                <div class="stat-card" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white;">
                    <div class="stat-label" style="color: rgba(255,255,255,0.8);">Total Samples</div>
                    <div class="stat-value">${jmeterAnalysis.totalSamples.toLocaleString()}</div>
                </div>
                <div class="stat-card" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white;">
                    <div class="stat-label" style="color: rgba(255,255,255,0.8);">Avg Response Time</div>
                    <div class="stat-value">${Math.round(jmeterAnalysis.averageResponseTime)}ms</div>
                </div>
                <div class="stat-card" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white;">
                    <div class="stat-label" style="color: rgba(255,255,255,0.8);">Error Rate</div>
                    <div class="stat-value">${((jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100).toFixed(2)}%</div>
                </div>
                <div class="stat-card" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white;">
                    <div class="stat-label" style="color: rgba(255,255,255,0.8);">Test Duration</div>
                    <div class="stat-value">${Math.round(jmeterAnalysis.testDuration / 1000)}s</div>
                </div>
                <div class="stat-card" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white;">
                    <div class="stat-label" style="color: rgba(255,255,255,0.8);">Max Concurrent Users</div>
                    <div class="stat-value">${jmeterAnalysis.maxConcurrentUsers}</div>
                </div>
                <div class="stat-card" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white;">
                    <div class="stat-label" style="color: rgba(255,255,255,0.8);">Throughput</div>
                    <div class="stat-value">${(jmeterAnalysis.totalSamples / (jmeterAnalysis.testDuration / 1000)).toFixed(1)}/s</div>
                </div>
            </div>
            
            <p style="margin-top: 2rem; opacity: 0.8; font-size: 0.95rem;">
                📅 Generated on: ${timestamp}
            </p>
        </div>
        
        <!-- Performance Statistics Section -->
        <div class="dashboard-section">
            <div class="section-header">
                <h2 class="section-title">📊 Performance Statistics</h2>
            </div>
            
            <table class="data-table">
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
                    ${jmeterAnalysis.stats.slice(0, 10).map(stat => `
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
        
        <!-- Performance Insights Section -->
        <div class="dashboard-section">
            <div class="section-header">
                <h2 class="section-title">🧠 Performance Insights & Recommendations</h2>
            </div>
            
            ${(() => {
                const errorRate = (jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100;
                const avgResponseTime = jmeterAnalysis.averageResponseTime;
                
                let insights = [];
                
                if (errorRate > 5) {
                    insights.push({
                        title: '⚠️ High Error Rate Detected',
                        content: `Error rate of ${errorRate.toFixed(2)}% exceeds the recommended threshold of 5%. Consider investigating failed requests and server capacity.`
                    });
                } else if (errorRate > 1) {
                    insights.push({
                        title: '⚡ Moderate Error Rate',
                        content: `Error rate of ${errorRate.toFixed(2)}% is within acceptable range but could be improved.`
                    });
                } else {
                    insights.push({
                        title: '✅ Excellent Error Rate',
                        content: `Error rate of ${errorRate.toFixed(2)}% is excellent and within optimal performance standards.`
                    });
                }
                
                if (avgResponseTime > 2000) {
                    insights.push({
                        title: '🐌 Slow Response Times',
                        content: `Average response time of ${avgResponseTime.toFixed(0)}ms is above the recommended 2000ms threshold. Consider optimizing server performance.`
                    });
                } else if (avgResponseTime > 1000) {
                    insights.push({
                        title: '⏱️ Moderate Response Times',
                        content: `Average response time of ${avgResponseTime.toFixed(0)}ms is acceptable but could be optimized for better user experience.`
                    });
                } else {
                    insights.push({
                        title: '🚀 Fast Response Times',
                        content: `Average response time of ${avgResponseTime.toFixed(0)}ms is excellent and provides great user experience.`
                    });
                }
                
                return insights.map(insight => `
                    <div class="insight-card">
                        <div class="insight-title">${insight.title}</div>
                        <div class="insight-content">${insight.content}</div>
                    </div>
                `).join('');
            })()}
            
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-label">Performance Score</div>
                    <div class="stat-value" style="color: ${(() => {
                        const errorRate = (jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100;
                        const avgResponseTime = jmeterAnalysis.averageResponseTime;
                        return errorRate < 1 && avgResponseTime < 1000 ? '#10b981' : errorRate < 5 && avgResponseTime < 2000 ? '#f59e0b' : '#ef4444';
                    })()};">
                        ${(() => {
                            const errorRate = (jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100;
                            const avgResponseTime = jmeterAnalysis.averageResponseTime;
                            return errorRate < 1 && avgResponseTime < 1000 ? 'A+' : errorRate < 5 && avgResponseTime < 2000 ? 'B' : 'C';
                        })()}
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Reliability</div>
                    <div class="stat-value" style="color: ${(() => {
                        const errorRate = (jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100;
                        return errorRate < 1 ? '#10b981' : errorRate < 5 ? '#f59e0b' : '#ef4444';
                    })()};">
                        ${(() => {
                            const errorRate = (jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100;
                            return errorRate < 1 ? 'Excellent' : errorRate < 5 ? 'Good' : 'Poor';
                        })()}
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Test Coverage</div>
                    <div class="stat-value" style="color: #3b82f6;">
                        ${jmeterAnalysis.stats.length} Endpoints
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Raw Data Sample Section -->
        <div class="dashboard-section">
            <div class="section-header">
                <h2 class="section-title">📊 Raw Data Sample</h2>
                <p style="color: #6b7280; font-size: 0.95rem; margin-top: 0.5rem;">
                    Sample of raw test data (first 10 records out of ${jmeterAnalysis.totalSamples.toLocaleString()} total)
                </p>
            </div>
            
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Timestamp</th>
                        <th>Label</th>
                        <th>Response Time (ms)</th>
                        <th>Response Code</th>
                        <th>Success</th>
                        <th>Bytes</th>
                        <th>Thread Name</th>
                    </tr>
                </thead>
                <tbody>
                    ${jmeterAnalysis.results.slice(0, 10).map(result => `
                        <tr>
                            <td>${new Date(result.timeStamp).toLocaleString()}</td>
                            <td>${result.label}</td>
                            <td>${result.elapsed}</td>
                            <td style="color: ${result.responseCode.startsWith('2') ? '#10b981' : '#ef4444'};">
                                ${result.responseCode}
                            </td>
                            <td>${result.success ? '✅' : '❌'}</td>
                            <td>${result.bytes?.toLocaleString() || 'N/A'}</td>
                            <td style="font-size: 0.75rem;">${result.threadName}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            
            ${jmeterAnalysis.totalSamples > 10 ? `
                <div class="insight-card">
                    <div class="insight-title">📝 Note</div>
                    <div class="insight-content">
                        This table shows only the first 10 records. The complete dataset contains ${jmeterAnalysis.totalSamples.toLocaleString()} samples.
                    </div>
                </div>
            ` : ''}
        </div>
        
        <!-- Footer -->
        <div class="dashboard-section" style="text-align: center; background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); border: 2px solid #e2e8f0;">
            <p style="margin: 0; color: #64748b; font-weight: 600;">
                🚀 JMeter Comprehensive Dashboard Report
            </p>
            <p style="margin: 0.5rem 0 0 0; color: #94a3b8; font-size: 0.875rem;">
                Generated by Advanced Performance Analysis Tool • Export Date: ${timestamp}
            </p>
        </div>
    </div>
    
    <script>
        // Add comprehensive interactivity for exported HTML
        document.addEventListener('DOMContentLoaded', function() {
            // Add print functionality
            const printBtn = document.createElement('button');
            printBtn.innerHTML = '🖨️ Print Report';
            printBtn.className = 'fixed top-4 right-4 bg-blue-600 text-white px-6 py-3 rounded-xl shadow-lg hover:bg-blue-700 transition-all duration-200 z-50 font-semibold';
            printBtn.onclick = () => window.print();
            document.body.appendChild(printBtn);
            
            // Add scroll-to-top functionality
            const scrollBtn = document.createElement('button');
            scrollBtn.innerHTML = '↑';
            scrollBtn.className = 'fixed bottom-4 right-4 bg-gray-600 text-white w-14 h-14 rounded-full shadow-lg hover:bg-gray-700 transition-all duration-200 z-50 text-xl font-bold';
            scrollBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
            document.body.appendChild(scrollBtn);
            
            // Show/hide scroll button based on scroll position
            window.addEventListener('scroll', () => {
                scrollBtn.style.display = window.scrollY > 300 ? 'block' : 'none';
            });
        });
    </script>
</body>
</html>`;
};

// Function to download the demo HTML
export const downloadHTMLDemo = (jmeterAnalysis: JMeterAnalysis): void => {
  const htmlContent = generateHTMLExportDemo(jmeterAnalysis);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `jmeter-dashboard-demo-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};