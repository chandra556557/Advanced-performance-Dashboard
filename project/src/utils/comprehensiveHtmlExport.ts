import { JMeterAnalysis } from '../types';
import { format } from 'date-fns';

export interface ComprehensiveHTMLExportOptions {
  filename?: string;
  includeTitle?: boolean;
  includeTimestamp?: boolean;
  includeStyles?: boolean;
  includeCharts?: boolean;
  includeRawData?: boolean;
  includeInsights?: boolean;
  theme?: 'light' | 'dark' | 'auto';
  sections?: string[];
}

interface LoadingToast {
  element: HTMLElement;
  updateText: (text: string) => void;
  updateProgress: (current: number, total: number) => void;
  remove: () => void;
}

const createLoadingToast = (): LoadingToast => {
  const loadingToast = document.createElement('div');
  loadingToast.id = 'comprehensive-html-export-loading';
  loadingToast.innerHTML = `
    <div style="position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; padding: 24px 32px; border-radius: 20px; z-index: 10000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-shadow: 0 25px 50px rgba(0,0,0,0.4); min-width: 400px; backdrop-filter: blur(20px);">
      <div style="display: flex; align-items: center; gap: 20px;">
        <div style="width: 32px; height: 32px; border: 4px solid rgba(255,255,255,0.3); border-top: 4px solid white; border-radius: 50%; animation: spin 1s linear infinite;"></div>
        <div style="flex: 1;">
          <div style="font-weight: 800; font-size: 18px; margin-bottom: 6px;">📊 Comprehensive HTML Export</div>
          <div id="loading-text" style="font-size: 14px; opacity: 0.9; margin-bottom: 12px;">Initializing comprehensive dashboard export...</div>
          <div style="background: rgba(255,255,255,0.2); border-radius: 10px; height: 8px; overflow: hidden;">
            <div id="progress-bar" style="background: linear-gradient(90deg, #ffffff 0%, #f0f9ff 100%); height: 100%; width: 0%; transition: width 0.4s ease; border-radius: 10px; box-shadow: 0 0 10px rgba(255,255,255,0.5);"></div>
          </div>
          <div id="progress-text" style="font-size: 12px; opacity: 0.8; margin-top: 6px;">0 of 0 sections processed</div>
        </div>
      </div>
    </div>
    <style>
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    </style>
  `;
  document.body.appendChild(loadingToast);

  return {
    element: loadingToast,
    updateText: (text: string) => {
      const textElement = document.getElementById('loading-text');
      if (textElement) {
        textElement.textContent = text;
      }
    },
    updateProgress: (current: number, total: number) => {
      const progressBar = document.getElementById('progress-bar');
      const progressText = document.getElementById('progress-text');
      
      if (progressBar && progressText) {
        const percentage = total > 0 ? (current / total) * 100 : 0;
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `${current} of ${total} sections processed`;
      }
    },
    remove: () => {
      if (document.body.contains(loadingToast)) {
        document.body.removeChild(loadingToast);
      }
    }
  };
};

const showToast = (message: string, type: 'success' | 'error' = 'success') => {
  const toast = document.createElement('div');
  const bgColor = type === 'success' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
  const icon = type === 'success' ? '✅' : '❌';
  
  toast.innerHTML = `
    <div style="position: fixed; top: 20px; right: 20px; background: ${bgColor}; color: white; padding: 20px 28px; border-radius: 16px; z-index: 10000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-shadow: 0 20px 40px rgba(0,0,0,0.3); display: flex; align-items: center; gap: 16px; max-width: 450px;">
      <span style="font-size: 20px; font-weight: bold;">${icon}</span>
      <span style="font-weight: 600; font-size: 15px;">${message}</span>
    </div>
  `;
  
  document.body.appendChild(toast);
  setTimeout(() => {
    if (document.body.contains(toast)) {
      document.body.removeChild(toast);
    }
  }, type === 'error' ? 6000 : 4000);
};

