import { Pool } from 'pg';
import config from './src/database/config.js';

async function checkSchema() {
  const pool = new Pool(config.database);
  
  try {
    console.log('Checking database schema...');
    
    // Check request_records table structure
    const requestRecordsSchema = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'request_records' 
      ORDER BY ordinal_position;
    `);
    
    console.log('\n=== request_records table columns ===');
    requestRecordsSchema.rows.forEach(row => {
      console.log(`${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });
    
    // Check performance_metrics table structure
    const performanceMetricsSchema = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'performance_metrics' 
      ORDER BY ordinal_position;
    `);
    
    console.log('\n=== performance_metrics table columns ===');
    performanceMetricsSchema.rows.forEach(row => {
      console.log(`${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });
    
    // Check ai_anomalies table structure
    const aiAnomaliesSchema = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'ai_anomalies' 
      ORDER BY ordinal_position;
    `);
    
    console.log('\n=== ai_anomalies table columns ===');
    aiAnomaliesSchema.rows.forEach(row => {
      console.log(`${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });
    
    // Search for any tables with response_time column
    const tablesWithResponseTime = await pool.query(`
      SELECT table_name, column_name 
      FROM information_schema.columns 
      WHERE column_name LIKE '%response_time%' OR column_name LIKE '%response%time%';
    `);
    
    console.log('\n=== Tables with response_time columns ===');
    if (tablesWithResponseTime.rows.length > 0) {
      tablesWithResponseTime.rows.forEach(row => {
        console.log(`${row.table_name}.${row.column_name}`);
      });
    } else {
      console.log('No tables found with response_time columns');
    }
    
  } catch (error) {
    console.error('Error checking schema:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    await pool.end();
  }
}

checkSchema();