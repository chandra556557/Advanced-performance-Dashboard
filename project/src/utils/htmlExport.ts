import { JMeterAnalysis } from '../types';
import { format } from 'date-fns';

export interface HTMLExportOptions {
  filename?: string;
  includeTitle?: boolean;
  includeTimestamp?: boolean;
  includeStyles?: boolean;
  includeCharts?: boolean;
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
  loadingToast.id = 'html-export-loading';
  loadingToast.innerHTML = `
    <div style="position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px 28px; border-radius: 16px; z-index: 10000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-shadow: 0 20px 40px rgba(0,0,0,0.3); min-width: 350px; backdrop-filter: blur(15px);">
      <div style="display: flex; align-items: center; gap: 16px;">
        <div style="width: 28px; height: 28px; border: 3px solid rgba(255,255,255,0.3); border-top: 3px solid white; border-radius: 50%; animation: spin 1s linear infinite;"></div>
        <div style="flex: 1;">
          <div style="font-weight: 700; font-size: 16px; margin-bottom: 4px;">HTML Export</div>
          <div id="loading-text" style="font-size: 13px; opacity: 0.9; margin-bottom: 8px;">Preparing dashboard export...</div>
          <div style="background: rgba(255,255,255,0.2); border-radius: 8px; height: 6px; overflow: hidden;">
            <div id="progress-bar" style="background: white; height: 100%; width: 0%; transition: width 0.3s ease; border-radius: 8px;"></div>
          </div>
          <div id="progress-text" style="font-size: 11px; opacity: 0.8; margin-top: 4px;">0 of 0 sections</div>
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
        progressText.textContent = `${current} of ${total} sections`;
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
  const bgColor = type === 'success' ? '#10b981' : '#ef4444';
  const icon = type === 'success' ? '✓' : '✗';
  
  toast.innerHTML = `
    <div style="position: fixed; top: 20px; right: 20px; background: ${bgColor}; color: white; padding: 16px 24px; border-radius: 12px; z-index: 10000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-shadow: 0 10px 25px rgba(0,0,0,0.2); display: flex; align-items: center; gap: 12px; max-width: 400px;">
      <span style="font-size: 18px; font-weight: bold;">${icon}</span>
      <span style="font-weight: 500;">${message}</span>
    </div>
  `;
  
  document.body.appendChild(toast);
  setTimeout(() => {
    if (document.body.contains(toast)) {
      document.body.removeChild(toast);
    }
  }, type === 'error' ? 5000 : 3000);
};

const getDashboardSections = () => {
  return [
    {
      name: 'Header Section',
      selector: '.bg-white.rounded-xl.shadow-lg:first-of-type, [data-section="header"]',
      required: true
    },
    {
      name: 'Overview Cards',
      selector: '[data-section="overview"], .grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-4',
      required: true
    },
    {
      name: 'Aggregate Data Analysis',
      selector: '[data-section="aggregate-analysis"]',
      required: false
    },
    {
      name: 'Performance Statistics',
      selector: '[data-section="aggregate-stats"]',
      required: false
    },
    {
      name: 'Response Time Chart',
      selector: '[data-section="response-time"]',
      required: false
    },
    {
      name: 'Throughput Chart',
      selector: '[data-section="throughput"]',
      required: false
    },
    {
      name: 'Request Statistics',
      selector: '[data-section="statistics"]',
      required: false
    },
    {
      name: 'Error Analysis',
      selector: '[data-section="errors"]',
      required: false
    },
    {
      name: 'Performance Insights',
      selector: '[data-section="insights"]',
      required: false
    }
  ];
};

const extractStyles = (): string => {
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
      // Skip external stylesheets that can't be accessed due to CORS
      console.warn('Could not access stylesheet:', e);
    }
  }
  
  // Add Tailwind CSS from CDN as fallback
  styles += `
    @import url('https://cdn.tailwindcss.com');
    
    /* Custom styles for exported HTML */
    .exported-dashboard {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #374151;
    }
    
    .exported-section {
      margin-bottom: 2rem;
      break-inside: avoid;
    }
    
