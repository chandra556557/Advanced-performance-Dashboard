const express = require('express');
const router = express.Router();
const pdfService = require('../services/pdfService');
const reportsService = require('../services/reportsService');

// Generate PDF report for AI dashboard
router.post('/generate/ai-dashboard', async (req, res) => {
  try {
    const { reportData, chartImages } = req.body;
    
    if (!reportData) {
      return res.status(400).json({ 
        error: 'Report data is required',
        message: 'Please provide reportData in the request body'
      });
    }

    // Generate PDF buffer
    const pdfBuffer = await pdfService.generateAIDashboardReport(reportData, chartImages);
    
    // Set response headers for PDF download
    const filename = `ai-dashboard-report-${Date.now()}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    
    // Send PDF buffer
    res.send(pdfBuffer);
    
  } catch (error) {
    console.error('Error generating AI dashboard PDF:', error);
    res.status(500).json({ 
      error: 'Failed to generate PDF report',
      message: error.message 
    });
  }
});

// Generate PDF report for log analysis
router.post('/generate/log-analysis', async (req, res) => {
  try {
    const { logData, chartImages } = req.body;
    
    if (!logData) {
      return res.status(400).json({ 
        error: 'Log data is required',
        message: 'Please provide logData in the request body'
      });
    }

    // Generate PDF buffer
    const pdfBuffer = await pdfService.generateLogAnalysisReport(logData, chartImages);
    
    // Set response headers for PDF download
    const filename = `log-analysis-report-${Date.now()}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    
    // Send PDF buffer
    res.send(pdfBuffer);
    
  } catch (error) {
    console.error('Error generating log analysis PDF:', error);
    res.status(500).json({ 
      error: 'Failed to generate PDF report',
      message: error.message 
    });
  }
});

// Generate PDF from saved report
router.get('/generate/report/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;
    
    // Get report data from database
    const report = await reportsService.getReportById(reportId);
    
    if (!report) {
      return res.status(404).json({ 
        error: 'Report not found',
        message: `Report with ID ${reportId} does not exist`
      });
    }

    // Prepare report data for PDF generation
    const reportData = {
      title: report.name || 'Dashboard Report',
      summary: report.data?.summary || {},
      aiAnalysis: report.data?.aiAnalysis || {},
      performanceMetrics: report.data?.performanceMetrics || {},
      logAnalysis: report.data?.logAnalysis || {},
      predictions: report.data?.predictions || {},
      charts: report.data?.charts || [],
      timestamp: report.created_at
    };

    // Generate PDF buffer
    const pdfBuffer = await pdfService.generateCustomReport(reportData, chartImages);
    
    // Set response headers for PDF download
    const filename = `${report.name?.replace(/[^a-zA-Z0-9]/g, '-') || 'report'}-${Date.now()}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    
    // Send PDF buffer
    res.send(pdfBuffer);
    
  } catch (error) {
    console.error('Error generating PDF from saved report:', error);
    res.status(500).json({ 
      error: 'Failed to generate PDF report',
      message: error.message 
    });
  }
});

// Generate PDF with custom template
router.post('/generate/custom', async (req, res) => {
  try {
    const { 
      title,
      sections,
      charts,
      chartImages,
      metadata = {}
    } = req.body;
    
    if (!title || !sections) {
      return res.status(400).json({ 
        error: 'Title and sections are required',
        message: 'Please provide title and sections in the request body'
      });
    }

    // Prepare custom report data
    const reportData = {
      title,
      summary: sections.summary || {},
      aiAnalysis: sections.aiAnalysis || {},
      performanceMetrics: sections.performanceMetrics || {},
      logAnalysis: sections.logAnalysis || {},
      predictions: sections.predictions || {},
      charts: charts || [],
      timestamp: new Date().toISOString(),
      ...metadata
    };

    // Generate PDF buffer
    const pdfBuffer = await pdfService.generateAIDashboardReport(reportData);
    
    // Set response headers for PDF download
    const filename = `${title.replace(/[^a-zA-Z0-9]/g, '-')}-${Date.now()}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    
    // Send PDF buffer
    res.send(pdfBuffer);
    
  } catch (error) {
    console.error('Error generating custom PDF:', error);
    res.status(500).json({ 
      error: 'Failed to generate custom PDF report',
      message: error.message 
    });
  }
});

// Health check endpoint
router.get('/health', async (req, res) => {
  try {
    // Test PDF service initialization
    await pdfService.initialize();
    
    res.json({
      status: 'healthy',
      service: 'PDF Generation Service',
      timestamp: new Date().toISOString(),
      capabilities: [
        'AI Dashboard Reports',
        'Log Analysis Reports',
        'Custom Reports',
        'Saved Report Export'
      ]
    });
  } catch (error) {
    console.error('PDF service health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      service: 'PDF Generation Service',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Get PDF generation status and capabilities
router.get('/info', (req, res) => {
  res.json({
    service: 'PDF Generation Service',
    version: '1.0.0',
    endpoints: {
      'POST /api/pdf/generate/ai-dashboard': 'Generate AI dashboard PDF report',
      'POST /api/pdf/generate/log-analysis': 'Generate log analysis PDF report',
      'GET /api/pdf/generate/report/:reportId': 'Generate PDF from saved report',
      'POST /api/pdf/generate/custom': 'Generate custom PDF report',
      'GET /api/pdf/health': 'Service health check',
      'GET /api/pdf/info': 'Service information'
    },
    supportedFormats: ['A4', 'Letter'],
    features: [
      'Header and footer templates',
      'Print background graphics',
      'Custom margins',
      'Page numbering',
      'Responsive layouts',
      'Chart embedding',
      'Multi-section reports'
    ],
    timestamp: new Date().toISOString()
  });
});

module.exports = router;