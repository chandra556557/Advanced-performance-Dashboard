const { query, transaction } = require('../config/database');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'testResultsService' },
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/testResults.log' })
  ]
});

class TestResultsService {
  /**
   * Create a new test result
   */
  async createTestResult(testData) {
    try {
      const {
        test_name,
        timestamp,
        duration,
        total_requests,
        successful_requests,
        failed_requests,
        average_response_time,
        min_response_time,
        max_response_time,
        throughput,
        error_rate,
        raw_data,
        user_id
      } = testData;

      const insertQuery = `
        INSERT INTO test_results (
          test_name, timestamp, duration, total_requests, successful_requests,
          failed_requests, average_response_time, min_response_time, max_response_time,
          throughput, error_rate, raw_data, user_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING *
      `;

      const values = [
        test_name,
        timestamp || new Date(),
        duration,
        total_requests,
        successful_requests,
        failed_requests,
        average_response_time,
        min_response_time,
        max_response_time,
        throughput,
        error_rate,
        JSON.stringify(raw_data),
        user_id || 1 // Default to admin user
      ];

      const result = await query(insertQuery, values);
      logger.info('Test result created successfully', { id: result.rows[0].id });
      return result.rows[0];
    } catch (error) {
      logger.error('Error creating test result', { error: error.message });
      throw error;
    }
  }

  /**
   * Get all test results with pagination
   */
  async getAllTestResults(page = 1, limit = 50, filters = {}) {
    try {
      const offset = (page - 1) * limit;
      let whereClause = 'WHERE 1=1';
      const values = [];
      let paramCount = 0;

      // Apply filters
      if (filters.test_name) {
        paramCount++;
        whereClause += ` AND test_name ILIKE $${paramCount}`;
        values.push(`%${filters.test_name}%`);
      }

      if (filters.start_date) {
        paramCount++;
        whereClause += ` AND timestamp >= $${paramCount}`;
        values.push(filters.start_date);
      }

      if (filters.end_date) {
        paramCount++;
        whereClause += ` AND timestamp <= $${paramCount}`;
        values.push(filters.end_date);
      }

      if (filters.user_id) {
        paramCount++;
        whereClause += ` AND user_id = $${paramCount}`;
        values.push(filters.user_id);
      }

      // Get total count
      const countQuery = `SELECT COUNT(*) FROM test_results ${whereClause}`;
      const countResult = await query(countQuery, values);
      const totalCount = parseInt(countResult.rows[0].count);

      // Get paginated results
      const selectQuery = `
        SELECT 
          id, test_name, timestamp, duration, total_requests,
          successful_requests, failed_requests, average_response_time,
          min_response_time, max_response_time, throughput, error_rate,
          user_id, created_at, updated_at
        FROM test_results 
        ${whereClause}
        ORDER BY timestamp DESC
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
      logger.error('Error fetching test results', { error: error.message });
      throw error;
    }
  }

  /**
   * Get test result by ID
   */
  async getTestResultById(id) {
    try {
      const selectQuery = 'SELECT * FROM test_results WHERE id = $1';
      const result = await query(selectQuery, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }

      const testResult = result.rows[0];
      // Parse raw_data if it exists
      if (testResult.raw_data) {
        testResult.raw_data = JSON.parse(testResult.raw_data);
      }

      return testResult;
    } catch (error) {
      logger.error('Error fetching test result by ID', { id, error: error.message });
      throw error;
    }
  }

  /**
   * Update test result
   */
  async updateTestResult(id, updateData) {
    try {
      const fields = [];
      const values = [];
      let paramCount = 0;

      // Build dynamic update query
      Object.keys(updateData).forEach(key => {
        if (updateData[key] !== undefined) {
          paramCount++;
          fields.push(`${key} = $${paramCount}`);
          values.push(key === 'raw_data' ? JSON.stringify(updateData[key]) : updateData[key]);
        }
      });

      if (fields.length === 0) {
        throw new Error('No fields to update');
      }

      paramCount++;
      values.push(id);

      const updateQuery = `
        UPDATE test_results 
        SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${paramCount}
        RETURNING *
      `;

      const result = await query(updateQuery, values);
      
      if (result.rows.length === 0) {
        return null;
      }

      logger.info('Test result updated successfully', { id });
      return result.rows[0];
    } catch (error) {
      logger.error('Error updating test result', { id, error: error.message });
      throw error;
    }
  }

  /**
   * Delete test result
   */
  async deleteTestResult(id) {
    try {
      const deleteQuery = 'DELETE FROM test_results WHERE id = $1 RETURNING id';
      const result = await query(deleteQuery, [id]);
      
      if (result.rows.length === 0) {
        return false;
      }

      logger.info('Test result deleted successfully', { id });
      return true;
    } catch (error) {
      logger.error('Error deleting test result', { id, error: error.message });
      throw error;
    }
  }

  /**
   * Get test results statistics
   */
  async getTestResultsStats(filters = {}) {
    try {
      let whereClause = 'WHERE 1=1';
      const values = [];
      let paramCount = 0;

      // Apply filters
      if (filters.start_date) {
        paramCount++;
        whereClause += ` AND timestamp >= $${paramCount}`;
        values.push(filters.start_date);
      }

      if (filters.end_date) {
        paramCount++;
        whereClause += ` AND timestamp <= $${paramCount}`;
        values.push(filters.end_date);
      }

      const statsQuery = `
        SELECT 
          COUNT(*) as total_tests,
          AVG(average_response_time) as avg_response_time,
          AVG(throughput) as avg_throughput,
          AVG(error_rate) as avg_error_rate,
          SUM(total_requests) as total_requests,
          SUM(successful_requests) as total_successful,
          SUM(failed_requests) as total_failed
        FROM test_results 
        ${whereClause}
      `;

      const result = await query(statsQuery, values);
      return result.rows[0];
    } catch (error) {
      logger.error('Error fetching test results statistics', { error: error.message });
      throw error;
    }
  }

  /**
   * Get recent test results for dashboard
   */
  async getRecentTestResults(limit = 10) {
    try {
      const selectQuery = `
        SELECT 
          id, test_name, timestamp, duration, total_requests,
          successful_requests, failed_requests, average_response_time,
          throughput, error_rate
        FROM test_results 
        ORDER BY timestamp DESC
        LIMIT $1
      `;

      const result = await query(selectQuery, [limit]);
      return result.rows;
    } catch (error) {
      logger.error('Error fetching recent test results', { error: error.message });
      throw error;
    }
  }
}

module.exports = new TestResultsService();