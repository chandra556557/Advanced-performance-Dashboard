import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { JMeterResult, AggregateStats, LogAnalysis } from '../types';
import { captureChartElement, findChartElements, waitForChartsToRender } from './chartCapture';

export interface EnterprisePDFOptions {
  filename?: string;
  title?: string;
  orientation?: 'portrait' | 'landscape';
  format?: 'a4' | 'letter' | 'legal';
  margin?: number;
  includeCharts?: boolean;
  includeData?: boolean;
  companyName?: string;
  reportType?: 'executive' | 'detailed' | 'technical';
  maxPages?: number;
}

export const exportEnterprisePDF = async (
  results: JMeterResult[],
  stats: AggregateStats[],
  logAnalysis: LogAnalysis | null,
  options: EnterprisePDFOptions = {}
): Promise<void> => {
  const {
    filename = `performance-report-${new Date().toISOString().split('T')[0]}.pdf`,
    title = 'Performance Analysis Report',
    orientation = 'landscape',
    format = 'a4',
    margin = 15,
    includeCharts = true,
    includeData = true,
    companyName = 'Performance Analysis Team',
    reportType = 'detailed',
    maxPages = 50 // Increased significantly since we're not restricting pages anymore
  } = options;

  try {
    console.log('Starting enterprise PDF export...');
    
    // Wait for charts to render if we're including them
    if (includeCharts) {
      console.log('Waiting for charts to render...');
      await waitForChartsToRender(10000);
    }
    
    const pdf = new jsPDF(orientation, 'mm', format);
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Helper function to check page limit - NO RESTRICTIONS, allow unlimited pages
    const checkPageLimit = () => {
      // No page limit restrictions - allow unlimited pages for complete content
      return false;
    };
    
    // Add company header
    pdf.setFillColor(41, 128, 185); // Blue background
    pdf.rect(0, 0, pageWidth, 25, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text(companyName, margin, 15);
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Report Generated: ${new Date().toLocaleString()}`, pageWidth - margin, 15, { align: 'right' });
    
    // Reset text color
    pdf.setTextColor(0, 0, 0);
    
    let yPosition = 35;
    
    // Title
    pdf.setFontSize(18); // Reduced from 20
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 12; // Reduced from 15
    
    // Executive Summary
    if (reportType === 'executive') {
      yPosition = await addExecutiveSummary(pdf, results, stats, pageWidth, pageHeight, margin, yPosition, maxPages);
    }
    
    // Performance Metrics
    yPosition = await addPerformanceMetrics(pdf, results, stats, pageWidth, pageHeight, margin, yPosition, maxPages);
    
    // Aggregate Statistics
    yPosition = await addAggregateStatistics(pdf, stats, pageWidth, pageHeight, margin, yPosition, maxPages);
    
    // Error Analysis
    if (results.some(r => !r.success)) {
      yPosition = await addErrorAnalysis(pdf, results, pageWidth, pageHeight, margin, yPosition, maxPages);
    }
    
    // Network Traffic Analysis
    yPosition = await addNetworkTrafficAnalysis(pdf, results, pageWidth, pageHeight, margin, yPosition, maxPages);
    
    // Log Analysis (if available)
    if (logAnalysis) {
      yPosition = await addLogAnalysis(pdf, logAnalysis, pageWidth, pageHeight, margin, yPosition, maxPages);
    }
    
    // Add charts if requested
    if (includeCharts) {
      yPosition = await addChartsToPDF(pdf, pageWidth, pageHeight, margin, yPosition, maxPages);
    }
    
    // Add page numbers
    addPageNumbers(pdf, pageWidth, pageHeight);
    
    console.log('Saving enterprise PDF...');
    pdf.save(filename);
    console.log('Enterprise PDF export completed successfully!');
    
  } catch (error) {
    console.error('Error generating enterprise PDF:', error);
    throw new Error(`Failed to generate enterprise PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

const addExecutiveSummary = async (
  pdf: jsPDF,
  results: JMeterResult[],
  stats: AggregateStats[],
  pageWidth: number,
  pageHeight: number,
  margin: number,
  yPosition: number,
  maxPages: number
): Promise<number> => {
  const totalRequests = results.length;
  const successfulRequests = results.filter(r => r.success).length;
  const errorRate = totalRequests > 0 ? ((totalRequests - successfulRequests) / totalRequests) * 100 : 0;
  const avgResponseTime = totalRequests > 0 ? results.reduce((acc, curr) => acc + curr.elapsed, 0) / totalRequests : 0;
  const maxResponseTime = Math.max(...results.map(r => r.elapsed));
  const minResponseTime = Math.min(...results.map(r => r.elapsed));
  
  pdf.setFontSize(15); // Reduced from 16
  pdf.setFont('helvetica', 'bold');
  pdf.text('Executive Summary', margin, yPosition);
  yPosition += 8; // Reduced from 10
  
  // Key metrics in a table format
  const metrics = [
    ['Total Requests', totalRequests.toLocaleString()],
    ['Successful Requests', successfulRequests.toLocaleString()],
    ['Error Rate', `${errorRate.toFixed(2)}%`],
    ['Average Response Time', `${avgResponseTime.toFixed(2)} ms`],
    ['Min Response Time', `${minResponseTime} ms`],
    ['Max Response Time', `${maxResponseTime} ms`]
  ];
  
  const colWidth = (pageWidth - 2 * margin) / 2;
  const rowHeight = 7; // Reduced from 8
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  
  metrics.forEach(([label, value], index) => {
    if (yPosition > pageHeight - 30) {
      // No page limit restrictions - always add new page when needed
      pdf.addPage();
      yPosition = margin + 25;
    }
    
    pdf.text(label, margin, yPosition);
    pdf.setFont('helvetica', 'normal');
    pdf.text(value, margin + colWidth, yPosition);
    pdf.setFont('helvetica', 'bold');
    yPosition += rowHeight;
  });
  
  return yPosition + 10;
};

const addPerformanceMetrics = async (
  pdf: jsPDF,
  results: JMeterResult[],
  stats: AggregateStats[],
  pageWidth: number,
  pageHeight: number,
  margin: number,
  yPosition: number,
  maxPages: number
): Promise<number> => {
  if (yPosition > pageHeight - 50) {
    // No page limit restrictions - always add new page when needed
    pdf.addPage();
    yPosition = margin + 25;
  }
  
  pdf.setFontSize(15); // Reduced from 16
  pdf.setFont('helvetica', 'bold');
  pdf.text('Performance Metrics', margin, yPosition);
  yPosition += 8; // Reduced from 10
  
  // Calculate throughput
  const duration = results.length > 1 ? (results[results.length - 1].timeStamp - results[0].timeStamp) / 1000 : 1;
  const throughput = results.length / duration;
  
  // Calculate active threads
  const maxThreads = Math.max(...results.map(r => r.allThreads || 0));
  const avgThreads = results.reduce((acc, curr) => acc + (curr.allThreads || 0), 0) / results.length;
  
  const metrics = [
    ['Throughput', `${throughput.toFixed(2)} requests/sec`],
    ['Test Duration', `${duration.toFixed(2)} seconds`],
    ['Max Active Threads', maxThreads.toString()],
    ['Average Active Threads', avgThreads.toFixed(2)]
  ];
  
  const colWidth = (pageWidth - 2 * margin) / 2;
  const rowHeight = 7; // Reduced from 8
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  
  metrics.forEach(([label, value]) => {
    if (yPosition > pageHeight - 30) {
      pdf.addPage();
      yPosition = margin + 25;
    }
    
    pdf.text(label, margin, yPosition);
    pdf.setFont('helvetica', 'normal');
    pdf.text(value, margin + colWidth, yPosition);
    pdf.setFont('helvetica', 'bold');
    yPosition += rowHeight;
  });
  
  return yPosition + 10;
};

const addAggregateStatistics = async (
  pdf: jsPDF,
  stats: AggregateStats[],
  pageWidth: number,
  pageHeight: number,
  margin: number,
  yPosition: number,
  maxPages: number
): Promise<number> => {
  if (yPosition > pageHeight - 100) {
    // No page limit restrictions - always add new page when needed
    pdf.addPage();
    yPosition = margin + 25;
  }
  
  pdf.setFontSize(15); // Reduced from 16
  pdf.setFont('helvetica', 'bold');
  pdf.text('Aggregate Statistics by Endpoint', margin, yPosition);
  yPosition += 8; // Reduced from 10
  
  if (stats.length === 0) {
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('No statistics available', margin, yPosition);
    return yPosition + 10;
  }
  
  // Create a table header
  const headers = ['Endpoint', 'Samples', 'Avg (ms)', 'Min (ms)', 'Max (ms)', 'Error Rate (%)', 'Throughput (/sec)'];
  const colWidths = [40, 20, 25, 25, 25, 30, 30];
  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'bold');
  
  let xPos = margin;
  headers.forEach((header, index) => {
    pdf.text(header, xPos, yPosition);
    xPos += colWidths[index];
  });
  yPosition += 6;
  
  // Add data rows
  pdf.setFont('helvetica', 'normal');
  stats.forEach((stat) => {
    if (yPosition > pageHeight - 30) {
      // No page limit restrictions - always add new page when needed
      pdf.addPage();
      yPosition = margin + 25;
    }
    
    xPos = margin;
    const rowData = [
      stat.label.length > 20 ? stat.label.substring(0, 20) + '...' : stat.label,
      stat.samples.toString(),
      stat.average.toFixed(2),
      stat.min.toString(),
      stat.max.toString(),
      stat.errorRate.toFixed(2),
      stat.throughput.toFixed(2)
    ];
    
    rowData.forEach((data, index) => {
      pdf.text(data, xPos, yPosition);
      xPos += colWidths[index];
    });
    yPosition += 4; // Reduced from 5
  });
  
  return yPosition + 10;
};

const addErrorAnalysis = async (
  pdf: jsPDF,
  results: JMeterResult[],
  pageWidth: number,
  pageHeight: number,
  margin: number,
  yPosition: number,
  maxPages: number
): Promise<number> => {
  if (yPosition > pageHeight - 80) {
    // No page limit restrictions - always add new page when needed
    pdf.addPage();
    yPosition = margin + 25;
  }
  
  pdf.setFontSize(15); // Reduced from 16
  pdf.setFont('helvetica', 'bold');
  pdf.text('Error Distribution Analysis', margin, yPosition);
  yPosition += 8; // Reduced from 10
  
  // Helper function to determine if a response is actually an error (consistent with ErrorDistributionChart)
  const isActualError = (result: JMeterResult): boolean => {
    // Parse response code as number
    const code = parseInt(result.responseCode);
    
    // HTTP 4xx and 5xx are definitely errors
    if (!isNaN(code) && code >= 400) {
      return true;
    }
    
    // Connection failures (no response code or 0)
    if (result.responseCode === '' || result.responseCode === '0') {
      return true;
    }
    
    // If success flag is false AND it's not a 2xx/3xx response, it's an error
    if (result.success === false) {
      // But double-check: if it's HTTP 200-399, it shouldn't be an error
      if (!isNaN(code) && code >= 200 && code < 400) {
        return false; // This is likely a data parsing issue, treat as success
      }
      return true;
    }
    
    return false;
  };

  const errors = results.filter(r => isActualError(r));
  const errorDistribution = errors.reduce((acc, curr) => {
    // Handle empty or invalid response codes
    let responseCode = curr.responseCode;
    if (!responseCode || responseCode === '' || responseCode === '0') {
      responseCode = 'Connection Failed';
    }
    
    const key = `${responseCode} - ${curr.responseMessage || 'No Message'}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const sortedErrors = Object.entries(errorDistribution)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10);
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Error Type', margin, yPosition);
  pdf.text('Count', margin + 120, yPosition);
  pdf.text('Percentage', margin + 180, yPosition);
  yPosition += 6;
  
  pdf.setFont('helvetica', 'normal');
  sortedErrors.forEach(([error, count]) => {
    if (yPosition > pageHeight - 30) {
      // No page limit restrictions - always add new page when needed
      pdf.addPage();
      yPosition = margin + 25;
    }
    
    const percentage = ((count / errors.length) * 100).toFixed(2);
    const errorText = error.length > 50 ? error.substring(0, 50) + '...' : error;
    
    pdf.text(errorText, margin, yPosition);
    pdf.text(count.toString(), margin + 120, yPosition);
    pdf.text(`${percentage}%`, margin + 180, yPosition);
    yPosition += 5;
  });
  
  return yPosition + 10;
};

const addNetworkTrafficAnalysis = async (
  pdf: jsPDF,
  results: JMeterResult[],
  pageWidth: number,
  pageHeight: number,
  margin: number,
  yPosition: number,
  maxPages: number
): Promise<number> => {
  if (yPosition > pageHeight - 60) {
    // No page limit restrictions - always add new page when needed
    pdf.addPage();
    yPosition = margin + 25;
  }
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Network Traffic Analysis', margin, yPosition);
  yPosition += 10;
  
  const totalBytes = results.reduce((acc, curr) => acc + curr.bytes, 0);
  const avgBytes = totalBytes / results.length;
  const duration = results.length > 1 ? (results[results.length - 1].timeStamp - results[0].timeStamp) / 1000 : 1;
  const bandwidth = totalBytes / duration / 1024; // KB/sec
  
  const metrics = [
    ['Total Data Transferred', `${(totalBytes / 1024 / 1024).toFixed(2)} MB`],
    ['Average Response Size', `${(avgBytes / 1024).toFixed(2)} KB`],
    ['Bandwidth Usage', `${bandwidth.toFixed(2)} KB/sec`],
    ['Data Transfer Rate', `${(totalBytes / duration / 1024 / 1024).toFixed(2)} MB/sec`]
  ];
  
  const colWidth = (pageWidth - 2 * margin) / 2;
  const rowHeight = 8;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  
  metrics.forEach(([label, value]) => {
    if (yPosition > pageHeight - 30) {
      pdf.addPage();
      yPosition = margin + 25;
    }
    
    pdf.text(label, margin, yPosition);
    pdf.setFont('helvetica', 'normal');
    pdf.text(value, margin + colWidth, yPosition);
    pdf.setFont('helvetica', 'bold');
    yPosition += rowHeight;
  });
  
  return yPosition + 10;
};

const addLogAnalysis = async (
  pdf: jsPDF,
  logAnalysis: LogAnalysis,
  pageWidth: number,
  pageHeight: number,
  margin: number,
  yPosition: number,
  maxPages: number
): Promise<number> => {
  if (yPosition > pageHeight - 80) {
    // No page limit restrictions - always add new page when needed
    pdf.addPage();
    yPosition = margin + 25;
  }
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Log Analysis Summary', margin, yPosition);
  yPosition += 10;
  
  const metrics = [
    ['Total Log Entries', logAnalysis.entries.length.toString()],
    ['Error Count', logAnalysis.errorCount.toString()],
    ['Warning Count', logAnalysis.warningCount.toString()],
    ['Error Rate', `${((logAnalysis.errorCount / logAnalysis.entries.length) * 100).toFixed(2)}%`]
  ];
  
  const colWidth = (pageWidth - 2 * margin) / 2;
  const rowHeight = 8;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  
  metrics.forEach(([label, value]) => {
    if (yPosition > pageHeight - 30) {
      pdf.addPage();
      yPosition = margin + 25;
    }
    
    pdf.text(label, margin, yPosition);
    pdf.setFont('helvetica', 'normal');
    pdf.text(value, margin + colWidth, yPosition);
    pdf.setFont('helvetica', 'bold');
    yPosition += rowHeight;
  });
  
  // Top sources
  yPosition += 5;
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Top Log Sources:', margin, yPosition);
  yPosition += 6;
  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  Object.entries(logAnalysis.sourceDistribution)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .forEach(([source, count]) => {
      if (yPosition > pageHeight - 30) {
        pdf.addPage();
        yPosition = margin + 25;
      }
      pdf.text(`${source}: ${count} entries`, margin + 5, yPosition);
      yPosition += 4;
    });
  
  return yPosition + 10;
};

const addPageNumbers = (pdf: jsPDF, pageWidth: number, pageHeight: number): void => {
  const pageCount = pdf.getNumberOfPages();
  
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
  }
};

// Function to add charts to PDF
const addChartsToPDF = async (
  pdf: jsPDF,
  pageWidth: number,
  pageHeight: number,
  margin: number,
  yPosition: number,
  maxPages: number
): Promise<number> => {
  try {
    console.log('Adding charts to PDF...');
    
         // Wait a bit more for charts to be fully rendered
     await new Promise(resolve => setTimeout(resolve, 2000));
    
         // Find all chart elements - this will now return only unique charts
     const chartElements = findChartElements(document.body);
     console.log(`Found ${chartElements.length} unique chart elements`);
     
     if (chartElements.length === 0) {
       console.log('No charts found to capture');
       return yPosition;
     }
    
    // Original logic for data-chart elements
    // Add charts section header
    if (yPosition > pageHeight - 50) {
      // No page limit restrictions - always add new page when needed
      pdf.addPage();
      yPosition = margin + 25;
    }
    
    pdf.setFontSize(15); // Reduced from 16
    pdf.setFont('helvetica', 'bold');
    pdf.text('Performance Charts', margin, yPosition);
    yPosition += 12; // Reduced from 15
    
         // Capture and add ALL charts - NO LIMITS for complete coverage
     for (let i = 0; i < chartElements.length; i++) {
      const chartElement = chartElements[i];
      const chartType = chartElement.getAttribute('data-chart') || `Chart ${i + 1}`;
      
      try {
        console.log(`Capturing chart: ${chartType}`);
        
        // Check if we need a new page
        if (yPosition > pageHeight - 100) {
          // No page limit restrictions - always add new page when needed
          pdf.addPage();
          yPosition = margin + 25;
        }
        
        // Add chart title
        pdf.setFontSize(11); // Reduced from 12
        pdf.setFont('helvetica', 'bold');
        pdf.text(chartType.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()), margin, yPosition);
        yPosition += 6; // Reduced from 8
        
        // Capture chart image with higher quality
        const imageData = await captureChartElement(chartElement, {
          scale: 2,
          quality: 0.9,
          backgroundColor: '#ffffff'
        });
        
        // Add image to PDF
        const img = new Image();
        img.src = imageData;
        
        await new Promise<void>((resolve, reject) => {
          img.onload = () => {
            try {
              // Optimize image size to fit more charts per page
              const imgWidth = 140; // mm - reduced from 160
              const imgHeight = (img.height * imgWidth) / img.width;
              
              // Check if image fits on current page
              if (yPosition + imgHeight > pageHeight - 15) {
                // No page limit restrictions - always add new page when needed
                pdf.addPage();
                yPosition = margin + 25;
              }
              
              pdf.addImage(imageData, 'PNG', margin, yPosition, imgWidth, imgHeight);
              yPosition += imgHeight + 8; // Reduced spacing from 10 to 8
              resolve();
            } catch (error) {
              reject(error);
            }
          };
          img.onerror = reject;
        });
        
      } catch (error) {
        console.error(`Failed to capture chart ${chartType}:`, error);
        // Continue with next chart
        yPosition += 20;
      }
    }
    
    console.log('Charts added to PDF successfully');
    return yPosition;
    
  } catch (error) {
    console.error('Error adding charts to PDF:', error);
    return yPosition;
  }
};

// Function to capture charts as images and add to PDF
export const captureChartAsImage = async (chartElement: HTMLElement): Promise<string> => {
  try {
    const canvas = await html2canvas(chartElement, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false
    });
    return canvas.toDataURL('image/png', 0.9);
  } catch (error) {
    console.error('Error capturing chart:', error);
    throw new Error('Failed to capture chart image');
  }
};
