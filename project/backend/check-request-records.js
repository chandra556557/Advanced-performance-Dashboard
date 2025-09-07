import { query } from './src/database/config.js';

async function checkRequestRecordsSchema() {
  try {
    console.log('Checking request_records table schema...');
    
    // Check table structure
    const schemaResult = await query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'request_records'
      ORDER BY ordinal_position;
    `);
    
    console.log('\nRequest Records Table Columns:');
    schemaResult.rows.forEach(row => {
      console.log(`- ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });
    
    // Check if there are any records
    const countResult = await query('SELECT COUNT(*) as count FROM request_records');
    console.log(`\nTotal records in request_records: ${countResult.rows[0].count}`);
    
    // Sample a few records to see the structure
    if (parseInt(countResult.rows[0].count) > 0) {
      const sampleResult = await query('SELECT * FROM request_records LIMIT 3');
      console.log('\nSample records:');
      sampleResult.rows.forEach((row, index) => {
        console.log(`Record ${index + 1}:`, Object.keys(row));
      });
    }
    
  } catch (error) {
    console.error('Error checking request_records schema:', error.message);
  }
  
  process.exit(0);
}

checkRequestRecordsSchema();