import jsPDF from 'jspdf';
import { JMeterResult, AggregateStats, LogAnalysis, PDFExportOptions } from '../types';
import { exportComprehensivePDF } from './comprehensivePdfExporter';

interface ChartData {
  labels: string[];
  values: number[];
  colors?: string[];
}

interface NetworkTrafficData {
  timestamp: number;
  bytesReceived: number;
  bytesSent: number;
  throughput: number;
}

export const exportEnhancedDashboardToPDF = async (
  results: JMeterResult[],
  stats: AggregateStats[],
  logAnalysis: LogAnalysis | null,
  options: PDFExportOptions = {}
): Promise<void> => {
  const {
    filename = 'enhanced-performance-report.pdf',
    title = 'Enhanced Performance Analysis Report',
    orientation = 'landscape',
    format = 'a4',
    margin = 15
  } = options;

  try {
    console.log('Starting comprehensive PDF export with all charts...');
    
    // Use the comprehensive PDF exporter for unlimited pages and all charts
    await exportComprehensivePDF(results, stats, logAnalysis, {
      filename,
      title,
      companyName: 'Performance Analysis Team',
      includeAllCharts: true,
      includeDetailedTables: true,
      includeRecommendations: true
    });
    
    return;
    
    // Add executive summary
    pdf.addPage();
    addExecutiveSummary(pdf, results, stats, logAnalysis, pageWidth, pageHeight, margin);
    
    // Add error distribution chart
    if (results.length > 0) {
      pdf.addPage();
      await addErrorDistributionChart(pdf, results, stats, pageWidth, pageHeight, margin);
    }
    
    // Add network traffic chart
    if (results.length > 0) {
      pdf.addPage();
      await addNetworkTrafficChart(pdf, results, pageWidth, pageHeight, margin);
    }
    
    // Add performance metrics
    if (stats.length > 0) {
      pdf.addPage();
      addPerformanceMetrics(pdf, stats, pageWidth, pageHeight, margin);
    }
    
    // Add log analysis if available
    if (logAnalysis) {
      pdf.addPage();
      addLogAnalysisSection(pdf, logAnalysis, pageWidth, pageHeight, margin);
    }
    
    // Add recommendations
    pdf.addPage();
    addRecommendations(pdf, results, stats, logAnalysis, pageWidth, pageHeight, margin);
    
    console.log('Saving enhanced PDF...');
    pdf.save(filename);
    console.log('Enhanced PDF export completed successfully!');
    
  } catch (error) {
    console.error('Error generating enhanced PDF:', error);
    throw new Error(`Failed to generate enhanced PDF report: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

const addTitlePage = (pdf: jsPDF, title: string, pageWidth: number, pageHeight: number, margin: number) => {
  // Title
  pdf.setFontSize(24);
  pdf.setFont('helvetica', 'bold');
  pdf.text(title, pageWidth / 2, 60, { align: 'center' });
  
  // Subtitle
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Comprehensive Performance Analysis', pageWidth / 2, 80, { align: 'center' });
  
  // Date
  pdf.setFontSize(12);
  pdf.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, 100, { align: 'center' });
  
  // Add a simple border
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.5);
  pdf.rect(margin, margin, pageWidth - 2 * margin, pageHeight - 2 * margin);
};

const addExecutiveSummary = (
  pdf: jsPDF, 
  results: JMeterResult[], 
  stats: AggregateStats[], 
  logAnalysis: LogAnalysis | null,
  pageWidth: number, 
  pageHeight: number, 
  margin: number
) => {
  let yPosition = margin + 10;
  
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Executive Summary', margin, yPosition);
  yPosition += 15;
  
  if (results.length > 0) {
    const totalRequests = results.length;
    const successfulRequests = results.filter(r => r.success).length;
    const errorRate = ((totalRequests - successfulRequests) / totalRequests) * 100;
    const avgResponseTime = results.reduce((acc, curr) => acc + curr.elapsed, 0) / totalRequests;
    const totalBytes = results.reduce((acc, curr) => acc + curr.bytes, 0);
    const testDuration = Math.max(...results.map(r => r.timeStamp)) - Math.min(...results.map(r => r.timeStamp));
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Performance Overview', margin, yPosition);
    yPosition += 8;
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`• Total Requests: ${totalRequests.toLocaleString()}`, margin + 5, yPosition);
    yPosition += 6;
    pdf.text(`• Successful Requests: ${successfulRequests.toLocaleString()} (${(100 - errorRate).toFixed(2)}%)`, margin + 5, yPosition);
    yPosition += 6;
    pdf.text(`• Failed Requests: ${(totalRequests - successfulRequests).toLocaleString()} (${errorRate.toFixed(2)}%)`, margin + 5, yPosition);
    yPosition += 6;
    pdf.text(`• Average Response Time: ${avgResponseTime.toFixed(2)} ms`, margin + 5, yPosition);
    yPosition += 6;
    pdf.text(`• Total Data Transferred: ${(totalBytes / 1024 / 1024).toFixed(2)} MB`, margin + 5, yPosition);
    yPosition += 6;
    pdf.text(`• Test Duration: ${(testDuration / 1000).toFixed(2)} seconds`, margin + 5, yPosition);
    yPosition += 10;
  }
  
  if (logAnalysis) {
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Log Analysis Overview', margin, yPosition);
    yPosition += 8;
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`• Total Log Entries: ${logAnalysis.entries.length.toLocaleString()}`, margin + 5, yPosition);
    yPosition += 6;
    pdf.text(`• Error Entries: ${logAnalysis.errorCount.toLocaleString()}`, margin + 5, yPosition);
    yPosition += 6;
    pdf.text(`• Warning Entries: ${logAnalysis.warningCount.toLocaleString()}`, margin + 5, yPosition);
    yPosition += 6;
    pdf.text(`• Log Error Rate: ${((logAnalysis.errorCount / logAnalysis.entries.length) * 100).toFixed(2)}%`, margin + 5, yPosition);
    yPosition += 10;
  }
  
  // Key findings
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Key Findings', margin, yPosition);
  yPosition += 8;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  
  if (results.length > 0) {
    const errorRate = ((results.length - results.filter(r => r.success).length) / results.length) * 100;
    const avgResponseTime = results.reduce((acc, curr) => acc + curr.elapsed, 0) / results.length;
    
    if (errorRate > 5) {
      pdf.text(`• High error rate detected (${errorRate.toFixed(2)}%) - requires immediate attention`, margin + 5, yPosition);
      yPosition += 6;
    }
    
    if (avgResponseTime > 2000) {
      pdf.text(`• Slow average response time (${avgResponseTime.toFixed(2)}ms) - performance optimization needed`, margin + 5, yPosition);
      yPosition += 6;
    }
    
    if (errorRate <= 1 && avgResponseTime <= 500) {
      pdf.text('• Excellent performance metrics - system performing within acceptable limits', margin + 5, yPosition);
      yPosition += 6;
    }
  }
};

const addErrorDistributionChart = async (
  pdf: jsPDF, 
  results: JMeterResult[], 
  stats: AggregateStats[],
  pageWidth: number, 
  pageHeight: number, 
  margin: number
) => {
  let yPosition = margin + 10;
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Error Distribution Analysis', margin, yPosition);
  yPosition += 15;
  
  // Calculate error distribution by response code
  const errorDistribution: Record<string, number> = {};
  const errorsByLabel: Record<string, number> = {};
  
  results.forEach(result => {
    if (!result.success) {
      errorDistribution[result.responseCode] = (errorDistribution[result.responseCode] || 0) + 1;
      errorsByLabel[result.label] = (errorsByLabel[result.label] || 0) + 1;
    }
  });
  
  // Error distribution by response code
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Errors by Response Code', margin, yPosition);
  yPosition += 10;
  
  if (Object.keys(errorDistribution).length > 0) {
    // Draw a simple bar chart
    const chartWidth = 200;
    const chartHeight = 80;
    const chartX = margin + 20;
    const chartY = yPosition;
    
    // Chart background
    pdf.setFillColor(245, 245, 245);
    pdf.rect(chartX, chartY, chartWidth, chartHeight, 'F');
    
    // Chart border
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.5);
    pdf.rect(chartX, chartY, chartWidth, chartHeight);
    
    // Draw bars
    const maxValue = Math.max(...Object.values(errorDistribution));
    const barWidth = chartWidth / Object.keys(errorDistribution).length;
    let barX = chartX;
    
    Object.entries(errorDistribution).forEach(([code, count], index) => {
      const barHeight = (count / maxValue) * (chartHeight - 20);
      
      // Bar
      pdf.setFillColor(220, 53, 69); // Red color for errors
      pdf.rect(barX + 2, chartY + chartHeight - barHeight - 10, barWidth - 4, barHeight, 'F');
      
      // Label
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.text(code, barX + barWidth / 2, chartY + chartHeight + 5, { align: 'center' });
      
      // Value
      pdf.text(count.toString(), barX + barWidth / 2, chartY + chartHeight - barHeight - 12, { align: 'center' });
      
      barX += barWidth;
    });
    
    yPosition += chartHeight + 20;
  } else {
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('No errors detected in the test results.', margin + 5, yPosition);
    yPosition += 10;
  }
  
  // Error distribution by endpoint
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Errors by Endpoint', margin, yPosition);
  yPosition += 10;
  
  if (Object.keys(errorsByLabel).length > 0) {
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    
    Object.entries(errorsByLabel)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .forEach(([label, count]) => {
        const errorRate = stats.find(s => s.label === label)?.errorRate || 0;
        pdf.text(`• ${label}: ${count} errors (${errorRate.toFixed(2)}% error rate)`, margin + 5, yPosition);
        yPosition += 5;
      });
  } else {
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('No endpoint-specific errors detected.', margin + 5, yPosition);
  }
};

const addNetworkTrafficChart = async (
  pdf: jsPDF, 
  results: JMeterResult[],
  pageWidth: number, 
  pageHeight: number, 
  margin: number
) => {
  let yPosition = margin + 10;
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Network Traffic Analysis', margin, yPosition);
  yPosition += 15;
  
  // Calculate network metrics
  const totalBytes = results.reduce((acc, curr) => acc + curr.bytes, 0);
  const avgBytesPerRequest = totalBytes / results.length;
  const testDuration = (Math.max(...results.map(r => r.timeStamp)) - Math.min(...results.map(r => r.timeStamp))) / 1000;
  const throughputBytesPerSecond = totalBytes / testDuration;
  
  // Network summary
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Network Summary', margin, yPosition);
  yPosition += 10;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`• Total Data Transferred: ${(totalBytes / 1024 / 1024).toFixed(2)} MB`, margin + 5, yPosition);
  yPosition += 6;
  pdf.text(`• Average Bytes per Request: ${avgBytesPerRequest.toFixed(2)} bytes`, margin + 5, yPosition);
  yPosition += 6;
  pdf.text(`• Network Throughput: ${(throughputBytesPerSecond / 1024).toFixed(2)} KB/s`, margin + 5, yPosition);
  yPosition += 6;
  pdf.text(`• Peak Bandwidth Usage: ${((throughputBytesPerSecond * 8) / 1024 / 1024).toFixed(2)} Mbps`, margin + 5, yPosition);
  yPosition += 15;
  
  // Traffic distribution by endpoint
  const trafficByLabel: Record<string, number> = {};
  results.forEach(result => {
    trafficByLabel[result.label] = (trafficByLabel[result.label] || 0) + result.bytes;
  });
  
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Traffic Distribution by Endpoint', margin, yPosition);
  yPosition += 10;
  
  // Draw traffic distribution chart
  const chartWidth = 250;
  const chartHeight = 100;
  const chartX = margin + 20;
  const chartY = yPosition;
  
  // Chart background
  pdf.setFillColor(245, 245, 245);
  pdf.rect(chartX, chartY, chartWidth, chartHeight, 'F');
  
  // Chart border
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.5);
  pdf.rect(chartX, chartY, chartWidth, chartHeight);
  
  // Draw bars for top endpoints
  const topEndpoints = Object.entries(trafficByLabel)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8);
  
  if (topEndpoints.length > 0) {
    const maxTraffic = Math.max(...topEndpoints.map(([, bytes]) => bytes));
    const barWidth = chartWidth / topEndpoints.length;
    let barX = chartX;
    
    topEndpoints.forEach(([label, bytes], index) => {
      const barHeight = (bytes / maxTraffic) * (chartHeight - 30);
      
      // Bar
      pdf.setFillColor(54, 162, 235); // Blue color for traffic
      pdf.rect(barX + 2, chartY + chartHeight - barHeight - 15, barWidth - 4, barHeight, 'F');
      
      // Label (truncated)
      pdf.setFontSize(7);
      pdf.setFont('helvetica', 'normal');
      const truncatedLabel = label.length > 15 ? label.substring(0, 12) + '...' : label;
      pdf.text(truncatedLabel, barX + barWidth / 2, chartY + chartHeight + 5, { align: 'center', angle: 45 });
      
      // Value
      pdf.setFontSize(6);
      pdf.text(`${(bytes / 1024).toFixed(0)}KB`, barX + barWidth / 2, chartY + chartHeight - barHeight - 17, { align: 'center' });
      
      barX += barWidth;
    });
  }
  
  yPosition += chartHeight + 25;
  
  // Traffic over time (simplified)
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Traffic Pattern Analysis', margin, yPosition);
  yPosition += 10;
  
  // Group results by time intervals (e.g., every 10 seconds)
  const timeIntervals: Record<number, number> = {};
  const minTime = Math.min(...results.map(r => r.timeStamp));
  
  results.forEach(result => {
    const interval = Math.floor((result.timeStamp - minTime) / 10000) * 10; // 10-second intervals
    timeIntervals[interval] = (timeIntervals[interval] || 0) + result.bytes;
  });
  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  
  const intervals = Object.entries(timeIntervals).slice(0, 5);
  intervals.forEach(([interval, bytes]) => {
    pdf.text(`• ${interval}s - ${(parseInt(interval) + 10)}s: ${(bytes / 1024).toFixed(2)} KB transferred`, margin + 5, yPosition);
    yPosition += 5;
  });
};

const addPerformanceMetrics = (
  pdf: jsPDF, 
  stats: AggregateStats[],
  pageWidth: number, 
  pageHeight: number, 
  margin: number
) => {
  let yPosition = margin + 10;
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Detailed Performance Metrics', margin, yPosition);
  yPosition += 15;
  
  // Performance table header
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Endpoint', margin, yPosition);
  pdf.text('Samples', margin + 80, yPosition);
  pdf.text('Avg (ms)', margin + 120, yPosition);
  pdf.text('Min (ms)', margin + 160, yPosition);
  pdf.text('Max (ms)', margin + 200, yPosition);
  pdf.text('Error %', margin + 240, yPosition);
  
  // Draw header line
  pdf.setLineWidth(0.3);
  pdf.line(margin, yPosition + 2, pageWidth - margin, yPosition + 2);
  yPosition += 8;
  
  // Performance data
  pdf.setFont('helvetica', 'normal');
  stats.slice(0, 15).forEach((stat) => {
    if (yPosition > pageHeight - 30) {
      pdf.addPage();
      yPosition = margin;
    }
    
    const truncatedLabel = stat.label.length > 25 ? stat.label.substring(0, 22) + '...' : stat.label;
    pdf.text(truncatedLabel, margin, yPosition);
    pdf.text(stat.samples.toString(), margin + 80, yPosition);
    pdf.text(stat.average.toFixed(1), margin + 120, yPosition);
    pdf.text(stat.min.toString(), margin + 160, yPosition);
    pdf.text(stat.max.toString(), margin + 200, yPosition);
    pdf.text(stat.errorRate.toFixed(2), margin + 240, yPosition);
    
    yPosition += 6;
  });
};

const addLogAnalysisSection = (
  pdf: jsPDF, 
  logAnalysis: LogAnalysis,
  pageWidth: number, 
  pageHeight: number, 
  margin: number
) => {
  let yPosition = margin + 10;
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Log Analysis Details', margin, yPosition);
  yPosition += 15;
  
  // Log summary
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Log Summary', margin, yPosition);
  yPosition += 8;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Total Entries: ${logAnalysis.entries.length.toLocaleString()}`, margin + 5, yPosition);
  yPosition += 6;
  pdf.text(`Error Entries: ${logAnalysis.errorCount.toLocaleString()}`, margin + 5, yPosition);
  yPosition += 6;
  pdf.text(`Warning Entries: ${logAnalysis.warningCount.toLocaleString()}`, margin + 5, yPosition);
  yPosition += 6;
  pdf.text(`Error Rate: ${((logAnalysis.errorCount / logAnalysis.entries.length) * 100).toFixed(2)}%`, margin + 5, yPosition);
  yPosition += 15;
  
  // Top error sources
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Top Error Sources', margin, yPosition);
  yPosition += 8;
  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  Object.entries(logAnalysis.sourceDistribution)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .forEach(([source, count]) => {
      pdf.text(`• ${source}: ${count} entries`, margin + 5, yPosition);
      yPosition += 5;
    });
};

const addRecommendations = (
  pdf: jsPDF, 
  results: JMeterResult[], 
  stats: AggregateStats[], 
  logAnalysis: LogAnalysis | null,
  pageWidth: number, 
  pageHeight: number, 
  margin: number
) => {
  let yPosition = margin + 10;
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Recommendations', margin, yPosition);
  yPosition += 15;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  
  if (results.length > 0) {
    const errorRate = ((results.length - results.filter(r => r.success).length) / results.length) * 100;
    const avgResponseTime = results.reduce((acc, curr) => acc + curr.elapsed, 0) / results.length;
    
    if (errorRate > 5) {
      pdf.text('• High Error Rate: Investigate failing endpoints and implement proper error handling', margin + 5, yPosition);
      yPosition += 6;
    }
    
    if (avgResponseTime > 2000) {
      pdf.text('• Slow Response Times: Consider database optimization, caching, or infrastructure scaling', margin + 5, yPosition);
      yPosition += 6;
    }
    
    // Check for slow endpoints
    const slowEndpoints = stats.filter(s => s.average > 3000);
    if (slowEndpoints.length > 0) {
      pdf.text(`• Slow Endpoints Detected: ${slowEndpoints.length} endpoints have response times > 3s`, margin + 5, yPosition);
      yPosition += 6;
    }
    
    // Network recommendations
    const totalBytes = results.reduce((acc, curr) => acc + curr.bytes, 0);
    const avgBytesPerRequest = totalBytes / results.length;
    
    if (avgBytesPerRequest > 100000) { // > 100KB per request
      pdf.text('• Large Response Sizes: Consider implementing response compression or pagination', margin + 5, yPosition);
      yPosition += 6;
    }
  }
  
  if (logAnalysis && logAnalysis.errorCount > 0) {
    pdf.text('• Log Errors Present: Review application logs for recurring error patterns', margin + 5, yPosition);
    yPosition += 6;
  }
  
  // General recommendations
  pdf.text('• Monitor key performance indicators continuously', margin + 5, yPosition);
  yPosition += 6;
  pdf.text('• Implement automated alerting for performance degradation', margin + 5, yPosition);
  yPosition += 6;
  pdf.text('• Regular performance testing should be part of the deployment pipeline', margin + 5, yPosition);
};