const getAllDashboardSections = () => {
  return [
    {
      name: 'Dashboard Header',
      selector: '[data-section="header"], .bg-white.rounded-xl.shadow-lg:first-of-type',
      required: true,
      description: 'Main dashboard header with test information'
    },
    {
      name: 'Overview Cards',
      selector: '[data-section="overview"], .grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-4',
      required: true,
      description: 'Key performance metrics overview cards'
    },
    {
      name: 'Aggregate Data Analysis',
      selector: '[data-section="aggregate-analysis"]',
      required: false,
      description: 'Detailed aggregate data analysis and statistics'
    },
    {
      name: 'Performance Statistics',
      selector: '[data-section="aggregate-stats"]',
      required: false,
      description: 'Comprehensive performance statistics table'
    },
    {
      name: 'Response Time Analysis',
      selector: '[data-section="response-time"]',
      required: false,
      description: 'Response time charts and analysis'
    },
    {
      name: 'Throughput Analysis',
      selector: '[data-section="throughput"]',
      required: false,
      description: 'Throughput patterns and trends'
    },
    {
      name: 'Request Statistics',
      selector: '[data-section="statistics"]',
      required: false,
      description: 'Detailed request statistics and metrics'
    },
    {
      name: 'Error Analysis',
      selector: '[data-section="errors"]',
      required: false,
      description: 'Error patterns and failure analysis'
    },
    {
      name: 'Performance Insights',
      selector: '[data-section="insights"]',
      required: false,
      description: 'AI-powered performance insights and recommendations'
    },
    {
      name: 'Charts and Visualizations',
      selector: '.recharts-wrapper, canvas, svg',
      required: false,
      description: 'All charts and data visualizations'
    }
  ];
};

const extractComprehensiveStyles = (): string => {
  let styles = '';
  
  // Extract all CSS from stylesheets
  for (let i = 0; i < document.styleSheets.length; i++) {
    try {
      const styleSheet = document.styleSheets[i];
      if (styleSheet.cssRules) {
        for (let j = 0; j < styleSheet.cssRules.length; j++) {
          styles += styleSheet.cssRules[j].cssText + '\n';
        }
      }
    } catch (e) {
      console.warn('Could not access stylesheet:', e);
    }
  }
  
  // Add comprehensive styling for exported HTML
  styles += `
    @import url('https://cdn.tailwindcss.com');
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
    
    /* Comprehensive styles for exported HTML */
    .comprehensive-dashboard {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #374151;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      min-height: 100vh;
    }
    
    .dashboard-section {
      margin-bottom: 3rem;
      break-inside: avoid;
      page-break-inside: avoid;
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
    
    .section-description {
      color: #6b7280;
      font-size: 0.95rem;
      margin-top: 0.5rem;
      font-weight: 400;
    }
    
    .exported-chart {
      max-width: 100%;
      height: auto;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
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
    
    .data-table tr:hover {
      background: #f3f4f6;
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
    
    @media print {
      .comprehensive-dashboard {
        background: white !important;
        font-size: 12px;
      }
      
      .dashboard-section {
        break-inside: avoid;
        page-break-inside: avoid;
        margin-bottom: 2rem;
        box-shadow: none;
        border: 1px solid #e5e7eb;
      }
      
      .section-title {
        font-size: 1.5rem;
      }
      
      .exported-chart {
        max-height: 400px;
      }
      
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    
    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }
      
      .dashboard-section {
        padding: 1.5rem;
        margin-bottom: 2rem;
      }
      
      .section-title {
        font-size: 1.5rem;
      }
    }
  `;
  
  return styles;
};

