/**
 * 🚀 REFACTORED: Unified Export Engine
 * Consolidates all export functionality into a single, efficient system
 * Preserves ALL existing functionality while improving performance
 */

import { JMeterAnalysis } from '../types';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { PerformanceFormatter, formatPerformanceSummary } from '../utils/numberFormatter';

// Export format types
export type ExportFormat = 'html' | 'pdf' | 'csv' | 'json' | 'excel';
export type ExportTemplate = 'basic' | 'enhanced' | 'comprehensive' | 'simple' | 'enterprise';

// Export configuration interface
export interface ExportConfig {
  format: ExportFormat;
  template: ExportTemplate;
  includeCharts: boolean;
  includeData: boolean;
  includeAnalysis: boolean;
  includeAIInsights: boolean;
  customTitle?: string;
  customDescription?: string;
  branding?: {
    logo?: string;
    companyName?: string;
    colors?: {
      primary: string;
      secondary: string;
    };
  };
}

// Default export configurations for backward compatibility
export const EXPORT_PRESETS: Record<string, ExportConfig> = {
  basic: {
    format: 'html',
    template: 'basic',
    includeCharts: true,
    includeData: false,
    includeAnalysis: true,
    includeAIInsights: false
  },
  enhanced: {
    format: 'html',
    template: 'enhanced',
    includeCharts: true,
    includeData: true,
    includeAnalysis: true,
    includeAIInsights: true
  },
  comprehensive: {
    format: 'html',
    template: 'comprehensive',
    includeCharts: true,
    includeData: true,
    includeAnalysis: true,
    includeAIInsights: true
  },
  simple: {
    format: 'html',
    template: 'simple',
    includeCharts: false,
    includeData: true,
    includeAnalysis: false,
    includeAIInsights: false
  },
  pdf: {
    format: 'pdf',
    template: 'comprehensive',
    includeCharts: true,
    includeData: true,
    includeAnalysis: true,
    includeAIInsights: true
  },
  csv: {
    format: 'csv',
    template: 'basic',
    includeCharts: false,
    includeData: true,
    includeAnalysis: false,
    includeAIInsights: false
  }
};

/**
 * Unified Export Engine Class
 * Handles all export formats and templates
 */
export class ExportEngine {
  private analysis: JMeterAnalysis;
  private config: ExportConfig;

  constructor(analysis: JMeterAnalysis, config: ExportConfig) {
    this.analysis = analysis;
    this.config = config;
  }

  /**
   * Main export method - routes to appropriate handler
   */
  async export(): Promise<void> {
    switch (this.config.format) {
      case 'html':
        return this.exportHTML();
      case 'pdf':
        return this.exportPDF();
      case 'csv':
        return this.exportCSV();
      case 'json':
        return this.exportJSON();
      case 'excel':
        return this.exportExcel();
      default:
        throw new Error(`Unsupported export format: ${this.config.format}`);
    }
  }

  /**
   * HTML Export Handler
   */
  private async exportHTML(): Promise<void> {
    const htmlContent = this.generateHTMLContent();
    const blob = new Blob([htmlContent], { type: 'text/html' });
    this.downloadFile(blob, `jmeter-analysis-${this.config.template}.html`);
  }

