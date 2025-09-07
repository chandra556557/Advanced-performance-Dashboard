import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { JMeterResult, AggregateStats, LogAnalysis, PDFExportOptions } from '../types';

export const exportDashboardToPDF = async (
  element: HTMLElement,
  options: PDFExportOptions = {}
): Promise<void> => {
  const {
    filename = 'dashboard-report.pdf',
    title = 'Performance Analysis Dashboard Report',
    orientation = 'portrait',
    format = 'a4',
    margin = 20
  } = options;

  try {
    console.log('Starting dashboard PDF export...');
    
    // Create a temporary container for better PDF layout
    const tempContainer = document.createElement('div');
    tempContainer.style.position = 'absolute';
    tempContainer.style.left = '-9999px';
    tempContainer.style.top = '0';
    tempContainer.style.width = '1200px'; // Fixed width for consistent layout
    tempContainer.style.backgroundColor = 'white';
    tempContainer.style.padding = '20px';
    tempContainer.style.fontFamily = 'Arial, sans-serif';
    tempContainer.style.color = 'black';
    
    // Clone the dashboard content
    const clonedElement = element.cloneNode(true) as HTMLElement;
    clonedElement.style.width = '100%';
    clonedElement.style.height = 'auto';
    clonedElement.style.backgroundColor = 'white';
    clonedElement.style.color = 'black';
    
    // Remove sidebar and navigation elements
    const sidebarElements = clonedElement.querySelectorAll('[class*="sidebar"], [class*="Sidebar"]');
    sidebarElements.forEach(el => {
      if (el instanceof HTMLElement) {
        el.style.display = 'none';
      }
    });
    
    // Remove any interactive elements and shadows for cleaner PDF
    const interactiveElements = clonedElement.querySelectorAll('button, input, select, .hover\\:shadow-lg, [class*="hover"]');
    interactiveElements.forEach(el => {
      if (el instanceof HTMLElement) {
        el.style.display = 'none';
      }
    });
    
    // Remove shadows and hover effects
    const shadowElements = clonedElement.querySelectorAll('[class*="shadow"]');
    shadowElements.forEach(el => {
      if (el instanceof HTMLElement) {
        el.style.boxShadow = 'none';
      }
    });

    // Remove background colors that might interfere
    const bgElements = clonedElement.querySelectorAll('[class*="bg-gray"]');
    bgElements.forEach(el => {
      if (el instanceof HTMLElement) {
        el.style.backgroundColor = 'white';
      }
    });

    tempContainer.appendChild(clonedElement);
    document.body.appendChild(tempContainer);

    console.log('Waiting for content to render...');
    // Wait a bit for any dynamic content to render
    await new Promise(resolve => setTimeout(resolve, 1000));

    console.log('Generating PDF...');
    // Generate PDF
    const pdf = new jsPDF(orientation, 'mm', format);
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Add title page
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, pageWidth / 2, 40, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, 60, { align: 'center' });
    
    console.log('Capturing dashboard content...');
    // Capture the dashboard content with better settings
    const canvas = await html2canvas(tempContainer, {
      scale: 1.5, // Reduced scale for better performance
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: 1200,
      height: tempContainer.scrollHeight,
      logging: false, // Disable logging for better performance
      removeContainer: false,
      foreignObjectRendering: false // Disable for better compatibility
    });

    console.log('Canvas captured, dimensions:', canvas.width, 'x', canvas.height);
    // Calculate dimensions
    const imgWidth = pageWidth - (margin * 2);
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    console.log('Adding image to PDF...');
    // Add content to PDF
    const imgData = canvas.toDataURL('image/png', 0.8); // Reduced quality for smaller file size
    
    // Split content across multiple pages if needed
    let heightLeft = imgHeight;
    let position = margin;
    let page = 1;
    
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
    heightLeft -= (pageHeight - margin * 2);
    
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
      heightLeft -= (pageHeight - margin * 2);
      page++;
    }

    console.log('Cleaning up...');
    // Clean up
    document.body.removeChild(tempContainer);
    
    console.log('Saving PDF...');
    // Save the PDF
    pdf.save(filename);
    
    console.log('PDF export completed successfully!');
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error(`Failed to generate PDF report: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const exportLogAnalysisToPDF = async (
  logAnalysis: LogAnalysis,
  options: PDFExportOptions = {}
): Promise<void> => {
  const {
    filename = 'log-analysis-report.pdf',
    title = 'Log Analysis Report',
    orientation = 'portrait',
    format = 'a4',
    margin = 20
  } = options;

  try {
    console.log('Starting log analysis PDF export...');
    
    const pdf = new jsPDF(orientation, 'mm', format);
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Add title
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, pageWidth / 2, 30, { align: 'center' });
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, 40, { align: 'center' });
    
    let yPosition = 60;
    
    // Summary section
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Summary', margin, yPosition);
    yPosition += 10;
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total Entries: ${logAnalysis.entries.length}`, margin, yPosition);
    yPosition += 6;
    pdf.text(`Errors: ${logAnalysis.errorCount}`, margin, yPosition);
    yPosition += 6;
    pdf.text(`Warnings: ${logAnalysis.warningCount}`, margin, yPosition);
    yPosition += 6;
    pdf.text(`Error Rate: ${((logAnalysis.errorCount / logAnalysis.entries.length) * 100).toFixed(2)}%`, margin, yPosition);
    yPosition += 15;
    
    // Source distribution
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Source Distribution', margin, yPosition);
    yPosition += 8;
    
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    Object.entries(logAnalysis.sourceDistribution)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .forEach(([source, count]) => {
        pdf.text(`${source}: ${count}`, margin + 5, yPosition);
        yPosition += 5;
      });
    
    yPosition += 10;
    
    // Error entries (first 50)
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Error Entries (First 50)', margin, yPosition);
    yPosition += 8;
    
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    logAnalysis.entries
      .filter((entry) => entry.level === 'ERROR')
      .slice(0, 50)
      .forEach((entry) => {
        const text = `${entry.timestamp} - ${entry.source}: ${entry.message.substring(0, 80)}...`;
        if (yPosition > pageHeight - 20) {
          pdf.addPage();
          yPosition = margin;
        }
        pdf.text(text, margin, yPosition);
        yPosition += 4;
      });
    
    console.log('Saving log analysis PDF...');
    pdf.save(filename);
    console.log('Log analysis PDF export completed successfully!');
    
  } catch (error) {
    console.error('Error generating log analysis PDF:', error);
    throw new Error(`Failed to generate log analysis PDF report: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// New function for exporting dashboard content without sidebar
export const exportDashboardContentToPDF = async (
  results: JMeterResult[],
  stats: AggregateStats[],
  logAnalysis: LogAnalysis | null,
  options: PDFExportOptions = {}
): Promise<void> => {
  const {
    filename = 'dashboard-content-report.pdf',
    title = 'Performance Analysis Report',
    orientation = 'landscape', // Use landscape for better chart display
    format = 'a4',
    margin = 15
  } = options;

  try {
    console.log('Starting dashboard content PDF export...');
    console.log('Results count:', results.length);
    console.log('Stats count:', stats.length);
    console.log('Log analysis:', logAnalysis ? 'present' : 'none');
    
    const pdf = new jsPDF(orientation, 'mm', format);
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Add title
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, pageWidth / 2, 20, { align: 'center' });
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, 30, { align: 'center' });
    
    let yPosition = 45;
    
    if (results.length > 0) {
      // Performance Summary
      const totalRequests = results.length;
      const successfulRequests = results.filter(r => r.success).length;
      const errorRate = ((totalRequests - successfulRequests) / totalRequests) * 100;
      const avgResponseTime = results.reduce((acc, curr) => acc + curr.elapsed, 0) / totalRequests;
      
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Performance Summary', margin, yPosition);
      yPosition += 8;
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Total Requests: ${totalRequests.toLocaleString()}`, margin, yPosition);
      yPosition += 5;
      pdf.text(`Successful Requests: ${successfulRequests.toLocaleString()}`, margin, yPosition);
      yPosition += 5;
      pdf.text(`Error Rate: ${errorRate.toFixed(2)}%`, margin, yPosition);
      yPosition += 5;
      pdf.text(`Average Response Time: ${avgResponseTime.toFixed(2)} ms`, margin, yPosition);
      yPosition += 10;
      
      // Stats by Label
      if (stats.length > 0) {
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Performance by Endpoint', margin, yPosition);
        yPosition += 8;
        
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        stats.forEach((stat) => {
          if (yPosition > pageHeight - 30) {
            pdf.addPage();
            yPosition = margin;
          }
          pdf.text(`${stat.label}:`, margin, yPosition);
          yPosition += 4;
          pdf.text(`  Samples: ${stat.samples}, Avg: ${stat.average.toFixed(2)}ms, Error Rate: ${stat.errorRate.toFixed(2)}%`, margin + 5, yPosition);
          yPosition += 4;
        });
        yPosition += 5;
      }
    }
    
    if (logAnalysis) {
      // Log Analysis Summary
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Log Analysis Summary', margin, yPosition);
      yPosition += 8;
      
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Total Log Entries: ${logAnalysis.entries.length}`, margin, yPosition);
      yPosition += 4;
      pdf.text(`Errors: ${logAnalysis.errorCount}`, margin, yPosition);
      yPosition += 4;
      pdf.text(`Warnings: ${logAnalysis.warningCount}`, margin, yPosition);
      yPosition += 4;
      pdf.text(`Error Rate: ${((logAnalysis.errorCount / logAnalysis.entries.length) * 100).toFixed(2)}%`, margin, yPosition);
      yPosition += 8;
      
      // Top Sources
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Top Sources:', margin, yPosition);
      yPosition += 5;
      
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      Object.entries(logAnalysis.sourceDistribution)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .forEach(([source, count]) => {
          pdf.text(`${source}: ${count} entries`, margin + 5, yPosition);
          yPosition += 3;
        });
    }
    
    console.log('Saving dashboard content PDF...');
    pdf.save(filename);
    console.log('Dashboard content PDF export completed successfully!');
    
  } catch (error) {
    console.error('Error generating dashboard content PDF:', error);
    throw new Error(`Failed to generate dashboard content PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};
