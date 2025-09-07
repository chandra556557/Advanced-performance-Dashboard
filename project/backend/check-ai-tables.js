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

async function checkAITables() {
  try {
    // Check ai_anomalies table
    const anomaliesCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'ai_anomalies'
      );
    `);
    
    console.log('AI anomalies table exists:', anomaliesCheck.rows[0].exists);
    
    if (anomaliesCheck.rows[0].exists) {
      const anomaliesSchema = await pool.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'ai_anomalies'
        ORDER BY ordinal_position;
      `);
      
      console.log('\nAI anomalies table schema:');
      anomaliesSchema.rows.forEach(row => {
        console.log(`  ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
      });
    }
    
    // Check ai_insights table
    const insightsCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'ai_insights'
      );
    `);
    
    console.log('\nAI insights table exists:', insightsCheck.rows[0].exists);
    
    if (insightsCheck.rows[0].exists) {
      const insightsSchema = await pool.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'ai_insights'
        ORDER BY ordinal_position;
      `);
      
      console.log('\nAI insights table schema:');
      insightsSchema.rows.forEach(row => {
        console.log(`  ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
      });
    }
    
    // Check for any tables that might have response_time column
    const responseTimeCheck = await pool.query(`
      SELECT table_name, column_name
      FROM information_schema.columns
      WHERE column_name LIKE '%response_time%'
      ORDER BY table_name, column_name;
    `);
    
    console.log('\nTables with response_time columns:');
    responseTimeCheck.rows.forEach(row => {
      console.log(`  ${row.table_name}.${row.column_name}`);
    });
    
  } catch (error) {
    console.error('Error checking AI tables:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    await pool.end();
  }
}

checkAITables();