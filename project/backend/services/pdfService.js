const puppeteer = require('puppeteer');
const fs = require('fs').promises;
const path = require('path');
const { 
  generateAIDashboardTemplate, 
  generateLogAnalysisTemplate, 
  generateCustomTemplate 
} = require('../utils/pdfTemplates');

class PDFService {
  constructor() {
    this.browser = null;
    this.isInitialized = false;
  }

  async initialize() {
    if (!this.isInitialized) {
      try {
        this.browser = await puppeteer.launch({
          headless: 'new',
          args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--single-process',
            '--disable-gpu'
          ]
        });
        this.isInitialized = true;
        console.log('PDF Service initialized successfully');
      } catch (error) {
        console.error('Failed to initialize PDF Service:', error);
        throw error;
      }
    }
  }

  async generateAIDashboardReport(reportData, chartImages = {}) {
    try {
      await this.initialize();
      
      // Merge report data with chart images
      const templateData = {
        ...reportData,
        chartImages
      };
      
      // Generate HTML content using template
      const htmlContent = generateAIDashboardTemplate(templateData);
      
      // Create a new page
      const page = await this.browser.newPage();
      
      // Set content and generate PDF
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
      
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm'
        },
        displayHeaderFooter: true,
        headerTemplate: '<div style="font-size: 10px; width: 100%; text-align: center; color: #666;">AI Dashboard Report</div>',
        footerTemplate: '<div style="font-size: 10px; width: 100%; text-align: center; color: #666;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>'
      });
      
      await page.close();
      return pdfBuffer;
      
    } catch (error) {
      console.error('Error generating AI dashboard PDF:', error);
      throw new Error(`PDF generation failed: ${error.message}`);
    }
  }

  async generateCustomReport(reportData, chartImages = {}) {
    try {
      await this.initialize();
      
      // Merge report data with chart images
      const templateData = {
        ...reportData,
        chartImages
      };
      
      // Generate HTML content using custom template
      const htmlContent = generateCustomTemplate(templateData);
      
      // Create a new page
      const page = await this.browser.newPage();
      
      // Set content and generate PDF
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
      
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm'
        },
        displayHeaderFooter: true,
        headerTemplate: '<div style="font-size: 10px; width: 100%; text-align: center; color: #666;">Custom Report</div>',
        footerTemplate: '<div style="font-size: 10px; width: 100%; text-align: center; color: #666;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>'
      });
      
      await page.close();
      return pdfBuffer;
      
    } catch (error) {
      console.error('Error generating custom PDF:', error);
      throw new Error(`PDF generation failed: ${error.message}`);
    }
  }

  getReportStyles() {
    return `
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

      .report-container {
        max-width: 100%;
        padding: 20px;
      }

      .report-header {
        text-align: center;
        margin-bottom: 30px;
        padding-bottom: 20px;
        border-bottom: 2px solid #e0e0e0;
      }

      .report-header h1 {
        font-size: 28px;
        color: #2c3e50;
        margin-bottom: 10px;
      }

      .report-meta {
        display: flex;
        justify-content: center;
        gap: 30px;
        font-size: 14px;
        color: #666;
      }

      .section {
        margin-bottom: 30px;
        page-break-inside: avoid;
      }

      .section h2 {
        font-size: 22px;
        color: #2c3e50;
        margin-bottom: 15px;
        padding-bottom: 5px;
        border-bottom: 1px solid #e0e0e0;
      }

      .summary-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 15px;
        margin-bottom: 20px;
      }

      .summary-card {
        background: #f8f9fa;
        padding: 15px;
        border-radius: 8px;
        text-align: center;
        border: 1px solid #e9ecef;
      }

      .summary-card h3 {
        font-size: 14px;
        color: #666;
        margin-bottom: 8px;
      }

      .metric-value {
        font-size: 24px;
        font-weight: bold;
        color: #2c3e50;
      }

      .ai-analysis {
        display: grid;
        gap: 20px;
      }

      .analysis-item {
        background: #f8f9fa;
        padding: 20px;
        border-radius: 8px;
        border-left: 4px solid #3498db;
      }

      .analysis-item h3 {
        color: #2c3e50;
        margin-bottom: 10px;
      }

      .analysis-item ul {
        padding-left: 20px;
      }

      .analysis-item li {
        margin-bottom: 5px;
      }

      .metrics-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 20px;
      }

      .metric-item {
        background: #f8f9fa;
        padding: 20px;
        border-radius: 8px;
        border: 1px solid #e9ecef;
      }

      .metric-item h4 {
        color: #2c3e50;
        margin-bottom: 15px;
      }

      .metric-details p {
        margin-bottom: 8px;
        font-size: 14px;
      }

      .log-analysis {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 20px;
      }

      .log-item {
        background: #fff5f5;
        padding: 20px;
        border-radius: 8px;
        border-left: 4px solid #e74c3c;
      }

      .log-item h4 {
        color: #c0392b;
        margin-bottom: 10px;
      }

      .log-item ul {
        padding-left: 20px;
      }

      .predictions {
        display: grid;
        gap: 15px;
      }

      .prediction-item {
        background: #f0f8ff;
        padding: 20px;
        border-radius: 8px;
        border-left: 4px solid #3498db;
      }

      .prediction-item h4 {
        color: #2980b9;
        margin-bottom: 10px;
      }

      .charts-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 20px;
      }

      .chart-item {
        background: #f8f9fa;
        padding: 20px;
        border-radius: 8px;
        border: 1px solid #e9ecef;
        text-align: center;
      }

      .chart-item h4 {
        color: #2c3e50;
        margin-bottom: 15px;
      }

      .chart-placeholder {
        min-height: 200px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #fff;
        border: 1px dashed #ddd;
        border-radius: 4px;
      }

      .report-footer {
        margin-top: 40px;
        padding-top: 20px;
        border-top: 1px solid #e0e0e0;
        text-align: center;
        font-size: 12px;
        color: #666;
      }

      .report-footer p {
        margin-bottom: 5px;
      }

      @media print {
        .section {
          page-break-inside: avoid;
        }
        
        .summary-grid {
          page-break-inside: avoid;
        }
      }
    `;
  }

  async generateLogAnalysisReport(logData, chartImages = {}) {
    try {
      await this.initialize();
      
      // Merge log data with chart images
      const templateData = {
        ...logData,
        chartImages
      };
      
      // Generate HTML content using template
      const htmlContent = generateLogAnalysisTemplate(templateData);
      
      // Create a new page
      const page = await this.browser.newPage();
      
      // Set content and generate PDF
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
      
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm'
        },
        displayHeaderFooter: true,
        headerTemplate: '<div style="font-size: 10px; width: 100%; text-align: center; color: #666;">Log Analysis Report</div>',
        footerTemplate: '<div style="font-size: 10px; width: 100%; text-align: center; color: #666;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>'
      });
      
      await page.close();
      return pdfBuffer;
      
    } catch (error) {
      console.error('Error generating log analysis PDF:', error);
      throw new Error(`PDF generation failed: ${error.message}`);
    }
  }



  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.isInitialized = false;
    }
  }
}

module.exports = new PDFService();