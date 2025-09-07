import axios from 'axios';

const testAnalysis = async () => {
  try {
    console.log('Testing AI analysis...');
    const startTime = Date.now();
    
    // Use the analysis ID from the previous upload
    const analysisId = 'a7156b6c-3e7d-4b9e-8c1f-4ecdc9bd50c7';
    
    const response = await axios.post(`http://localhost:3001/api/jtl/analyze/${analysisId}`, {
      analysisType: 'full'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    const endTime = Date.now();
    console.log(`Analysis completed in ${endTime - startTime}ms`);
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('Analysis failed:', error.response?.data || error.message);
  }
};

testAnalysis();