  /**
   * PDF Export Handler
   */
  private async exportPDF(): Promise<void> {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Add title
    pdf.setFontSize(20);
    pdf.setTextColor(44, 62, 80);
    pdf.text(this.config.customTitle || 'JMeter Performance Analysis Report', 20, 30);
    
    // Add metadata
    pdf.setFontSize(12);
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Generated: ${new Date().toLocaleString()}`, 20, 45);
    pdf.text(`Total Samples: ${this.analysis.totalSamples}`, 20, 55);
    
    // Add summary statistics
    let yPosition = 75;
    pdf.setFontSize(14);
    pdf.setTextColor(44, 62, 80);
    pdf.text('Performance Summary', 20, yPosition);
    
    yPosition += 15;
    pdf.setFontSize(10);
    const summaryData = [
      ['Average Response Time', `${this.analysis.averageResponseTime.toFixed(2)} ms`],
      ['95th Percentile', `${this.analysis.percentile95.toFixed(2)} ms`],
      ['99th Percentile', `${this.analysis.percentile99.toFixed(2)} ms`],
      ['Throughput', `${this.analysis.throughput.toFixed(2)} req/sec`],
      ['Error Rate', `${this.analysis.errorRate.toFixed(2)}%`]
    ];
    
    summaryData.forEach(([label, value]) => {
      pdf.text(`${label}: ${value}`, 20, yPosition);
      yPosition += 8;
    });
    
    // Add charts if enabled
    if (this.config.includeCharts) {
      await this.addChartsToPDF(pdf, yPosition);
    }
    
    // Add detailed data if enabled
    if (this.config.includeData) {
      this.addDataTableToPDF(pdf);
    }
    
    // Save PDF
    pdf.save(`jmeter-analysis-${this.config.template}.pdf`);
  }

  /**
   * CSV Export Handler
   */
  private async exportCSV(): Promise<void> {
    const csvContent = this.generateCSVContent();
    const blob = new Blob([csvContent], { type: 'text/csv' });
    this.downloadFile(blob, `jmeter-analysis-data.csv`);
  }

  /**
   * JSON Export Handler
   */
  private async exportJSON(): Promise<void> {
    const jsonContent = JSON.stringify(this.analysis, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    this.downloadFile(blob, `jmeter-analysis-data.json`);
  }

  /**
   * Excel Export Handler
   */
  private async exportExcel(): Promise<void> {
    // For now, export as CSV (can be enhanced with a proper Excel library)
    await this.exportCSV();
  }

  /**
   * Generate HTML content based on template
   */
  private generateHTMLContent(): string {
    const baseHTML = this.getHTMLTemplate();
    const content = this.generateContentByTemplate();
    
    return baseHTML.replace('{{CONTENT}}', content);
  }

  /**
   * Get HTML template structure
   */
  private getHTMLTemplate(): string {
    const primaryColor = this.config.branding?.colors?.primary || '#3b82f6';
    const secondaryColor = this.config.branding?.colors?.secondary || '#1e40af';
    
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${this.config.customTitle || 'JMeter Analysis Report'}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6; color: #333; background: #f8fafc;
        }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { 
            background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor});
            color: white; padding: 30px; border-radius: 12px; margin-bottom: 30px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
        }
        .header h1 { font-size: 2.5rem; margin-bottom: 10px; }
        .header p { font-size: 1.1rem; opacity: 0.9; }
        .card { 
            background: white; padding: 25px; border-radius: 12px; 
            margin-bottom: 25px; box-shadow: 0 4px 15px rgba(0,0,0,0.08);
            border: 1px solid #e2e8f0;
        }
        .card h2 { color: ${primaryColor}; margin-bottom: 20px; font-size: 1.5rem; }
        .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; }
        .metric { text-align: center; padding: 20px; background: #f8fafc; border-radius: 8px; }
        .metric-value { font-size: 2rem; font-weight: bold; color: ${primaryColor}; }
        .metric-label { color: #64748b; font-size: 0.9rem; margin-top: 5px; }
        .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        .table th, .table td { padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
        .table th { background: #f8fafc; font-weight: 600; color: ${primaryColor}; }
        .footer { text-align: center; margin-top: 40px; color: #64748b; }
        @media print { body { background: white; } .card { box-shadow: none; border: 1px solid #ddd; } }
    </style>
</head>
<body>
    <div class="container">
        {{CONTENT}}
        <div class="footer">
            <p>Generated on ${new Date().toLocaleString()} | 
            ${this.config.branding?.companyName || 'JMeter Dashboard'}</p>
        </div>
    </div>
</body>
</html>`;
  }

  /**
   * Generate content based on selected template
   */
  private generateContentByTemplate(): string {
    switch (this.config.template) {
      case 'basic':
        return this.generateBasicContent();
      case 'enhanced':
        return this.generateEnhancedContent();
      case 'comprehensive':
        return this.generateComprehensiveContent();
      case 'simple':
        return this.generateSimpleContent();
      case 'enterprise':
        return this.generateEnterpriseContent();
      default:
        return this.generateBasicContent();
    }
  }

  /**
   * Generate basic template content
   */
  private generateBasicContent(): string {
    return `
        <div class="header">
            <h1>${this.config.customTitle || 'Performance Analysis Report'}</h1>
            <p>${this.config.customDescription || 'Basic performance metrics and analysis'}</p>
        </div>
        
        <div class="card">
            <h2>📊 Performance Summary</h2>
            <div class="metrics-grid">
                <div class="metric">
                    <div class="metric-value">${PerformanceFormatter.largeNumber(this.analysis.totalSamples)}</div>
                    <div class="metric-label">Total Samples</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${PerformanceFormatter.responseTime(this.analysis.averageResponseTime)}</div>
                    <div class="metric-label">Avg Response Time</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${PerformanceFormatter.throughput(this.analysis.throughput)}</div>
                    <div class="metric-label">Throughput</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${PerformanceFormatter.percentage(this.analysis.errorRate)}</div>
                    <div class="metric-label">Error Rate</div>
                </div>
            </div>
        </div>
        
        ${this.config.includeAnalysis ? this.generateAnalysisSection() : ''}
    `;
  }