    .exported-chart {
      max-width: 100%;
      height: auto;
    }
    
    @media print {
      .exported-dashboard {
        background: white !important;
      }
      .exported-section {
        break-inside: avoid;
        page-break-inside: avoid;
      }
    }
  `;
  
  return styles;
};

const expandAllSections = async (): Promise<void> => {
  const expandButtons = document.querySelectorAll('[data-section] .cursor-pointer, [data-section] button');
  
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
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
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
            resolve(canvas.toDataURL('image/png'));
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
      return canvasElement.toDataURL('image/png');
    }
    
    return null;
  } catch (error) {
    console.warn('Could not capture chart:', error);
    return null;
  }
};

const processSectionContent = async (sectionElement: Element): Promise<string> => {
  const clonedSection = sectionElement.cloneNode(true) as Element;
  
  // Process charts in the cloned section
  const chartContainers = clonedSection.querySelectorAll('.recharts-wrapper, canvas');
  
  for (const chartContainer of chartContainers) {
    const originalChart = sectionElement.querySelector(`[data-chart-id="${Math.random()}"]`) || 
                         Array.from(sectionElement.querySelectorAll('.recharts-wrapper, canvas'))
                         .find((_, index) => index === Array.from(chartContainers).indexOf(chartContainer));
    
    if (originalChart) {
      const chartDataURL = await captureChartAsDataURL(originalChart);
      if (chartDataURL) {
        const img = document.createElement('img');
        img.src = chartDataURL;
        img.className = 'exported-chart w-full h-auto';
        img.style.maxWidth = '100%';
        img.style.height = 'auto';
        
        chartContainer.parentNode?.replaceChild(img, chartContainer);
      }
    }
  }
  
  return clonedSection.outerHTML;
};

const generateHTMLReport = async (
  jmeterAnalysis: JMeterAnalysis,
  sectionsContent: string[],
  sectionNames: string[],
  options: HTMLExportOptions
): Promise<string> => {
  const timestamp = new Date().toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });

  const styles = options.includeStyles ? extractStyles() : '';
  
  const titleSection = options.includeTitle ? `
    <div class="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-8 mb-8 border border-blue-100">
      <div class="text-center">
        <h1 class="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
          JMeter Performance Dashboard Report
        </h1>
        <p class="text-xl text-gray-600 mb-6">
          Comprehensive Performance Analysis Export
        </p>
        
