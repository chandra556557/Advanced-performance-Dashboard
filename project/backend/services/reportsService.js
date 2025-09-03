const { query, transaction } = require('../config/database');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'reportsService' },
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/reports.log' })
  ]
});

class ReportsService {
  /**
   * Create a new report
   */
  async createReport(reportData) {
    try {
      const {
        name,
        description,
        report_type,
        parameters,
        generated_by,
        test_result_ids = [],
        data,
        status = 'completed'
      } = reportData;

      const insertQuery = `
        INSERT INTO reports (
          name, description, report_type, parameters, generated_by,
          test_result_ids, data, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `;

      const values = [
        name,
        description,
        report_type,
        JSON.stringify(parameters),
        generated_by || 1, // Default to admin user
        JSON.stringify(test_result_ids),
        JSON.stringify(data),
        status
      ];

      const result = await query(insertQuery, values);
      logger.info('Report created successfully', { id: result.rows[0].id });
      return result.rows[0];
    } catch (error) {
      logger.error('Error creating report', { error: error.message });
      throw error;
    }
  }

  /**
   * Get all reports with pagination
   */
  async getAllReports(page = 1, limit = 20, filters = {}) {
    try {
      const offset = (page - 1) * limit;
      let whereClause = 'WHERE 1=1';
      const values = [];
      let paramCount = 0;

      // Apply filters
      if (filters.report_type) {
        paramCount++;
        whereClause += ` AND report_type = $${paramCount}`;
        values.push(filters.report_type);
      }

      if (filters.generated_by) {
        paramCount++;
        whereClause += ` AND generated_by = $${paramCount}`;
        values.push(filters.generated_by);
      }

      if (filters.status) {
        paramCount++;
        whereClause += ` AND status = $${paramCount}`;
        values.push(filters.status);
      }

      if (filters.start_date) {
        paramCount++;
        whereClause += ` AND created_at >= $${paramCount}`;
        values.push(filters.start_date);
      }

      if (filters.end_date) {
        paramCount++;
        whereClause += ` AND created_at <= $${paramCount}`;
        values.push(filters.end_date);
      }

      // Get total count
      const countQuery = `SELECT COUNT(*) FROM reports ${whereClause}`;
      const countResult = await query(countQuery, values);
      const totalCount = parseInt(countResult.rows[0].count);

      // Get paginated results
      const selectQuery = `
        SELECT 
          r.id, r.name, r.description, r.report_type, r.status,
          r.generated_by, r.created_at, r.updated_at,
          u.username as generated_by_username
        FROM reports r
        LEFT JOIN users u ON r.generated_by = u.id
        ${whereClause}
        ORDER BY r.created_at DESC
        LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
      `;
      
      values.push(limit, offset);
      const result = await query(selectQuery, values);

      return {
        data: result.rows,
        pagination: {
          page,
          limit,
          total: totalCount,
          pages: Math.ceil(totalCount / limit)
        }
      };
    } catch (error) {
      logger.error('Error fetching reports', { error: error.message });
      throw error;
    }
  }

  /**
   * Get report by ID
   */
  async getReportById(id) {
    try {
      const selectQuery = `
        SELECT 
          r.*,
          u.username as generated_by_username
        FROM reports r
        LEFT JOIN users u ON r.generated_by = u.id
        WHERE r.id = $1
      `;
      const result = await query(selectQuery, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }

      const report = result.rows[0];
      // Parse JSON fields
      if (report.parameters) {
        report.parameters = JSON.parse(report.parameters);
      }
      if (report.test_result_ids) {
        report.test_result_ids = JSON.parse(report.test_result_ids);
      }
      if (report.data) {
        report.data = JSON.parse(report.data);
      }

      return report;
    } catch (error) {
      logger.error('Error fetching report by ID', { id, error: error.message });
      throw error;
    }
  }

  /**
   * Update report
   */
  async updateReport(id, updateData) {
    try {
      const fields = [];
      const values = [];
      let paramCount = 0;

      // Build dynamic update query
      Object.keys(updateData).forEach(key => {
        if (updateData[key] !== undefined) {
          paramCount++;
          fields.push(`${key} = $${paramCount}`);
          
          // Handle JSON fields
          if (['parameters', 'test_result_ids', 'data'].includes(key)) {
            values.push(JSON.stringify(updateData[key]));
          } else {
            values.push(updateData[key]);
          }
        }
      });

      if (fields.length === 0) {
        throw new Error('No fields to update');
      }

      paramCount++;
      values.push(id);

      const updateQuery = `
        UPDATE reports 
        SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${paramCount}
        RETURNING *
      `;

      const result = await query(updateQuery, values);
      
      if (result.rows.length === 0) {
        return null;
      }

      logger.info('Report updated successfully', { id });
      return result.rows[0];
    } catch (error) {
      logger.error('Error updating report', { id, error: error.message });
      throw error;
    }
  }