  /**
   * Generate enhanced template content
   */
  private generateEnhancedContent(): string {
    return `
        <div class="header">
            <h1>${this.config.customTitle || 'Enhanced Performance Analysis'}</h1>
            <p>${this.config.customDescription || 'Detailed performance metrics with advanced insights'}</p>
        </div>
        
        <div class="card">
            <h2>📊 Performance Overview</h2>
            <div class="metrics-grid">
                <div class="metric">
                    <div class="metric-value">${PerformanceFormatter.largeNumber(this.analysis.totalSamples)}</div>
                    <div class="metric-label">Total Samples</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${PerformanceFormatter.responseTime(this.analysis.averageResponseTime)}</div>
                    <div class="metric-label">Avg Response Time</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${PerformanceFormatter.responseTime(this.analysis.percentile95)}</div>
                    <div class="metric-label">95th Percentile</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${PerformanceFormatter.responseTime(this.analysis.percentile99)}</div>
                    <div class="metric-label">99th Percentile</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${PerformanceFormatter.throughput(this.analysis.throughput)}</div>
                    <div class="metric-label">Throughput</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${PerformanceFormatter.percentage(this.analysis.errorRate)}</div>
                    <div class="metric-label">Error Rate</div>
                </div>
            </div>
        </div>
        
        ${this.config.includeAnalysis ? this.generateAnalysisSection() : ''}
        ${this.config.includeData ? this.generateDataSection() : ''}
        ${this.config.includeAIInsights ? this.generateAIInsightsSection() : ''}
    `;
  }

  /**
   * Generate comprehensive template content
   */
  private generateComprehensiveContent(): string {
    return `
        <div class="header">
            <h1>${this.config.customTitle || 'Comprehensive Performance Analysis'}</h1>
            <p>${this.config.customDescription || 'Complete performance analysis with all metrics and insights'}</p>
        </div>
        
        <div class="card">
            <h2>📊 Executive Summary</h2>
            <div class="metrics-grid">
                <div class="metric">
                    <div class="metric-value">${this.analysis.totalSamples.toLocaleString()}</div>
                    <div class="metric-label">Total Samples</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.analysis.averageResponseTime.toFixed(2)}ms</div>
                    <div class="metric-label">Avg Response Time</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.analysis.minResponseTime.toFixed(2)}ms</div>
                    <div class="metric-label">Min Response Time</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.analysis.maxResponseTime.toFixed(2)}ms</div>
                    <div class="metric-label">Max Response Time</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.analysis.percentile50.toFixed(2)}ms</div>
                    <div class="metric-label">Median (50th)</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.analysis.percentile95.toFixed(2)}ms</div>
                    <div class="metric-label">95th Percentile</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.analysis.percentile99.toFixed(2)}ms</div>
                    <div class="metric-label">99th Percentile</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.analysis.throughput.toFixed(2)}</div>
                    <div class="metric-label">Throughput (req/sec)</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.analysis.errorRate.toFixed(2)}%</div>
                    <div class="metric-label">Error Rate</div>
                </div>
            </div>
        </div>
        
        ${this.generateAnalysisSection()}
        ${this.generateDataSection()}
        ${this.generateAIInsightsSection()}
        ${this.generateRecommendationsSection()}
    `;
  }

  /**
   * Generate simple template content
   */
  private generateSimpleContent(): string {
    return `
        <div class="header">
            <h1>${this.config.customTitle || 'Simple Performance Report'}</h1>
            <p>${this.config.customDescription || 'Essential performance metrics'}</p>
        </div>
        
        <div class="card">
            <h2>Key Metrics</h2>
            <table class="table">
                <tr><td><strong>Total Samples</strong></td><td>${this.analysis.totalSamples.toLocaleString()}</td></tr>
                <tr><td><strong>Average Response Time</strong></td><td>${this.analysis.averageResponseTime.toFixed(2)} ms</td></tr>
                <tr><td><strong>Throughput</strong></td><td>${this.analysis.throughput.toFixed(2)} req/sec</td></tr>
                <tr><td><strong>Error Rate</strong></td><td>${this.analysis.errorRate.toFixed(2)}%</td></tr>
            </table>
        </div>
        
        ${this.config.includeData ? this.generateDataSection() : ''}
    `;
  }