const expandAllDashboardSections = async (): Promise<void> => {
  const expandButtons = document.querySelectorAll('[data-section] .cursor-pointer, [data-section] button, .cursor-pointer');
  
  for (const button of expandButtons) {
    const htmlButton = button as HTMLElement;
    
    // Check if section is collapsed
    const chevronDown = htmlButton.querySelector('[data-lucide="chevron-down"], .lucide-chevron-down');
    const chevronRight = htmlButton.querySelector('[data-lucide="chevron-right"], .lucide-chevron-right');
    const ariaExpanded = htmlButton.getAttribute('aria-expanded');
    
    const isCollapsed = chevronDown || chevronRight || ariaExpanded === 'false';
    
    if (isCollapsed) {
      htmlButton.click();
      // Wait for expansion animation
      await new Promise(resolve => setTimeout(resolve, 600));
    }
  }
  
  // Additional wait for all content to load
  await new Promise(resolve => setTimeout(resolve, 1000));
};

const captureChartAsDataURL = async (chartElement: Element): Promise<string | null> => {
  try {
    // Try to find SVG elements (Recharts)
    const svgElement = chartElement.querySelector('svg');
    if (svgElement) {
      const svgData = new XMLSerializer().serializeToString(svgElement);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          canvas.width = svgElement.clientWidth || 800;
          canvas.height = svgElement.clientHeight || 400;
          
          if (ctx) {
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/png', 0.95));
          } else {
            resolve(null);
          }
          
          URL.revokeObjectURL(svgUrl);
        };
        img.onerror = () => resolve(null);
        img.src = svgUrl;
      });
    }
    
    // Try to find Canvas elements
    const canvasElement = chartElement.querySelector('canvas');
    if (canvasElement) {
      return canvasElement.toDataURL('image/png', 0.95);
    }
    
    return null;
  } catch (error) {
    console.warn('Could not capture chart:', error);
    return null;
  }
};

const processSectionContent = async (sectionElement: Element, sectionName: string): Promise<string> => {
  const clonedSection = sectionElement.cloneNode(true) as Element;
  
  // Process charts in the cloned section
  const chartContainers = clonedSection.querySelectorAll('.recharts-wrapper, canvas, svg');
  
  for (let i = 0; i < chartContainers.length; i++) {
    const chartContainer = chartContainers[i];
    const originalCharts = sectionElement.querySelectorAll('.recharts-wrapper, canvas, svg');
    const originalChart = originalCharts[i];
    
    if (originalChart) {
      const chartDataURL = await captureChartAsDataURL(originalChart);
      if (chartDataURL) {
        const img = document.createElement('img');
        img.src = chartDataURL;
        img.className = 'exported-chart';
        img.style.maxWidth = '100%';
        img.style.height = 'auto';
        img.style.borderRadius = '12px';
        img.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
        
        chartContainer.parentNode?.replaceChild(img, chartContainer);
      }
    }
  }
  
  // Clean up the content
  const cleanedHTML = clonedSection.outerHTML
    .replace(/data-\w+="[^"]*"/g, '') // Remove data attributes
    .replace(/class="[^"]*"/g, (match) => {
      // Keep essential classes
      const essentialClasses = ['bg-white', 'rounded', 'shadow', 'p-', 'm-', 'text-', 'font-', 'grid', 'flex'];
      const classes = match.match(/class="([^"]*)"/)?.[1]?.split(' ') || [];
      const filteredClasses = classes.filter(cls => 
        essentialClasses.some(essential => cls.startsWith(essential))
      );
      return filteredClasses.length > 0 ? `class="${filteredClasses.join(' ')}"` : '';
    });
  
  return cleanedHTML;
};

