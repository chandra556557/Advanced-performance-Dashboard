import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { JMeterResult, AggregateStats, LogAnalysis } from '../types';
import { format } from 'date-fns';

interface ComprehensivePDFOptions {
  filename?: string;
  title?: string;
  companyName?: string;
  includeAllCharts?: boolean;
  includeDetailedTables?: boolean;
  includeRecommendations?: boolean;
}

export const exportComprehensivePDF = async (
  results: JMeterResult[],
  stats: AggregateStats[],
  logAnalysis: LogAnalysis | null,
  options: ComprehensivePDFOptions = {}
) => {
  const {
    filename = `comprehensive-performance-report-${new Date().toISOString().split('T')[0]}.pdf`,
    title = 'Comprehensive Performance Analysis Report',
    companyName = 'Performance Analysis Team',
    includeAllCharts = true,
    includeDetailedTables = true,
    includeRecommendations = true
  } = options;

  // Create PDF with A4 landscape for better chart visibility
  const pdf = new jsPDF('landscape', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  let currentY = margin;

  // Helper function to add new page if needed
  const checkPageBreak = (requiredHeight: number) => {
    if (currentY + requiredHeight > pageHeight - margin) {
      pdf.addPage();
      currentY = margin;
      return true;
    }
    return false;
  };

  // Helper function to add text with word wrap
  const addText = (text: string, x: number, y: number, options: any = {}) => {
    const lines = pdf.splitTextToSize(text, options.maxWidth || pageWidth - 2 * margin);
    pdf.text(lines, x, y);
    return lines.length * (options.lineHeight || 7);
  };

  try {
    // TITLE PAGE
    pdf.setFontSize(28);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, pageWidth / 2, 60, { align: 'center' });
    
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'normal');
    pdf.text(companyName, pageWidth / 2, 80, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, 100, { align: 'center' });
    
    // Add summary box
    pdf.setDrawColor(0, 123, 255);
    pdf.setLineWidth(1);
    pdf.rect(margin, 120, pageWidth - 2 * margin, 60);
    
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Report Summary', margin + 10, 135);
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    const totalRequests = results.length;
    const successfulRequests = results.filter(r => r.success).length;
    const errorRate = ((totalRequests - successfulRequests) / totalRequests) * 100;
    const avgResponseTime = results.reduce((acc, curr) => acc + curr.elapsed, 0) / totalRequests;
    
    pdf.text(`Total Requests: ${totalRequests.toLocaleString()}`, margin + 10, 150);
    pdf.text(`Success Rate: ${((successfulRequests / totalRequests) * 100).toFixed(2)}%`, margin + 10, 160);
    pdf.text(`Average Response Time: ${avgResponseTime.toFixed(2)} ms`, margin + 10, 170);
    
    if (logAnalysis) {
      pdf.text(`Log Entries: ${logAnalysis.entries.length.toLocaleString()}`, margin + 150, 150);
      pdf.text(`Log Errors: ${logAnalysis.errorCount.toLocaleString()}`, margin + 150, 160);
      pdf.text(`Log Warnings: ${logAnalysis.warningCount.toLocaleString()}`, margin + 150, 170);
    }

    // TABLE OF CONTENTS
    pdf.addPage();
    currentY = margin;
    
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Table of Contents', margin, currentY);
    currentY += 20;
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    const tocItems = [
      '1. Executive Summary',
      '2. Performance Overview',
      '3. Response Time Analysis',
      '4. Throughput Analysis',
      '5. Error Distribution Analysis',
      '6. Network Traffic Analysis',
      '7. Thread Activity Analysis',
      '8. Detailed Performance Metrics',
      '9. Aggregate Statistics Table'
    ];
    
    if (logAnalysis) {
      tocItems.push(
        '10. Log Analysis Overview',
        '11. Error Pattern Analysis',
        '12. Log Time Distribution',
        '13. Log Source Analysis'
      );
    }
    
    if (includeRecommendations) {
      tocItems.push('14. Performance Recommendations');
    }
    
    tocItems.forEach((item, index) => {
      pdf.text(item, margin, currentY + (index * 10));
    });

    // EXECUTIVE SUMMARY
    pdf.addPage();
    currentY = margin;
    
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.text('1. Executive Summary', margin, currentY);
    currentY += 15;
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    
    const executiveSummary = `
This comprehensive performance analysis report provides detailed insights into the system's performance characteristics based on ${totalRequests.toLocaleString()} test requests.

Key Findings:
• Overall success rate: ${((successfulRequests / totalRequests) * 100).toFixed(2)}%
• Average response time: ${avgResponseTime.toFixed(2)} ms
• Error rate: ${errorRate.toFixed(2)}%
• Total data transferred: ${(results.reduce((acc, curr) => acc + curr.bytes, 0) / 1024 / 1024).toFixed(2)} MB
• Peak concurrent threads: ${Math.max(...results.map(r => r.allThreads || 0))}

${logAnalysis ? `Log Analysis Summary:
• Total log entries analyzed: ${logAnalysis.entries.length.toLocaleString()}
• Error entries: ${logAnalysis.errorCount.toLocaleString()} (${((logAnalysis.errorCount / logAnalysis.entries.length) * 100).toFixed(2)}%)
• Warning entries: ${logAnalysis.warningCount.toLocaleString()} (${((logAnalysis.warningCount / logAnalysis.entries.length) * 100).toFixed(2)}%)
• Unique error sources: ${Object.keys(logAnalysis.sourceDistribution).length}` : ''}
    `;
    
    currentY += addText(executiveSummary.trim(), margin, currentY, { maxWidth: pageWidth - 2 * margin, lineHeight: 6 });

    // CAPTURE AND ADD ALL CHARTS
    if (includeAllCharts) {
      // Expand all sections to ensure charts are visible
      const expandAllButton = document.querySelector('[data-expand-all]') as HTMLButtonElement;
      if (expandAllButton) {
        expandAllButton.click();
      }
      
      // Wait for charts to render
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Chart sections to capture
      const chartSections = [
        { selector: '[data-chart="hits-per-second"]', title: '2. Performance Overview - Hits Per Second' },
        { selector: '[data-chart="response-time-distribution"]', title: '3. Response Time Analysis' },
        { selector: '[data-chart="active-threads"]', title: '7. Thread Activity Analysis' },
        { selector: '[data-chart="error-distribution"]', title: '5. Error Distribution Analysis' },
        { selector: '[data-chart="network-traffic"]', title: '6. Network Traffic Analysis' },
        { selector: '[data-chart="aggregate-statistics"]', title: '8. Detailed Performance Metrics' }
      ];
      
      // Add custom charts
      const errorDistributionChart = document.querySelector('.error-distribution-chart');
      const networkTrafficChart = document.querySelector('.network-traffic-chart');
      
      if (errorDistributionChart) {
        chartSections.push({ selector: '.error-distribution-chart', title: '5.1. Enhanced Error Distribution' });
      }
      
      if (networkTrafficChart) {
        chartSections.push({ selector: '.network-traffic-chart', title: '6.1. Enhanced Network Traffic' });
      }
      
      // Capture each chart section
      for (const section of chartSections) {
        const element = document.querySelector(section.selector) as HTMLElement;
        if (element) {
          pdf.addPage();
          currentY = margin;
          
          // Add section title
          pdf.setFontSize(16);
          pdf.setFont('helvetica', 'bold');
          pdf.text(section.title, margin, currentY);
          currentY += 15;
          
          try {
            // Capture the chart
            const canvas = await html2canvas(element, {
              scale: 2,
              useCORS: true,
              allowTaint: true,
              backgroundColor: '#ffffff',
              width: element.offsetWidth,
              height: element.offsetHeight
            });
            
            // Calculate dimensions to fit page
            const imgWidth = pageWidth - 2 * margin;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            
            // Check if image fits on current page
            if (currentY + imgHeight > pageHeight - margin) {
              pdf.addPage();
              currentY = margin;
              pdf.text(section.title, margin, currentY);
              currentY += 15;
            }
            
            // Add image to PDF
            const imgData = canvas.toDataURL('image/png');
            pdf.addImage(imgData, 'PNG', margin, currentY, imgWidth, imgHeight);
            
            // Add description based on chart type
            currentY += imgHeight + 10;
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            
            let description = '';
            if (section.selector.includes('hits-per-second')) {
              description = 'This chart shows the number of requests processed per second over time, indicating system throughput patterns.';
            } else if (section.selector.includes('response-time')) {
              description = 'Response time analysis showing both time series data and distribution histogram for performance assessment.';
            } else if (section.selector.includes('threads')) {
              description = 'Active thread count over time, showing concurrency levels and resource utilization patterns.';
            } else if (section.selector.includes('error')) {
              description = 'Error distribution analysis showing error types, frequencies, and patterns for troubleshooting.';
            } else if (section.selector.includes('network')) {
              description = 'Network traffic analysis showing data transfer patterns, bandwidth utilization, and response sizes.';
            }
            
            if (description) {
              currentY += addText(description, margin, currentY, { maxWidth: pageWidth - 2 * margin });
            }
            
          } catch (error) {
            console.warn(`Failed to capture chart ${section.selector}:`, error);
            pdf.setFontSize(10);
            pdf.text(`Chart capture failed: ${section.selector}`, margin, currentY);
            currentY += 10;
          }
        }
      }
      
      // Log Analysis Charts (if available)
      if (logAnalysis) {
        const logChartSections = [
          { selector: '[data-chart="log-levels"]', title: '10. Log Analysis Overview' },
          { selector: '[data-chart="error-patterns"]', title: '11. Error Pattern Analysis' },
          { selector: '[data-chart="time-distribution"]', title: '12. Log Time Distribution' },
          { selector: '[data-chart="source-distribution"]', title: '13. Log Source Analysis' }
        ];
        
        for (const section of logChartSections) {
          const element = document.querySelector(section.selector) as HTMLElement;
          if (element) {
            pdf.addPage();
            currentY = margin;
            
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.text(section.title, margin, currentY);
            currentY += 15;
            
            try {
              const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff'
              });
              
              const imgWidth = pageWidth - 2 * margin;
              const imgHeight = (canvas.height * imgWidth) / canvas.width;
              
              const imgData = canvas.toDataURL('image/png');
              pdf.addImage(imgData, 'PNG', margin, currentY, imgWidth, imgHeight);
              
            } catch (error) {
              console.warn(`Failed to capture log chart ${section.selector}:`, error);
            }
          }
        }
      }
    }

    // DETAILED STATISTICS TABLE
    if (includeDetailedTables && stats.length > 0) {
      pdf.addPage();
      currentY = margin;
      
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('9. Aggregate Statistics Table', margin, currentY);
      currentY += 15;
      
      // Table headers
      const headers = ['Label', 'Samples', 'Avg (ms)', 'Min', 'Max', '90%', '95%', '99%', 'Error %', 'Throughput'];
      const colWidth = (pageWidth - 2 * margin) / headers.length;
      
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      
      // Draw header row
      headers.forEach((header, index) => {
        pdf.text(header, margin + (index * colWidth) + 2, currentY);
      });
      currentY += 8;
      
      // Draw header line
      pdf.setLineWidth(0.5);
      pdf.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 5;
      
      // Table data
      pdf.setFont('helvetica', 'normal');
      stats.forEach((stat, rowIndex) => {
        if (currentY > pageHeight - 30) {
          pdf.addPage();
          currentY = margin;
          
          // Redraw headers on new page
          pdf.setFont('helvetica', 'bold');
          headers.forEach((header, index) => {
            pdf.text(header, margin + (index * colWidth) + 2, currentY);
          });
          currentY += 8;
          pdf.line(margin, currentY, pageWidth - margin, currentY);
          currentY += 5;
          pdf.setFont('helvetica', 'normal');
        }
        
        const rowData = [
          stat.label.length > 15 ? stat.label.substring(0, 15) + '...' : stat.label,
          stat.samples.toString(),
          stat.average.toFixed(0),
          stat.min.toString(),
          stat.max.toString(),
          stat.percentile90.toString(),
          stat.percentile95.toString(),
          stat.percentile99.toString(),
          stat.errorRate.toFixed(1) + '%',
          stat.throughput.toFixed(1)
        ];
        
        rowData.forEach((data, colIndex) => {
          pdf.text(data, margin + (colIndex * colWidth) + 2, currentY);
        });
        
        currentY += 6;
        
        // Alternate row background (visual separator)
        if (rowIndex % 2 === 0) {
          pdf.setFillColor(245, 245, 245);
          pdf.rect(margin, currentY - 6, pageWidth - 2 * margin, 6, 'F');
        }
      });
    }

    // PERFORMANCE RECOMMENDATIONS
    if (includeRecommendations) {
      pdf.addPage();
      currentY = margin;
      
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('14. Performance Recommendations', margin, currentY);
      currentY += 15;
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      
      const recommendations = [];
      
      // Generate recommendations based on data
      if (errorRate > 5) {
        recommendations.push('• High error rate detected. Investigate error patterns and implement proper error handling.');
      }
      
      if (avgResponseTime > 2000) {
        recommendations.push('• Average response time is high. Consider optimizing database queries and caching strategies.');
      }
      
      const maxResponseTime = Math.max(...results.map(r => r.elapsed));
      if (maxResponseTime > 10000) {
        recommendations.push('• Very high maximum response times detected. Implement timeout mechanisms and investigate bottlenecks.');
      }
      
      const throughput = (totalRequests / (results[results.length - 1].timeStamp - results[0].timeStamp)) * 1000;
      if (throughput < 10) {
        recommendations.push('• Low throughput detected. Consider scaling infrastructure and optimizing application performance.');
      }
      
      if (logAnalysis && logAnalysis.errorCount > logAnalysis.entries.length * 0.1) {
        recommendations.push('• High log error rate. Review application logs and implement better error handling.');
      }
      
      // Default recommendations
      recommendations.push(
        '• Implement comprehensive monitoring and alerting for key performance metrics.',
        '• Set up automated performance testing in CI/CD pipeline.',
        '• Consider implementing caching strategies for frequently accessed data.',
        '• Monitor resource utilization (CPU, memory, disk I/O) during peak loads.',
        '• Implement proper load balancing and auto-scaling mechanisms.',
        '• Regular performance testing with realistic data volumes and user patterns.'
      );
      
      recommendations.forEach(rec => {
        currentY += addText(rec, margin, currentY, { maxWidth: pageWidth - 2 * margin, lineHeight: 8 });
        currentY += 5;
      });
    }

    // FOOTER ON LAST PAGE
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'italic');
    pdf.text(`Report generated by Performance Analysis Dashboard - ${new Date().toLocaleString()}`, 
             pageWidth / 2, pageHeight - 10, { align: 'center' });

    // Save the PDF
    pdf.save(filename);
    
    console.log(`Comprehensive PDF report generated: ${filename}`);
    
  } catch (error) {
    console.error('Error generating comprehensive PDF:', error);
    throw new Error(`Failed to generate comprehensive PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};