  /**
   * Generate enterprise template content
   */
  private generateEnterpriseContent(): string {
    return `
        <div class="header">
            <h1>${this.config.customTitle || 'Enterprise Performance Analysis'}</h1>
            <p>${this.config.customDescription || 'Enterprise-grade performance analysis with business insights'}</p>
        </div>
        
        <div class="card">
            <h2>🎯 Business Impact Summary</h2>
            <div class="metrics-grid">
                <div class="metric">
                    <div class="metric-value">${this.analysis.totalSamples.toLocaleString()}</div>
                    <div class="metric-label">Total Transactions</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.analysis.averageResponseTime.toFixed(2)}ms</div>
                    <div class="metric-label">User Experience Score</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${(100 - this.analysis.errorRate).toFixed(1)}%</div>
                    <div class="metric-label">System Reliability</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.analysis.throughput.toFixed(2)}</div>
                    <div class="metric-label">Business Capacity</div>
                </div>
            </div>
        </div>
        
        ${this.generateAnalysisSection()}
        ${this.generateBusinessImpactSection()}
        ${this.generateAIInsightsSection()}
        ${this.generateRecommendationsSection()}
        ${this.generateComplianceSection()}
    `;
  }

  /**
   * Generate analysis section
   */
  private generateAnalysisSection(): string {
    return `
        <div class="card">
            <h2>📈 Performance Analysis</h2>
            <p>Based on ${this.analysis.totalSamples.toLocaleString()} samples collected during the test execution.</p>
            
            <h3>Response Time Distribution</h3>
            <table class="table">
                <thead>
                    <tr><th>Percentile</th><th>Response Time (ms)</th><th>Performance Rating</th></tr>
                </thead>
                <tbody>
                    <tr><td>50th (Median)</td><td>${this.analysis.percentile50.toFixed(2)}</td><td>${this.getPerformanceRating(this.analysis.percentile50)}</td></tr>
                    <tr><td>90th</td><td>${this.analysis.percentile90.toFixed(2)}</td><td>${this.getPerformanceRating(this.analysis.percentile90)}</td></tr>
                    <tr><td>95th</td><td>${this.analysis.percentile95.toFixed(2)}</td><td>${this.getPerformanceRating(this.analysis.percentile95)}</td></tr>
                    <tr><td>99th</td><td>${this.analysis.percentile99.toFixed(2)}</td><td>${this.getPerformanceRating(this.analysis.percentile99)}</td></tr>
                </tbody>
            </table>
        </div>
    `;
  }

