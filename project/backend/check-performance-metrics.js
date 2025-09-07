import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function checkPerformanceMetrics() {
  try {
    // Check if performance_metrics table exists
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'performance_metrics'
      );
    `);
    
    console.log('Performance metrics table exists:', tableCheck.rows[0].exists);
    
    if (tableCheck.rows[0].exists) {
      // Get table schema
      const schemaQuery = await pool.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'performance_metrics'
        ORDER BY ordinal_position;
      `);
      
      console.log('\nPerformance metrics table schema:');
      schemaQuery.rows.forEach(row => {
        console.log(`  ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
      });
      
      // Check record count
      const countQuery = await pool.query('SELECT COUNT(*) FROM performance_metrics');
      console.log(`\nTotal records in performance_metrics: ${countQuery.rows[0].count}`);
      
      // Get sample data if any exists
      if (parseInt(countQuery.rows[0].count) > 0) {
        const sampleQuery = await pool.query('SELECT * FROM performance_metrics LIMIT 3');
        console.log('\nSample records:');
        sampleQuery.rows.forEach((row, index) => {
          console.log(`Record ${index + 1}:`, row);
        });
      }
    }
    
  } catch (error) {
    console.error('Error checking performance_metrics:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    await pool.end();
  }
}

checkPerformanceMetrics();