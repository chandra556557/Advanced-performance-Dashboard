const express = require('express');
const { v4: uuidv4 } = require('uuid');
const winston = require('winston');
const reportsService = require('../services/reportsService');

const router = express.Router();
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

/**
 * POST /api/reports
 * Save a new report
 */
router.post('/', async (req, res) => {
  try {
    const { userId, name, analysis, metadata = {}, description = '', tags = [], type = 'performance_summary', isPublic = false } = req.body;

    if (!userId || !name || !analysis) {
      return res.status(400).json({
        success: false,
        message: 'userId, name, and analysis are required'
      });
    }

    // Prepare report data for PostgreSQL service
    const reportData = {
      name,
      description,
      report_type: type,
      parameters: metadata,
      generated_by: userId,
      test_result_ids: metadata.testResultIds || [],
      data: {
        analysis,
        metadata,
        tags,
        isPublic
      },
      status: 'completed'
    };

    const report = await reportsService.createReport(reportData);

    logger.info(`Report saved to PostgreSQL`, { id: report.id, name, userId });

    res.json({
      success: true,
      id: report.id.toString()
    });

  } catch (error) {
    logger.error('Failed to save report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save report',
      error: error.message
    });
  }
});

/**
 * GET /api/reports
 * Get saved reports with filtering
 */
router.get('/', async (req, res) => {
  try {
    const { search, tags, type, limit = 50, userId, page = 1 } = req.query;

    // Build filters for PostgreSQL service
    const filters = {};
    if (type) filters.report_type = type;
    if (userId) filters.generated_by = userId;

    const result = await reportsService.getAllReports(
      parseInt(page),
      parseInt(limit),
      filters
    );

    // Apply additional client-side filtering for search and tags
    let filteredReports = result.data;

    if (search) {
      const searchLower = search.toLowerCase();
      filteredReports = filteredReports.filter(r => 
        r.name.toLowerCase().includes(searchLower) ||
        (r.description && r.description.toLowerCase().includes(searchLower))
      );
    }

    if (tags) {
      const tagArray = tags.split(',');
      filteredReports = filteredReports.filter(r => {
        const reportData = typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
        return tagArray.some(tag => reportData.tags && reportData.tags.includes(tag));
      });
    }

    // Transform reports to match expected format
    const transformedReports = filteredReports.map(r => {
      const reportData = typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
      return {
        id: r.id.toString(),
        userId: r.generated_by,
        name: r.name,
        description: r.description,
        type: r.report_type,
        analysis: reportData.analysis,
        metadata: reportData.metadata,
        tags: reportData.tags || [],
        isPublic: reportData.isPublic || false,
        createdAt: r.created_at,
        updatedAt: r.updated_at
      };
    });

    res.json({
      success: true,
      reports: transformedReports,
      total: result.pagination.total,
      pagination: result.pagination
    });

  } catch (error) {
    logger.error('Failed to get reports:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get reports',
      error: error.message
    });
  }
});

/**
 * GET /api/reports/:id
 * Get specific report by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const report = await reportsService.getReportById(id);
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Transform report to match expected format
    const reportData = typeof report.data === 'string' ? JSON.parse(report.data) : report.data;
    const transformedReport = {
      id: report.id.toString(),
      userId: report.generated_by,
      name: report.name,
      description: report.description,
      type: report.report_type,
      analysis: reportData.analysis,
      metadata: reportData.metadata,
      tags: reportData.tags || [],
      isPublic: reportData.isPublic || false,
      createdAt: report.created_at,
      updatedAt: report.updated_at
    };

    res.json({
      success: true,
      report: transformedReport
    });

  } catch (error) {
    logger.error('Failed to get report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get report',
      error: error.message
    });
  }
});

/**
 * PUT /api/reports/:id
 * Update a report
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, tags, isPublic } = req.body;

    // Get current report to update data field
    const currentReport = await reportsService.getReportById(id);
    if (!currentReport) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Prepare update data
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    
    // Update data field with new tags and isPublic
    if (tags !== undefined || isPublic !== undefined) {
      const currentData = typeof currentReport.data === 'string' ? JSON.parse(currentReport.data) : currentReport.data;
      updateData.data = {
        ...currentData,
        ...(tags !== undefined && { tags }),
        ...(isPublic !== undefined && { isPublic })
      };
    }

    const updatedReport = await reportsService.updateReport(id, updateData);

    logger.info(`Report updated in PostgreSQL`, { id });

    res.json({
      success: true,
      message: 'Report updated successfully',
      report: updatedReport
    });

  } catch (error) {
    logger.error('Failed to update report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update report',
      error: error.message
    });
  }
});

/**
 * DELETE /api/reports/:id
 * Delete a report
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await reportsService.deleteReport(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    logger.info(`Report deleted from PostgreSQL`, { id });

    res.json({
      success: true,
      message: 'Report deleted successfully'
    });

  } catch (error) {
    logger.error('Failed to delete report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete report',
      error: error.message
    });
  }
});

module.exports = router;
