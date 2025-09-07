import axios from 'axios';
import { query } from './src/database/config.js';

const debugAnalysis = async () => {
  try {
    console.log('Starting debug analysis...');
    
    // Check if analysis exists
    const analysisId = 'a7156b6c-3e7d-4b9e-8c1f-4ecdc9bd50c7';
    const analysisResult = await query('SELECT * FROM analysis_sessions WHERE id = $1', [analysisId]);
    
    if (analysisResult.rows.length === 0) {
      console.log('Analysis not found in database');
      return;
    }
    
    console.log('Analysis found:', analysisResult.rows[0]);
    
    // Check request records
    const recordsResult = await query('SELECT COUNT(*) as count FROM request_records WHERE session_id = $1', [analysisId]);
    console.log(`Found ${recordsResult.rows[0].count} request records`);
    
    // Try to call the analysis endpoint with detailed error logging
    console.log('\nCalling analysis endpoint...');
    
    try {
      const response = await axios.post(`http://localhost:3001/api/jtl/analyze/${analysisId}`, {
        analysisType: 'full'
      }, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });
      
      console.log('Analysis successful:', response.data);
      
    } catch (axiosError) {
      console.error('\nHTTP Error Details:');
      console.error('Status:', axiosError.response?.status);
      console.error('Status Text:', axiosError.response?.statusText);
      console.error('Response Data:', JSON.stringify(axiosError.response?.data, null, 2));
      console.error('Request URL:', axiosError.config?.url);
      console.error('Request Method:', axiosError.config?.method);
      
      if (axiosError.response?.data?.details) {
        console.error('\nError Details:', axiosError.response.data.details);
      }
    }
    
  } catch (error) {
    console.error('Debug failed:', error.message);
    console.error('Stack:', error.stack);
  }
  
  process.exit(0);
};

debugAnalysis();