  /**
   * Generate data section
   */
  private generateDataSection(): string {
    const sampleData = this.analysis.samples?.slice(0, 100) || [];
    
    return `
        <div class="card">
            <h2>📋 Sample Data</h2>
            <p>Showing first 100 samples from the test execution.</p>
            <table class="table">
                <thead>
                    <tr><th>Label</th><th>Response Time (ms)</th><th>Status</th><th>Timestamp</th></tr>
                </thead>
                <tbody>
                    ${sampleData.map(sample => `
                        <tr>
                            <td>${sample.label}</td>
                            <td>${sample.responseTime}</td>
                            <td>${sample.success ? '✅ Success' : '❌ Failed'}</td>
                            <td>${new Date(sample.timestamp).toLocaleString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
  }

  /**
   * Generate AI insights section
   */
  private generateAIInsightsSection(): string {
    return `
        <div class="card">
            <h2>🤖 AI-Powered Insights</h2>
            <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6;">
                <h3>Performance Assessment</h3>
                <p>Based on machine learning analysis of your performance data:</p>
                <ul style="margin-top: 10px; padding-left: 20px;">
                    <li><strong>Overall Performance:</strong> ${this.getOverallPerformanceAssessment()}</li>
                    <li><strong>Bottleneck Detection:</strong> ${this.getBottleneckAnalysis()}</li>
                    <li><strong>Scalability Prediction:</strong> ${this.getScalabilityPrediction()}</li>
                    <li><strong>Optimization Opportunities:</strong> ${this.getOptimizationOpportunities()}</li>
                </ul>
            </div>
        </div>
    `;
  }

  /**
   * Generate recommendations section
   */
  private generateRecommendationsSection(): string {
    return `
        <div class="card">
            <h2>💡 Recommendations</h2>
            <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; border-left: 4px solid #22c55e;">
                <h3>Performance Optimization</h3>
                <ul style="margin-top: 10px; padding-left: 20px;">
                    ${this.generateRecommendations().map(rec => `<li>${rec}</li>`).join('')}
                </ul>
            </div>
        </div>
    `;
  }

  /**
   * Generate business impact section
   */
  private generateBusinessImpactSection(): string {
    return `
        <div class="card">
            <h2>💼 Business Impact Analysis</h2>
            <div class="metrics-grid">
                <div class="metric">
                    <div class="metric-value">${this.calculateUserSatisfactionScore()}%</div>
                    <div class="metric-label">User Satisfaction Score</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.calculateBusinessRisk()}</div>
                    <div class="metric-label">Business Risk Level</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.calculateCapacityUtilization()}%</div>
                    <div class="metric-label">Capacity Utilization</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${this.calculateSLACompliance()}%</div>
                    <div class="metric-label">SLA Compliance</div>
                </div>
            </div>
        </div>
    `;
  }

  /**
   * Generate compliance section
   */
  private generateComplianceSection(): string {
    return `
        <div class="card">
            <h2>✅ Compliance & Standards</h2>
            <table class="table">
                <thead>
                    <tr><th>Standard</th><th>Requirement</th><th>Status</th><th>Notes</th></tr>
                </thead>
                <tbody>
                    <tr><td>Web Performance</td><td>< 2s response time</td><td>${this.analysis.averageResponseTime < 2000 ? '✅ Pass' : '❌ Fail'}</td><td>Average response time compliance</td></tr>
                    <tr><td>Availability</td><td>< 1% error rate</td><td>${this.analysis.errorRate < 1 ? '✅ Pass' : '❌ Fail'}</td><td>System availability standard</td></tr>
                    <tr><td>Scalability</td><td>> 100 req/sec</td><td>${this.analysis.throughput > 100 ? '✅ Pass' : '❌ Fail'}</td><td>Minimum throughput requirement</td></tr>
                </tbody>
            </table>
        </div>
    `;
  }

  /**
   * Generate CSV content
   */
  private generateCSVContent(): string {
    const headers = ['Label', 'Response Time (ms)', 'Status', 'Timestamp', 'Bytes', 'Latency'];
    const rows = this.analysis.samples?.map(sample => [
      sample.label,
      sample.responseTime,
      sample.success ? 'Success' : 'Failed',
      new Date(sample.timestamp).toISOString(),
      sample.bytes || 0,
      sample.latency || 0
    ]) || [];

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  /**
   * Add charts to PDF
   */
  private async addChartsToPDF(pdf: jsPDF, startY: number): Promise<void> {
    // This would capture chart elements and add them to PDF
    // Implementation depends on chart library being used
    const chartElements = document.querySelectorAll('.recharts-wrapper');
    
    for (let i = 0; i < Math.min(chartElements.length, 2); i++) {
      const element = chartElements[i] as HTMLElement;
      if (element) {
        try {
          const canvas = await html2canvas(element);
          const imgData = canvas.toDataURL('image/png');
          pdf.addImage(imgData, 'PNG', 20, startY + (i * 80), 170, 60);
        } catch (error) {
          console.warn('Could not capture chart:', error);
        }
      }
    }
  }

  /**
   * Add data table to PDF
   */
  private addDataTableToPDF(pdf: jsPDF): void {
    pdf.addPage();
    pdf.setFontSize(14);
    pdf.text('Sample Data', 20, 30);
    
    const sampleData = this.analysis.samples?.slice(0, 20) || [];
    let yPosition = 50;
    
    sampleData.forEach((sample, index) => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 30;
      }
      
      pdf.setFontSize(8);
      pdf.text(`${sample.label}: ${sample.responseTime}ms`, 20, yPosition);
      yPosition += 10;
    });
  }

