const express = require('express');
const { getCollection, isConnected } = require('../config/database');
const router = express.Router();

// Generate unique ID
const generateId = () => `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Get all reports for a user
router.get('/', async (req, res) => {
  try {
    if (!isConnected()) {
      return res.status(503).json({
        success: false,
        error: 'Database not available',
        message: 'Frontend will use localStorage fallback'
      });
    }

    const { search, tags, type, limit = 50, skip = 0 } = req.query;
    const userId = req.query.userId || 'anonymous'; // In real app, get from JWT token
    
    const collection = getCollection('reports');
    
    // Build query
    const query = { userId };
    
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: new RegExp(search, 'i') }
      ];
    }
    
    if (tags) {
      const tagArray = tags.split(',').map(tag => tag.trim());
      query.tags = { $in: tagArray };
    }
    
    if (type) {
      query.type = type;
    }
    
    const reports = await collection
      .find(query)
      .sort({ updatedAt: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .toArray();
    
    res.json({
      success: true,
      reports,
      total: await collection.countDocuments(query)
    });
  } catch (error) {
    console.error('Error getting reports:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get reports',
      message: error.message
    });
  }
});

// Get a specific report by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.query.userId || 'anonymous';
    
    const collection = getCollection('reports');
    
    const report = await collection.findOne({
      id,
      $or: [{ userId }, { isPublic: true }]
    });
    
    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found'
      });
    }
    
    // Update access tracking
    await collection.updateOne(
      { _id: report._id },
      { 
        $set: { lastAccessedAt: new Date() },
        $inc: { accessCount: 1 }
      }
    );
    
    res.json({
      success: true,
      report
    });
  } catch (error) {
    console.error('Error getting report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get report',
      message: error.message
    });
  }
});

// Create a new report
router.post('/', async (req, res) => {
  try {
    if (!isConnected()) {
      return res.status(503).json({
        success: false,
        error: 'Database not available',
        message: 'Frontend will use localStorage fallback'
      });
    }

    const {
      userId,
      name,
      analysis,
      metadata = {},
      description = '',
      tags = [],
      type = 'performance_summary',
      isPublic = false
    } = req.body;
    
    if (!userId || !name || !analysis) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: userId, name, analysis'
      });
    }
    
    const collection = getCollection('reports');
    
    const report = {
      id: generateId(),
      userId,
      name,
      description,
      type,
      data: {
        jmeterAnalysis: analysis,
        customData: {
          generationTime: new Date().toISOString(),
          summary: {
            totalRequests: analysis.totalSamples,
            averageResponseTime: analysis.averageResponseTime,
            throughput: analysis.stats.reduce((sum, s) => sum + s.throughput, 0) / analysis.stats.length,
            errorRate: (analysis.totalErrors / analysis.totalSamples) * 100,
            testDuration: analysis.testDuration
          }
        }
      },
      metadata: {
        ...metadata,
        generatedBy: metadata.generatedBy || 'user'
      },
      settings: {
        format: 'html',
        theme: 'light',
        includeCharts: true,
        includeRawData: false,
        includeRecommendations: true
      },
      isPublic,
      tags,
      createdAt: new Date(),
      updatedAt: new Date(),
      accessCount: 0
    };
    
    const result = await collection.insertOne(report);
    
    res.status(201).json({
      success: true,
      id: report.id,
      message: 'Report saved successfully',
      data: {
        id: report.id,
        name: report.name,
        type: report.type,
        createdAt: report.createdAt
      }
    });
  } catch (error) {
    console.error('Error creating report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create report',
      message: error.message
    });
  }
});

// Update a report
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.body.userId || req.query.userId || 'anonymous';
    const updates = req.body;
    
    delete updates.id;
    delete updates._id;
    delete updates.createdAt;
    
    const collection = getCollection('reports');
    
    const result = await collection.updateOne(
      { id, userId },
      { 
        $set: { 
          ...updates, 
          updatedAt: new Date() 
        } 
      }
    );
    
    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        error: 'Report not found or access denied'
      });
    }
    
    res.json({
      success: true,
      message: 'Report updated successfully'
    });
  } catch (error) {
    console.error('Error updating report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update report',
      message: error.message
    });
  }
});

// Delete a report
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.query.userId || 'anonymous';
    
    const collection = getCollection('reports');
    
    const result = await collection.deleteOne({ id, userId });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        error: 'Report not found or access denied'
      });
    }
    
    res.json({
      success: true,
      message: 'Report deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete report',
      message: error.message
    });
  }
});

// Get report statistics
router.get('/stats/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { days = 30 } = req.query;
    
    const collection = getCollection('reports');
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));
    
    const pipeline = [
      {
        $match: {
          userId,
          createdAt: { $gte: cutoffDate }
        }
      },
      {
        $group: {
          _id: null,
          totalReports: { $sum: 1 },
          reportsByType: {
            $push: {
              type: '$type',
              count: 1
            }
          },
          reports: { $push: '$$ROOT' }
        }
      }
    ];
    
    const [result] = await collection.aggregate(pipeline).toArray();
    
    if (!result) {
      return res.json({
        success: true,
        stats: {
          totalReports: 0,
          reportsByType: {},
          reportsByEnvironment: {},
          popularTags: [],
          topReports: []
        }
      });
    }
    
    // Process aggregated data
    const reportsByType = {};
    const reportsByEnvironment = {};
    const tagCounts = {};
    
    result.reports.forEach(report => {
      // Count by type
      reportsByType[report.type] = (reportsByType[report.type] || 0) + 1;
      
      // Count by environment
      const env = report.metadata.testEnvironment || 'Unknown';
      reportsByEnvironment[env] = (reportsByEnvironment[env] || 0) + 1;
      
      // Count tags
      report.tags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    
    const popularTags = Object.entries(tagCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    const topReports = result.reports
      .sort((a, b) => b.accessCount - a.accessCount)
      .slice(0, 5)
      .map(report => ({
        id: report.id,
        name: report.name,
        accessCount: report.accessCount,
        lastAccessed: report.lastAccessedAt || report.createdAt
      }));
    
    res.json({
      success: true,
      stats: {
        totalReports: result.totalReports,
        reportsByType,
        reportsByEnvironment,
        popularTags,
        topReports
      }
    });
  } catch (error) {
    console.error('Error getting report stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get report statistics',
      message: error.message
    });
  }
});

module.exports = router;