        <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
          <div class="bg-white rounded-lg p-4 shadow-sm">
            <p class="text-sm text-gray-500">Total Samples</p>
            <p class="text-2xl font-bold text-blue-600">${jmeterAnalysis.totalSamples.toLocaleString()}</p>
          </div>
          <div class="bg-white rounded-lg p-4 shadow-sm">
            <p class="text-sm text-gray-500">Avg Response Time</p>
            <p class="text-2xl font-bold text-green-600">${Math.round(jmeterAnalysis.averageResponseTime)}ms</p>
          </div>
          <div class="bg-white rounded-lg p-4 shadow-sm">
            <p class="text-sm text-gray-500">Error Rate</p>
            <p class="text-2xl font-bold text-red-600">${((jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100).toFixed(2)}%</p>
          </div>
          <div class="bg-white rounded-lg p-4 shadow-sm">
            <p class="text-sm text-gray-500">Test Duration</p>
            <p class="text-2xl font-bold text-purple-600">${Math.round(jmeterAnalysis.testDuration / 1000)}s</p>
          </div>
          <div class="bg-white rounded-lg p-4 shadow-sm">
            <p class="text-sm text-gray-500">Max Users</p>
            <p class="text-2xl font-bold text-indigo-600">${jmeterAnalysis.maxConcurrentUsers}</p>
          </div>
        </div>
        
        ${options.includeTimestamp ? `
          <p class="text-sm text-gray-500 mt-6">
            Generated on: ${timestamp}
          </p>
        ` : ''}
      </div>
    </div>
  ` : '';

  const sectionsHTML = sectionsContent.map((content, index) => `
    <div class="exported-section">
      <h2 class="text-2xl font-bold text-gray-900 mb-4 border-b border-gray-200 pb-2">
        ${sectionNames[index]}
      </h2>
      ${content}
    </div>
  `).join('\n');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>JMeter Dashboard Report - ${format(new Date(), 'yyyy-MM-dd')}</title>
    <style>
        ${styles}
    </style>
</head>
<body class="exported-dashboard bg-gray-50 min-h-screen">
    <div class="container mx-auto px-4 py-8 max-w-7xl">
        ${titleSection}
        
        <div class="space-y-8">
            ${sectionsHTML}
        </div>
        
        <div class="mt-12 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
            <p>JMeter Dashboard Report • Generated by Advanced Performance Analysis Tool</p>
            <p>Export Date: ${timestamp}</p>
        </div>
    </div>
    
    <script>
        // Add interactivity for exported HTML
        document.addEventListener('DOMContentLoaded', function() {
            // Add print functionality
            const printBtn = document.createElement('button');
            printBtn.innerHTML = '🖨️ Print Report';
            printBtn.className = 'fixed top-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700 transition-colors z-50';
            printBtn.onclick = () => window.print();
            document.body.appendChild(printBtn);
            
            // Add scroll-to-top functionality
            const scrollBtn = document.createElement('button');
            scrollBtn.innerHTML = '↑';
            scrollBtn.className = 'fixed bottom-4 right-4 bg-gray-600 text-white w-12 h-12 rounded-full shadow-lg hover:bg-gray-700 transition-colors z-50 text-xl';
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

export const exportDashboardToHTML = async (
  jmeterAnalysis?: JMeterAnalysis,
  options: HTMLExportOptions = {}
): Promise<void> => {
  const {
    filename = `jmeter-dashboard-report-${format(new Date(), 'yyyy-MM-dd_HH-mm-ss')}.html`,
    includeTitle = true,
    includeTimestamp = true,
    includeStyles = true,
    includeCharts = true,
    sections = []
  } = options;

  const loadingToast = createLoadingToast();
  
  try {
    // Step 1: Find dashboard container
    loadingToast.updateText('Locating dashboard sections...');
    
    const dashboardContainer = document.querySelector('[data-dashboard="main"]') ||
                              document.querySelector('.dashboard-container') ||
                              document.querySelector('main') ||
                              document.body;

    if (!dashboardContainer) {
      throw new Error('Dashboard container not found. Make sure the dashboard is loaded.');
    }

    // Step 2: Get dashboard sections
    const dashboardSections = getDashboardSections();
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

    loadingToast.updateProgress(0, availableSections.length);

    // Step 3: Expand all sections
    loadingToast.updateText('Expanding all dashboard sections...');
    await expandAllSections();
    
    // Wait for content to load
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Step 4: Process each section
    const sectionsContent: string[] = [];
    const sectionNames: string[] = [];

    for (let i = 0; i < availableSections.length; i++) {
      const { section, element } = availableSections[i];
      
      loadingToast.updateText(`Processing: ${section.name}...`);
      loadingToast.updateProgress(i, availableSections.length);
      
      try {
        const sectionHTML = await processSectionContent(element);
        sectionsContent.push(sectionHTML);
        sectionNames.push(section.name);
      } catch (error) {
        console.error(`Error processing section ${section.name}:`, error);
        // Continue with other sections
      }
    }

    // Step 5: Generate HTML report
    loadingToast.updateText('Generating HTML report...');
    
    if (!jmeterAnalysis) {
      throw new Error('JMeter analysis data is required for HTML export.');
    }
    
    const htmlContent = await generateHTMLReport(
      jmeterAnalysis,
      sectionsContent,
      sectionNames,
      options
    );

    // Step 6: Download HTML file
    loadingToast.updateText('Saving HTML file...');
    
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);

    // Step 7: Show success message
    loadingToast.remove();
    showToast(`HTML report exported successfully! (${availableSections.length} sections included)`, 'success');

  } catch (error) {
    console.error('HTML export error:', error);
    loadingToast.remove();
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    showToast(`Failed to export HTML report: ${errorMessage}`, 'error');
    
    throw error;
  }
};