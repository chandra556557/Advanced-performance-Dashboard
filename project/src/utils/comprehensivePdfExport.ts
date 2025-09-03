import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { JMeterAnalysis } from '../types';

export interface ComprehensivePDFExportOptions {
  filename?: string;
  quality?: number;
  scale?: number;
  orientation?: 'portrait' | 'landscape';
  includeTitle?: boolean;
  includeTimestamp?: boolean;
  sectionSpacing?: number;
}

interface LoadingToast {
  element: HTMLElement;
  updateText: (text: string) => void;
  updateProgress: (current: number, total: number) => void;
  remove: () => void;
}

interface DashboardSection {
  name: string;
  selector: string;
  required: boolean;
  expandSelector?: string;
}

const createLoadingToast = (): LoadingToast => {
  const loadingToast = document.createElement('div');
  loadingToast.id = 'comprehensive-pdf-export-loading';
  loadingToast.innerHTML = `
    <div style="position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px 28px; border-radius: 16px; z-index: 10000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-shadow: 0 20px 40px rgba(0,0,0,0.3); min-width: 350px; backdrop-filter: blur(15px);">
      <div style="display: flex; align-items: center; gap: 16px;">
        <div style="width: 28px; height: 28px; border: 3px solid rgba(255,255,255,0.3); border-top: 3px solid white; border-radius: 50%; animation: spin 1s linear infinite;"></div>
        <div style="flex: 1;">
          <div style="font-weight: 700; font-size: 16px; margin-bottom: 4px;">Comprehensive PDF Export</div>
          <div id="loading-text" style="font-size: 13px; opacity: 0.9; margin-bottom: 8px;">Initializing comprehensive export...</div>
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

const getDashboardSections = (): DashboardSection[] => {
  return [
    {
      name: 'Header Section',
      selector: '.bg-white.rounded-xl.shadow-lg:first-of-type',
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
      required: false,
      expandSelector: '[data-section="aggregate-analysis"] .cursor-pointer'
    },
    {
      name: 'Detailed Performance Statistics',
      selector: '[data-section="aggregate-stats"]',
      required: false,
      expandSelector: '[data-section="aggregate-stats"] .cursor-pointer'
    },
    {
      name: 'Response Time Chart',
      selector: '[data-section="response-time"]',
      required: false,
      expandSelector: '[data-section="response-time"] .cursor-pointer'
    },
    {
      name: 'Throughput Chart',
      selector: '[data-section="throughput"]',
      required: false,
      expandSelector: '[data-section="throughput"] .cursor-pointer'
    },
    {
      name: 'Request Statistics',
      selector: '[data-section="statistics"]',
      required: false,
      expandSelector: '[data-section="statistics"] .cursor-pointer'
    },
    {
      name: 'Error Analysis',
      selector: '[data-section="errors"]',
      required: false,
      expandSelector: '[data-section="errors"] .cursor-pointer'
    },
    {
      name: 'Performance Insights',
      selector: '[data-section="insights"]',
      required: false,
      expandSelector: '[data-section="insights"] button'
    }
  ];
};

const expandSection = async (section: DashboardSection): Promise<boolean> => {
  if (!section.expandSelector) return true;
  
  const expandButton = document.querySelector(section.expandSelector);
  if (!expandButton) return true;
  
  const htmlButton = expandButton as HTMLElement;
  
  // Check if section is collapsed
  const chevronDown = htmlButton.querySelector('[data-lucide="chevron-down"], .lucide-chevron-down');
  const chevronRight = htmlButton.querySelector('[data-lucide="chevron-right"], .lucide-chevron-right');
  const ariaExpanded = htmlButton.getAttribute('aria-expanded');
  
  const isCollapsed = chevronDown || chevronRight || ariaExpanded === 'false';
  
  if (isCollapsed) {
    htmlButton.click();
    // Wait for expansion animation
    await new Promise(resolve => setTimeout(resolve, 800));
    return true;
  }
  
  return false;
};

const waitForChartsInSection = async (sectionElement: Element, maxWait: number = 3000): Promise<void> => {
  return new Promise((resolve) => {
    let waited = 0;
    const checkInterval = 100;
    
    const checkCharts = () => {
      // Check for Recharts in this section
      const rechartsSvgs = sectionElement.querySelectorAll('.recharts-wrapper svg');
      const canvasElements = sectionElement.querySelectorAll('canvas');
      
      let chartsReady = true;
      
      // Check if Recharts have content
      rechartsSvgs.forEach(svg => {
        const paths = svg.querySelectorAll('path, rect, circle, line');
        if (paths.length === 0) {
          chartsReady = false;
        }
      });
      
      // Check if tables are populated
      const tables = sectionElement.querySelectorAll('table tbody tr');
      if (tables.length === 0 && sectionElement.querySelector('table')) {
        chartsReady = false;
      }
      
      if (chartsReady || waited >= maxWait) {
        resolve();
      } else {
        waited += checkInterval;
        setTimeout(checkCharts, checkInterval);
      }
    };
    
    checkCharts();
  });
};

const optimizeSectionForCapture = (sectionElement: Element): (() => void) => {
  const originalStyles = new Map<Element, any>();
  const elementsToOptimize = sectionElement.querySelectorAll('*');
  
  elementsToOptimize.forEach((element) => {
    const htmlElement = element as HTMLElement;
    const computedStyle = window.getComputedStyle(htmlElement);
    
    // Store original styles
    originalStyles.set(element, {
      overflow: htmlElement.style.overflow,
      maxHeight: htmlElement.style.maxHeight,
      height: htmlElement.style.height,
      transform: htmlElement.style.transform,
      position: htmlElement.style.position,
      visibility: htmlElement.style.visibility,
      display: htmlElement.style.display,
    });
    
    // Optimize for capture
    if (computedStyle.overflow === 'auto' || computedStyle.overflow === 'scroll') {
      htmlElement.style.overflow = 'visible';
    }
    
    if (computedStyle.maxHeight !== 'none' && computedStyle.maxHeight !== 'auto') {
      htmlElement.style.maxHeight = 'none';
    }
    
    // Remove problematic transforms
    if (computedStyle.transform !== 'none') {
      htmlElement.style.transform = 'none';
    }
    
    // Ensure visibility
    if (computedStyle.visibility === 'hidden') {
      htmlElement.style.visibility = 'visible';
    }
    
    if (computedStyle.display === 'none') {
      htmlElement.style.display = 'block';
    }
    
    // Fix positioning issues
    if (computedStyle.position === 'sticky' || computedStyle.position === 'fixed') {
      htmlElement.style.position = 'relative';
    }
  });
  
  // Return restore function
  return () => {
    elementsToOptimize.forEach((element) => {
      const htmlElement = element as HTMLElement;
      const original = originalStyles.get(element);
      
      if (original) {
        Object.keys(original).forEach(key => {
          htmlElement.style[key as any] = original[key] || '';
        });
      }
    });
  };
};

const captureSectionAsCanvas = async (
  sectionElement: Element,
  options: { scale: number; quality: number }
): Promise<HTMLCanvasElement> => {
  // Scroll section into view
  sectionElement.scrollIntoView({ behavior: 'instant', block: 'start' });
  
  // Wait a moment for any scroll-triggered content
  await new Promise(resolve => setTimeout(resolve, 300));
  
  return html2canvas(sectionElement as HTMLElement, {
    scale: options.scale,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
    scrollX: 0,
    scrollY: 0,
    windowWidth: window.innerWidth,
    windowHeight: window.innerHeight,
    ignoreElements: (element) => {
      // Ignore loading indicators and overlays
      const style = window.getComputedStyle(element);
      return (
        style.position === 'fixed' && 
        (style.zIndex === '10000' || element.id?.includes('pdf-export'))
      );
    }
  });
};

export const exportComprehensiveDashboardToPDF = async (
  jmeterAnalysis?: JMeterAnalysis,
  options: ComprehensivePDFExportOptions = {}
): Promise<void> => {
  const {
    filename = `jmeter-comprehensive-report-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.pdf`,
    quality = 0.95,
    scale = 1.5,
    orientation = 'landscape',
    includeTitle = true,
    includeTimestamp = true,
    sectionSpacing = 10
  } = options;

  const loadingToast = createLoadingToast();
  const sectionsToRestore: Array<() => void> = [];
  
  try {
    // Step 1: Find dashboard container
    loadingToast.updateText('Locating dashboard container...');
    
    const dashboardContainer = document.querySelector('[data-dashboard="main"]') ||
                              document.querySelector('.dashboard-container') ||
                              document.querySelector('main') ||
                              document.querySelector('[class*="dashboard"]') ||
                              document.body;

    if (!dashboardContainer) {
      throw new Error('Dashboard container not found. Make sure the dashboard is loaded.');
    }

    // Step 2: Get all dashboard sections
    const dashboardSections = getDashboardSections();
    const availableSections: Array<{ section: DashboardSection; element: Element }> = [];
    
    loadingToast.updateText('Identifying dashboard sections...');
    
    // Find available sections
    for (const section of dashboardSections) {
      const element = dashboardContainer.querySelector(section.selector);
      if (element) {
        availableSections.push({ section, element });
      } else if (section.required) {
        console.warn(`Required section not found: ${section.name} (${section.selector})`);
      }
    }
    
    if (availableSections.length === 0) {
      throw new Error('No dashboard sections found to export.');
    }

    loadingToast.updateProgress(0, availableSections.length);

    // Step 3: Create PDF document
    const pdf = new jsPDF({
      orientation: orientation,
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    let currentY = 0;
    let isFirstPage = true;

    // Step 4: Add title section if requested (on the same page, no separate page)
    if (includeTitle) {
      loadingToast.updateText('Adding title section...');
      
      pdf.setFontSize(24);
      pdf.setTextColor(40, 40, 40);
      pdf.text('JMeter Performance Test Report', pdfWidth / 2, 25, { align: 'center' });
      
      pdf.setFontSize(14);
      pdf.setTextColor(80, 80, 80);
      pdf.text('Comprehensive Dashboard Export', pdfWidth / 2, 35, { align: 'center' });
      
      if (jmeterAnalysis) {
        pdf.setFontSize(10);
        pdf.setTextColor(100, 100, 100);
        
        const stats = [
          `Total Samples: ${jmeterAnalysis.totalSamples.toLocaleString()}`,
          `Test Duration: ${Math.round(jmeterAnalysis.testDuration / 1000)}s`,
          `Average Response Time: ${jmeterAnalysis.averageResponseTime.toFixed(0)}ms`,
          `Error Rate: ${((jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100).toFixed(2)}%`,
          `Max Concurrent Users: ${jmeterAnalysis.maxConcurrentUsers}`
        ];
        
        // Display stats in two columns to save space
        const leftStats = stats.slice(0, 3);
        const rightStats = stats.slice(3);
        
        leftStats.forEach((stat, index) => {
          pdf.text(stat, pdfWidth / 4, 45 + (index * 8));
        });
        
        rightStats.forEach((stat, index) => {
          pdf.text(stat, (3 * pdfWidth) / 4, 45 + (index * 8));
        });
      }
      
      if (includeTimestamp) {
        pdf.setFontSize(8);
        pdf.setTextColor(120, 120, 120);
        const timestamp = new Date().toLocaleString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          timeZoneName: 'short'
        });
        pdf.text(`Generated on: ${timestamp}`, pdfWidth / 2, pdfHeight - 10, { align: 'center' });
      }
      
      // Start content below the title section
      currentY = 75;
    } else {
      currentY = 20; // Start from top if no title
    }

    // Step 5: Process each section
    for (let i = 0; i < availableSections.length; i++) {
      const { section, element } = availableSections[i];
      
      loadingToast.updateText(`Processing: ${section.name}...`);
      loadingToast.updateProgress(i, availableSections.length);
      
      try {
        // Expand section if needed
        const wasExpanded = await expandSection(section);
        if (wasExpanded) {
          sectionsToRestore.push(() => {
            if (section.expandSelector) {
              const expandButton = document.querySelector(section.expandSelector);
              if (expandButton) {
                (expandButton as HTMLElement).click();
              }
            }
          });
        }
        
        // Wait for content to load
        await waitForChartsInSection(element);
        
        // Optimize section for capture
        const restoreStyles = optimizeSectionForCapture(element);
        sectionsToRestore.push(restoreStyles);
        
        // Additional wait for any animations
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Capture section
        loadingToast.updateText(`Capturing: ${section.name}...`);
        const canvas = await captureSectionAsCanvas(element, { scale, quality });
        
        // Calculate dimensions for PDF
        const imgData = canvas.toDataURL('image/png', quality);
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        
        // Calculate scaling to fit page width
        const maxWidth = pdfWidth - 20; // 10mm margin on each side
        const ratio = maxWidth / imgWidth;
        const scaledWidth = imgWidth * ratio;
        const scaledHeight = imgHeight * ratio;
        
        // Check if we need a new page
        if (!isFirstPage && currentY + scaledHeight > pdfHeight - 20) {
          pdf.addPage();
          currentY = 20;
        }
        
        // Add section title
        pdf.setFontSize(14);
        pdf.setTextColor(60, 60, 60);
        pdf.text(section.name, 10, currentY);
        currentY += 8;
        
        // Add the image to PDF
        pdf.addImage(imgData, 'PNG', 10, currentY, scaledWidth, scaledHeight);
        currentY += scaledHeight + sectionSpacing;
        
        isFirstPage = false;
        
      } catch (error) {
        console.error(`Error processing section ${section.name}:`, error);
        // Continue with next section
      }
    }

    // Step 6: Restore all sections
    loadingToast.updateText('Restoring original layout...');
    sectionsToRestore.reverse().forEach(restore => {
      try {
        restore();
      } catch (error) {
        console.error('Error restoring section:', error);
      }
    });

    // Step 7: Add footer to all pages (except page numbers since we removed the second page)
    const totalPages = pdf.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      
      // Only add page numbers if there are multiple pages
      if (totalPages > 1) {
        pdf.text(
          `Page ${i} of ${totalPages} • Generated by JMeter Dashboard • ${new Date().toLocaleDateString()}`,
          pdfWidth / 2,
          pdfHeight - 5,
          { align: 'center' }
        );
      }
    }

    // Step 8: Save the PDF
    loadingToast.updateText('Saving comprehensive PDF...');
    loadingToast.updateProgress(availableSections.length, availableSections.length);
    
    pdf.save(filename);

    // Step 9: Show success message
    loadingToast.remove();
    showToast(`Comprehensive PDF exported successfully! (${availableSections.length} sections included)`, 'success');

  } catch (error) {
    console.error('Comprehensive PDF export error:', error);
    
    // Restore sections in case of error
    sectionsToRestore.reverse().forEach(restore => {
      try {
        restore();
      } catch (restoreError) {
        console.error('Error restoring section after failure:', restoreError);
      }
    });
    
    loadingToast.remove();
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    showToast(`Failed to export comprehensive PDF: ${errorMessage}`, 'error');
    
    throw error;
  }
};