const generateRawDataSection = (jmeterAnalysis: JMeterAnalysis): string => {
  const sampleData = jmeterAnalysis.results.slice(0, 100); // First 100 samples
  
  return `
    <div class="dashboard-section">
      <div class="section-header">
        <h2 class="section-title">
          📊 Raw Data Sample
        </h2>
        <p class="section-description">
          Sample of raw test data (first 100 records out of ${jmeterAnalysis.totalSamples.toLocaleString()} total)
        </p>
      </div>
      
      <div style="overflow-x: auto;">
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
            ${sampleData.map(result => `
              <tr>
                <td>${format(new Date(result.timeStamp), 'yyyy-MM-dd HH:mm:ss')}</td>
                <td>${result.label}</td>
                <td>${result.elapsed}</td>
                <td>${result.responseCode}</td>
                <td>${result.success ? '✅' : '❌'}</td>
                <td>${result.bytes?.toLocaleString() || 'N/A'}</td>
                <td>${result.threadName}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      
      ${jmeterAnalysis.totalSamples > 100 ? `
        <div class="insight-card">
          <div class="insight-title">📝 Note</div>
          <div class="insight-content">
            This table shows only the first 100 records. The complete dataset contains ${jmeterAnalysis.totalSamples.toLocaleString()} samples.
          </div>
        </div>
      ` : ''}
    </div>
  `;
};

const generateInsightsSection = (jmeterAnalysis: JMeterAnalysis): string => {
  const errorRate = (jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100;
  const avgResponseTime = jmeterAnalysis.averageResponseTime;
  const maxResponseTime = Math.max(...jmeterAnalysis.results.map(r => r.elapsed));
  const minResponseTime = Math.min(...jmeterAnalysis.results.map(r => r.elapsed));
  
  const insights = [];
  
  if (errorRate > 5) {
    insights.push({
      type: 'warning',
      title: '⚠️ High Error Rate Detected',
      content: `Error rate of ${errorRate.toFixed(2)}% exceeds the recommended threshold of 5%. Consider investigating failed requests and server capacity.`
    });
  } else if (errorRate > 1) {
    insights.push({
      type: 'caution',
      title: '⚡ Moderate Error Rate',
      content: `Error rate of ${errorRate.toFixed(2)}% is within acceptable range but could be improved.`
    });
  } else {
    insights.push({
      type: 'success',
      title: '✅ Excellent Error Rate',
      content: `Error rate of ${errorRate.toFixed(2)}% is excellent and within optimal performance standards.`
    });
  }
  
  if (avgResponseTime > 2000) {
    insights.push({
      type: 'warning',
      title: '🐌 Slow Response Times',
      content: `Average response time of ${avgResponseTime.toFixed(0)}ms is above the recommended 2000ms threshold. Consider optimizing server performance.`
    });
  } else if (avgResponseTime > 1000) {
    insights.push({
      type: 'caution',
      title: '⏱️ Moderate Response Times',
      content: `Average response time of ${avgResponseTime.toFixed(0)}ms is acceptable but could be optimized for better user experience.`
    });
  } else {
    insights.push({
      type: 'success',
      title: '🚀 Fast Response Times',
      content: `Average response time of ${avgResponseTime.toFixed(0)}ms is excellent and provides great user experience.`
    });
  }
  
  const responseTimeVariability = maxResponseTime - minResponseTime;
  if (responseTimeVariability > avgResponseTime * 3) {
    insights.push({
      type: 'warning',
      title: '📊 High Response Time Variability',
      content: `Response times vary significantly (${minResponseTime}ms to ${maxResponseTime}ms). This indicates inconsistent performance that should be investigated.`
    });
  }
  
  return `
    <div class="dashboard-section">
      <div class="section-header">
        <h2 class="section-title">
          🧠 Performance Insights & Recommendations
        </h2>
        <p class="section-description">
          AI-powered analysis and recommendations based on your test results
        </p>
      </div>
      
      ${insights.map(insight => `
        <div class="insight-card">
          <div class="insight-title">${insight.title}</div>
          <div class="insight-content">${insight.content}</div>
        </div>
      `).join('')}
      
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Performance Score</div>
          <div class="stat-value" style="color: ${errorRate < 1 && avgResponseTime < 1000 ? '#10b981' : errorRate < 5 && avgResponseTime < 2000 ? '#f59e0b' : '#ef4444'};">
            ${errorRate < 1 && avgResponseTime < 1000 ? 'A+' : errorRate < 5 && avgResponseTime < 2000 ? 'B' : 'C'}
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Reliability</div>
          <div class="stat-value" style="color: ${errorRate < 1 ? '#10b981' : errorRate < 5 ? '#f59e0b' : '#ef4444'};">
            ${errorRate < 1 ? 'Excellent' : errorRate < 5 ? 'Good' : 'Poor'}
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Response Consistency</div>
          <div class="stat-value" style="color: ${responseTimeVariability < avgResponseTime ? '#10b981' : responseTimeVariability < avgResponseTime * 2 ? '#f59e0b' : '#ef4444'};">
            ${responseTimeVariability < avgResponseTime ? 'Consistent' : responseTimeVariability < avgResponseTime * 2 ? 'Variable' : 'Inconsistent'}
          </div>
        </div>
      </div>
    </div>
  `;
};

const generateComprehensiveHTMLReport = async (
  jmeterAnalysis: JMeterAnalysis,
  sectionsContent: string[],
  sectionNames: string[],
  options: ComprehensiveHTMLExportOptions
): Promise<string> => {
  const timestamp = new Date().toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short'
  });

  const styles = options.includeStyles ? extractComprehensiveStyles() : '';
  
  const titleSection = options.includeTitle ? `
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
      
      ${options.includeTimestamp ? `
        <p style="margin-top: 2rem; opacity: 0.8; font-size: 0.95rem;">
          📅 Generated on: ${timestamp}
        </p>
      ` : ''}
    </div>
  ` : '';

  const sectionsHTML = sectionsContent.map((content, index) => `
    <div class="dashboard-section">
      <div class="section-header">
        <h2 class="section-title">
          ${sectionNames[index]}
        </h2>
      </div>
      ${content}
    </div>
  `).join('\n');

  const rawDataSection = options.includeRawData ? generateRawDataSection(jmeterAnalysis) : '';
  const insightsSection = options.includeInsights ? generateInsightsSection(jmeterAnalysis) : '';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>JMeter Comprehensive Dashboard Report - ${format(new Date(), 'yyyy-MM-dd')}</title>
    <style>
        ${styles}
    </style>
</head>
<body class="comprehensive-dashboard">
    <div class="container mx-auto px-4 py-8 max-w-7xl">
        ${titleSection}
        
        <div class="space-y-8">
            ${sectionsHTML}
            ${insightsSection}
            ${rawDataSection}
        </div>
        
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
            
            // Add table of contents
            const tocBtn = document.createElement('button');
            tocBtn.innerHTML = '📋 Contents';
            tocBtn.className = 'fixed top-4 left-4 bg-green-600 text-white px-6 py-3 rounded-xl shadow-lg hover:bg-green-700 transition-all duration-200 z-50 font-semibold';
            tocBtn.onclick = () => {
                const sections = document.querySelectorAll('.section-title');
                const toc = Array.from(sections).map((section, index) => 
                    \`<li><a href="#section-\${index}" style="color: #3b82f6; text-decoration: none; hover:text-decoration: underline;">\${section.textContent}</a></li>\`
                ).join('');
                
                const tocModal = document.createElement('div');
                tocModal.innerHTML = \`
                    <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;">
                        <div style="background: white; padding: 2rem; border-radius: 16px; max-width: 500px; max-height: 80vh; overflow-y: auto; box-shadow: 0 25px 50px rgba(0,0,0,0.3);">
                            <h3 style="margin: 0 0 1rem 0; font-size: 1.5rem; font-weight: 700; color: #1f2937;">📋 Table of Contents</h3>
                            <ul style="list-style: none; padding: 0; margin: 0;">\${toc}</ul>
                            <button onclick="this.parentElement.parentElement.remove()" style="margin-top: 1.5rem; background: #ef4444; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600;">Close</button>
                        </div>
                    </div>
                \`;
                document.body.appendChild(tocModal);
            };
            document.body.appendChild(tocBtn);
            
            // Add section anchors
            document.querySelectorAll('.section-title').forEach((title, index) => {
                title.id = \`section-\${index}\`;
            });
            
            // Show/hide scroll button based on scroll position
            window.addEventListener('scroll', () => {
                scrollBtn.style.display = window.scrollY > 300 ? 'block' : 'none';
            });
            
            // Add smooth scrolling for anchor links
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function (e) {
                    e.preventDefault();
                    const target = document.querySelector(this.getAttribute('href'));
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                });
            });
        });
    </script>
</body>
</html>`;
};

