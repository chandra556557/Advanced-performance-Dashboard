const axios = require('axios');

async function testAIAnalysis() {
  try {
    console.log('Testing AI analysis endpoint...');
    
    const response = await axios.post('http://localhost:3002/api/jtl/analyze/56896980-7917-478d-a833-76aa59891c62', {
      analysisType: 'full'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('AI Analysis Success!');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('AI Analysis Failed:');
    console.error('Status:', error.response?.status);
    console.error('Error:', error.response?.data || error.message);
  }
}

testAIAnalysis();