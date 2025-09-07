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

// Override the pool.query method to log all SQL queries
const originalQuery = pool.query.bind(pool);
pool.query = function(text, params) {
  console.log('\n=== SQL Query ===');
  console.log('Query:', text);
  if (params) {
    console.log('Params:', params);
  }
  console.log('================\n');
  
  return originalQuery(text, params).catch(error => {
    console.error('\n!!! SQL ERROR !!!');
    console.error('Query that failed:', text);
    if (params) {
      console.error('Params:', params);
    }
    console.error('Error:', error.message);
    console.error('!!!!!!!!!!!!!!!\n');
    throw error;
  });
};

// Import and run the analysis
import('./src/services/aiAnalysisEngine.js').then(async (module) => {
  const { AIAnalysisEngine } = module;
  const aiEngine = new AIAnalysisEngine();
  
  try {
    console.log('Testing AI Analysis Engine...');
    
    // Test with sample data
    const sampleData = [
      {
        timestamp: Date.now(),
        responseTime: 200,
        success: true,
        label: 'test',
        bytes: 1024,
        sentBytes: 512,
        latency: 50,
        connectTime: 10,
        threadName: 'Thread-1',
        responseCode: 200
      }
    ];
    
    console.log('Calling analyzeJTLData...');
    const result = await aiEngine.analyzeJTLData(sampleData);
    console.log('Analysis completed successfully:', result);
    
  } catch (error) {
    console.error('Error during analysis:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    await pool.end();
  }
});