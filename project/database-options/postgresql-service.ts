import { Pool, PoolClient } from 'pg';
import { SavedReport, ReportFilter, ReportSummary, ReportComparison } from '../src/types/reports';
import { JMeterAnalysis } from '../src/types';

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'jmeter_dashboard',
  user: process.env.DB_USER || 'jmeter_user',
  password: process.env.DB_PASSWORD || 'your_secure_password',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

// Create connection pool
const pool = new Pool(dbConfig);

// Helper function to execute queries
const query = async (text: string, params?: any[]): Promise<any> => {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } finally {
    client.release();
  }
};

export const postgresReportService = {
  // Save a new report
  async saveReport(
    name: string,
    analysis: JMeterAnalysis,
    createdBy: string,
    options: {
      description?: string;
      tags?: string[];
      isPublic?: boolean;
      fileInfo?: {
        originalFileName: string;
        fileSize: number;
        fileType: string;
      };
    } = {}
  ): Promise<SavedReport> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const metadata = {
        testDuration: analysis.testDuration,
        totalSamples: analysis.totalSamples,
        totalErrors: analysis.totalErrors,
        averageResponseTime: analysis.averageResponseTime,
        maxConcurrentUsers: analysis.maxConcurrentUsers,
        testStartTime: analysis.testStartTime,
        testEndTime: analysis.testEndTime,
      };

      // Insert report
      const reportResult = await client.query(
        `INSERT INTO reports (name, description, analysis, created_by, is_public, file_info, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          name,
          options.description || '',
          JSON.stringify(analysis),
          createdBy,
          options.isPublic || false,
          JSON.stringify(options.fileInfo || {}),
          JSON.stringify(metadata)
        ]
      );

      const report = reportResult.rows[0];

      // Handle tags
      if (options.tags && options.tags.length > 0) {
        for (const tagName of options.tags) {
          // Insert tag if it doesn't exist
          await client.query(
            `INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
            [tagName]
          );

          // Get tag ID
          const tagResult = await client.query(
            `SELECT id FROM tags WHERE name = $1`,
            [tagName]
          );

          // Link report to tag
          await client.query(
            `INSERT INTO report_tags (report_id, tag_id) VALUES ($1, $2)`,
            [report.id, tagResult.rows[0].id]
          );
        }
      }

      await client.query('COMMIT');

      return {
        id: report.id,
        name: report.name,
        description: report.description,
        analysis: JSON.parse(report.analysis),
        createdAt: report.created_at.toISOString(),
        updatedAt: report.updated_at.toISOString(),
        createdBy: report.created_by,
        tags: options.tags || [],
        isPublic: report.is_public,
        fileInfo: JSON.parse(report.file_info || '{}'),
        metadata: JSON.parse(report.metadata),
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  // Get reports with filtering
  async getReports(filter?: ReportFilter): Promise<ReportSummary[]> {
    let queryText = `
      SELECT r.*, 
             array_agg(DISTINCT t.name) FILTER (WHERE t.name IS NOT NULL) as tags
      FROM reports r
      LEFT JOIN report_tags rt ON r.id = rt.report_id
      LEFT JOIN tags t ON rt.tag_id = t.id
    `;

    const conditions: string[] = [];
    const params: any[] = [];
    let paramCount = 0;

    if (filter) {
      if (filter.createdBy) {
        conditions.push(`r.created_by = $${++paramCount}`);
        params.push(filter.createdBy);
      }

      if (filter.isPublic !== undefined) {
        conditions.push(`r.is_public = $${++paramCount}`);
        params.push(filter.isPublic);
      }

      if (filter.searchTerm) {
        conditions.push(`(
          to_tsvector('english', r.name || ' ' || COALESCE(r.description, '')) 
          @@ plainto_tsquery('english', $${++paramCount})
        )`);
        params.push(filter.searchTerm);
      }

      if (filter.dateRange) {
        conditions.push(`r.created_at BETWEEN $${++paramCount} AND $${++paramCount}`);
        params.push(filter.dateRange.start, filter.dateRange.end);
      }
    }

    if (conditions.length > 0) {
      queryText += ' WHERE ' + conditions.join(' AND ');
    }

    queryText += ' GROUP BY r.id ORDER BY r.created_at DESC';

    const result = await query(queryText, params);

    let reports = result.rows.map((row: any) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      createdAt: row.created_at.toISOString(),
      updatedAt: row.updated_at.toISOString(),
      createdBy: row.created_by,
      tags: row.tags || [],
      isPublic: row.is_public,
      metadata: JSON.parse(row.metadata),
    }));

    // Filter by tags if specified
    if (filter?.tags && filter.tags.length > 0) {
      reports = reports.filter((report: any) =>
        filter.tags!.some(tag => report.tags.includes(tag))
      );
    }

    return reports;
  },

  // Get a specific report by ID
  async getReport(id: string): Promise<SavedReport | null> {
    const result = await query(
      `SELECT r.*, 
              array_agg(DISTINCT t.name) FILTER (WHERE t.name IS NOT NULL) as tags
       FROM reports r
       LEFT JOIN report_tags rt ON r.id = rt.report_id
       LEFT JOIN tags t ON rt.tag_id = t.id
       WHERE r.id = $1
       GROUP BY r.id`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      analysis: JSON.parse(row.analysis),
      createdAt: row.created_at.toISOString(),
      updatedAt: row.updated_at.toISOString(),
      createdBy: row.created_by,
      tags: row.tags || [],
      isPublic: row.is_public,
      fileInfo: JSON.parse(row.file_info || '{}'),
      metadata: JSON.parse(row.metadata),
    };
  },

  // Update an existing report
  async updateReport(
    id: string,
    updates: Partial<Pick<SavedReport, 'name' | 'description' | 'tags' | 'isPublic'>>
  ): Promise<SavedReport> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Update report basic info
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramCount = 0;

      if (updates.name !== undefined) {
        updateFields.push(`name = $${++paramCount}`);
        params.push(updates.name);
      }

      if (updates.description !== undefined) {
        updateFields.push(`description = $${++paramCount}`);
        params.push(updates.description);
      }

      if (updates.isPublic !== undefined) {
        updateFields.push(`is_public = $${++paramCount}`);
        params.push(updates.isPublic);
      }

      updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
      params.push(id);

      const result = await client.query(
        `UPDATE reports SET ${updateFields.join(', ')} WHERE id = $${++paramCount} RETURNING *`,
        params
      );

      if (result.rows.length === 0) {
        throw new Error('Report not found');
      }

      // Update tags if provided
      if (updates.tags !== undefined) {
        // Remove existing tags
        await client.query('DELETE FROM report_tags WHERE report_id = $1', [id]);

        // Add new tags
        for (const tagName of updates.tags) {
          await client.query(
            `INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
            [tagName]
          );

          const tagResult = await client.query(
            `SELECT id FROM tags WHERE name = $1`,
            [tagName]
          );

          await client.query(
            `INSERT INTO report_tags (report_id, tag_id) VALUES ($1, $2)`,
            [id, tagResult.rows[0].id]
          );
        }
      }

      await client.query('COMMIT');

      // Return updated report
      return await this.getReport(id) as SavedReport;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  // Delete a report
  async deleteReport(id: string): Promise<void> {
    const result = await query('DELETE FROM reports WHERE id = $1', [id]);
    
    if (result.rowCount === 0) {
      throw new Error('Report not found');
    }
  },

  // Get all unique tags
  async getAllTags(): Promise<string[]> {
    const result = await query('SELECT name FROM tags ORDER BY name');
    return result.rows.map((row: any) => row.name);
  },

  // Save a report comparison
  async saveComparison(
    name: string,
    reportIds: string[],
    createdBy: string,
    description?: string
  ): Promise<ReportComparison> {
    // Get reports for comparison
    const reports = await Promise.all(
      reportIds.map(id => this.getReport(id))
    );

    const validReports = reports.filter(r => r !== null) as SavedReport[];
    
    if (validReports.length !== reportIds.length) {
      throw new Error('Some reports not found');
    }

    const comparisonData = {
      metrics: validReports.map(report => ({
        reportId: report.id,
        reportName: report.name,
        averageResponseTime: report.metadata.averageResponseTime,
        throughput: report.analysis.stats.reduce((sum, stat) => sum + stat.throughput, 0) / report.analysis.stats.length,
        errorRate: (report.metadata.totalErrors / report.metadata.totalSamples) * 100,
        totalSamples: report.metadata.totalSamples,
      })),
      insights: this.generateComparisonInsights(validReports),
    };

    const result = await query(
      `INSERT INTO report_comparisons (name, description, report_ids, comparison_data, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, description, reportIds, JSON.stringify(comparisonData), createdBy]
    );

    const comparison = result.rows[0];
    return {
      id: comparison.id,
      name: comparison.name,
      description: comparison.description,
      reportIds: comparison.report_ids,
      createdAt: comparison.created_at.toISOString(),
      createdBy: comparison.created_by,
      comparisonData: JSON.parse(comparison.comparison_data),
    };
  },

  // Get all comparisons
  async getComparisons(createdBy?: string): Promise<ReportComparison[]> {
    let queryText = 'SELECT * FROM report_comparisons';
    const params: any[] = [];

    if (createdBy) {
      queryText += ' WHERE created_by = $1';
      params.push(createdBy);
    }

    queryText += ' ORDER BY created_at DESC';

    const result = await query(queryText, params);
    
    return result.rows.map((row: any) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      reportIds: row.report_ids,
      createdAt: row.created_at.toISOString(),
      createdBy: row.created_by,
      comparisonData: JSON.parse(row.comparison_data),
    }));
  },

  // Helper method for generating comparison insights
  private generateComparisonInsights(reports: SavedReport[]): string[] {
    const insights: string[] = [];

    if (reports.length < 2) {
      return insights;
    }

    // Compare response times
    const avgResponseTimes = reports.map(r => r.metadata.averageResponseTime);
    const minResponseTime = Math.min(...avgResponseTimes);
    const maxResponseTime = Math.max(...avgResponseTimes);
    const bestReport = reports[avgResponseTimes.indexOf(minResponseTime)];
    const worstReport = reports[avgResponseTimes.indexOf(maxResponseTime)];

    if (maxResponseTime > minResponseTime * 1.2) {
      insights.push(`${bestReport.name} has significantly better response times (${minResponseTime.toFixed(0)}ms) compared to ${worstReport.name} (${maxResponseTime.toFixed(0)}ms)`);
    }

    // Compare error rates
    const errorRates = reports.map(r => (r.metadata.totalErrors / r.metadata.totalSamples) * 100);
    const minErrorRate = Math.min(...errorRates);
    const maxErrorRate = Math.max(...errorRates);

    if (maxErrorRate > minErrorRate + 1) {
      const bestErrorReport = reports[errorRates.indexOf(minErrorRate)];
      const worstErrorReport = reports[errorRates.indexOf(maxErrorRate)];
      insights.push(`${bestErrorReport.name} has a lower error rate (${minErrorRate.toFixed(1)}%) compared to ${worstErrorReport.name} (${maxErrorRate.toFixed(1)}%)`);
    }

    return insights;
  },

  // Close database connection
  async close(): Promise<void> {
    await pool.end();
  }
};