  /**
   * Delete report
   */
  async deleteReport(id) {
    try {
      const deleteQuery = 'DELETE FROM reports WHERE id = $1 RETURNING id';
      const result = await query(deleteQuery, [id]);
      
      if (result.rows.length === 0) {
        return false;
      }

      logger.info('Report deleted successfully', { id });
      return true;
    } catch (error) {
      logger.error('Error deleting report', { id, error: error.message });
      throw error;
    }
  }

  /**
   * Generate performance summary report
   */
  async generatePerformanceSummary(testResultIds, reportName) {
    try {
      return await transaction(async (client) => {
        // Get test results data
        const testResultsQuery = `
          SELECT 
            test_name, timestamp, duration, total_requests,
            successful_requests, failed_requests, average_response_time,
            min_response_time, max_response_time, throughput, error_rate
          FROM test_results 
          WHERE id = ANY($1)
          ORDER BY timestamp
        `;
        
        const testResults = await client.query(testResultsQuery, [testResultIds]);
        
        if (testResults.rows.length === 0) {
          throw new Error('No test results found for the provided IDs');
        }

        // Calculate summary statistics
        const data = testResults.rows;
        const summary = {
          total_tests: data.length,
          date_range: {
            start: data[0].timestamp,
            end: data[data.length - 1].timestamp
          },
          performance_metrics: {
            avg_response_time: data.reduce((sum, row) => sum + parseFloat(row.average_response_time), 0) / data.length,
            min_response_time: Math.min(...data.map(row => parseFloat(row.min_response_time))),
            max_response_time: Math.max(...data.map(row => parseFloat(row.max_response_time))),
            avg_throughput: data.reduce((sum, row) => sum + parseFloat(row.throughput), 0) / data.length,
            avg_error_rate: data.reduce((sum, row) => sum + parseFloat(row.error_rate), 0) / data.length,
            total_requests: data.reduce((sum, row) => sum + parseInt(row.total_requests), 0),
            total_successful: data.reduce((sum, row) => sum + parseInt(row.successful_requests), 0),
            total_failed: data.reduce((sum, row) => sum + parseInt(row.failed_requests), 0)
          },
          test_details: data
        };

        // Create the report
        const reportData = {
          name: reportName || `Performance Summary - ${new Date().toISOString().split('T')[0]}`,
          description: `Performance summary report for ${data.length} test results`,
          report_type: 'performance_summary',
          parameters: { test_result_ids: testResultIds },
          test_result_ids: testResultIds,
          data: summary,
          status: 'completed'
        };

        return await this.createReport(reportData);
      });
    } catch (error) {
      logger.error('Error generating performance summary', { error: error.message });
      throw error;
    }
  }

  /**
   * Get reports by type
   */
  async getReportsByType(reportType, limit = 10) {
    try {
      const selectQuery = `
        SELECT 
          r.id, r.name, r.description, r.status, r.created_at,
          u.username as generated_by_username
        FROM reports r
        LEFT JOIN users u ON r.generated_by = u.id
        WHERE r.report_type = $1
        ORDER BY r.created_at DESC
        LIMIT $2
      `;

      const result = await query(selectQuery, [reportType, limit]);
      return result.rows;
    } catch (error) {
      logger.error('Error fetching reports by type', { reportType, error: error.message });
      throw error;
    }
  }

  /**
   * Get report statistics
   */
  async getReportStats() {
    try {
      const statsQuery = `
        SELECT 
          COUNT(*) as total_reports,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_reports,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_reports,
          COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_reports,
          COUNT(CASE WHEN report_type = 'performance_summary' THEN 1 END) as performance_reports,
          COUNT(CASE WHEN report_type = 'trend_analysis' THEN 1 END) as trend_reports,
          COUNT(CASE WHEN report_type = 'comparison' THEN 1 END) as comparison_reports
        FROM reports
      `;

      const result = await query(statsQuery);
      return result.rows[0];
    } catch (error) {
      logger.error('Error fetching report statistics', { error: error.message });
      throw error;
    }
  }
}

module.exports = new ReportsService();