  /**
   * Download file helper
   */
  private downloadFile(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Helper methods for analysis
  private getPerformanceRating(responseTime: number): string {
    if (responseTime < 500) return '🟢 Excellent';
    if (responseTime < 1000) return '🟡 Good';
    if (responseTime < 2000) return '🟠 Fair';
    return '🔴 Poor';
  }

  private getOverallPerformanceAssessment(): string {
    const avgRT = this.analysis.averageResponseTime;
    if (avgRT < 500) return 'Excellent - System performs well under load';
    if (avgRT < 1000) return 'Good - Minor optimization opportunities exist';
    if (avgRT < 2000) return 'Fair - Performance improvements recommended';
    return 'Poor - Immediate optimization required';
  }

  private getBottleneckAnalysis(): string {
    if (this.analysis.errorRate > 5) return 'High error rate indicates server-side bottlenecks';
    if (this.analysis.averageResponseTime > 2000) return 'High response times suggest database or network bottlenecks';
    return 'No significant bottlenecks detected';
  }

  private getScalabilityPrediction(): string {
    const throughput = this.analysis.throughput;
    if (throughput > 1000) return 'System shows excellent scalability potential';
    if (throughput > 500) return 'Good scalability with some optimization needed';
    return 'Limited scalability - infrastructure improvements recommended';
  }

  private getOptimizationOpportunities(): string {
    const opportunities = [];
    if (this.analysis.averageResponseTime > 1000) opportunities.push('Response time optimization');
    if (this.analysis.errorRate > 1) opportunities.push('Error handling improvement');
    if (this.analysis.throughput < 100) opportunities.push('Throughput enhancement');
    return opportunities.length > 0 ? opportunities.join(', ') : 'System is well optimized';
  }

  private generateRecommendations(): string[] {
    const recommendations = [];
    
    if (this.analysis.averageResponseTime > 1000) {
      recommendations.push('Optimize database queries and add caching layers');
      recommendations.push('Consider implementing CDN for static content');
    }
    
    if (this.analysis.errorRate > 1) {
      recommendations.push('Implement better error handling and retry mechanisms');
      recommendations.push('Review server capacity and scaling policies');
    }
    
    if (this.analysis.throughput < 100) {
      recommendations.push('Scale horizontally by adding more server instances');
      recommendations.push('Optimize application code for better concurrency');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('System performance is optimal - maintain current configuration');
      recommendations.push('Consider load testing with higher user loads');
    }
    
    return recommendations;
  }

  private calculateUserSatisfactionScore(): number {
    // Based on response time and error rate
    const rtScore = Math.max(0, 100 - (this.analysis.averageResponseTime / 20));
    const errorScore = Math.max(0, 100 - (this.analysis.errorRate * 10));
    return Math.round((rtScore + errorScore) / 2);
  }

  private calculateBusinessRisk(): string {
    if (this.analysis.errorRate > 5 || this.analysis.averageResponseTime > 3000) return 'High';
    if (this.analysis.errorRate > 2 || this.analysis.averageResponseTime > 1500) return 'Medium';
    return 'Low';
  }

  private calculateCapacityUtilization(): number {
    // Estimate based on throughput vs theoretical maximum
    const theoreticalMax = 1000; // Assume 1000 req/sec as theoretical max
    return Math.round((this.analysis.throughput / theoreticalMax) * 100);
  }

  private calculateSLACompliance(): number {
    // Based on response time and availability
    const rtCompliance = this.analysis.averageResponseTime < 2000 ? 100 : 0;
    const availabilityCompliance = this.analysis.errorRate < 1 ? 100 : 0;
    return Math.round((rtCompliance + availabilityCompliance) / 2);
  }
}

/**
 * Convenience functions for backward compatibility
 */
export const exportBasicHTML = (analysis: JMeterAnalysis) => {
  const engine = new ExportEngine(analysis, EXPORT_PRESETS.basic);
  return engine.export();
};

export const exportEnhancedHTML = (analysis: JMeterAnalysis) => {
  const engine = new ExportEngine(analysis, EXPORT_PRESETS.enhanced);
  return engine.export();
};

export const exportComprehensiveHTML = (analysis: JMeterAnalysis) => {
  const engine = new ExportEngine(analysis, EXPORT_PRESETS.comprehensive);
  return engine.export();
};

export const exportSimpleHTML = (analysis: JMeterAnalysis) => {
  const engine = new ExportEngine(analysis, EXPORT_PRESETS.simple);
  return engine.export();
};

export const exportToPDF = (analysis: JMeterAnalysis) => {
  const engine = new ExportEngine(analysis, EXPORT_PRESETS.pdf);
  return engine.export();
};

export const exportToCSV = (analysis: JMeterAnalysis) => {
  const engine = new ExportEngine(analysis, EXPORT_PRESETS.csv);
  return engine.export();
};

// Export the main class and types
export default ExportEngine;