export const exportComprehensiveDashboardToHTML = async (
  jmeterAnalysis?: JMeterAnalysis,
  options: ComprehensiveHTMLExportOptions = {}
): Promise<void> => {
  const {
    filename = `jmeter-comprehensive-dashboard-report-${format(new Date(), 'yyyy-MM-dd_HH-mm-ss')}.html`,
    includeTitle = true,
    includeTimestamp = true,
    includeStyles = true,
    includeCharts = true,
    includeRawData = true,
    includeInsights = true,
    sections = []
  } = options;

  const loadingToast = createLoadingToast();
  
  try {
    // Step 1: Validate JMeter analysis data
    if (!jmeterAnalysis) {
      throw new Error('JMeter analysis data is required for comprehensive HTML export.');
    }

    // Step 2: Find dashboard container
    loadingToast.updateText('🔍 Locating dashboard sections...');
    
    const dashboardContainer = document.querySelector('[data-dashboard="main"]') ||
                              document.querySelector('.dashboard-container') ||
                              document.querySelector('main') ||
                              document.body;

    if (!dashboardContainer) {
      throw new Error('Dashboard container not found. Make sure the dashboard is loaded.');
    }

    // Step 3: Get all dashboard sections
    const dashboardSections = getAllDashboardSections();
    const availableSections = dashboardSections
      .filter(section => {
        if (sections.length > 0) {
          return sections.includes(section.name);
        }
        return true;
      })
      .map(section => {
        const element = dashboardContainer.querySelector(section.selector);
        return element ? { section, element } : null;
      })
      .filter(Boolean) as Array<{ section: any; element: Element }>;

    if (availableSections.length === 0) {
      throw new Error('No dashboard sections found to export.');
    }

    loadingToast.updateProgress(0, availableSections.length + 2); // +2 for insights and raw data

    // Step 4: Expand all sections
    loadingToast.updateText('📂 Expanding all dashboard sections...');
    await expandAllDashboardSections();

    // Step 5: Process each section
    const sectionsContent: string[] = [];
    const sectionNames: string[] = [];

    for (let i = 0; i < availableSections.length; i++) {
      const { section, element } = availableSections[i];
      
      loadingToast.updateText(`📊 Processing: ${section.name}...`);
      loadingToast.updateProgress(i + 1, availableSections.length + 2);
      
      try {
        const sectionHTML = await processSectionContent(element, section.name);
        sectionsContent.push(sectionHTML);
        sectionNames.push(section.name);
      } catch (error) {
        console.error(`Error processing section ${section.name}:`, error);
        // Continue with other sections
      }
      
      // Small delay to prevent overwhelming the browser
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Step 6: Generate comprehensive HTML report
    loadingToast.updateText('📝 Generating comprehensive HTML report...');
    loadingToast.updateProgress(availableSections.length + 1, availableSections.length + 2);
    
    const htmlContent = await generateComprehensiveHTMLReport(
      jmeterAnalysis,
      sectionsContent,
      sectionNames,
      options
    );

    // Step 7: Download HTML file
    loadingToast.updateText('💾 Saving comprehensive HTML file...');
    loadingToast.updateProgress(availableSections.length + 2, availableSections.length + 2);
    
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);

    // Step 8: Show success message
    loadingToast.remove();
    showToast(`🎉 Comprehensive HTML report exported successfully! (${availableSections.length} sections + insights + raw data included)`, 'success');

  } catch (error) {
    console.error('Comprehensive HTML export error:', error);
    loadingToast.remove();
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    showToast(`❌ Failed to export comprehensive HTML report: ${errorMessage}`, 'error');
    
    throw error;
  }
};