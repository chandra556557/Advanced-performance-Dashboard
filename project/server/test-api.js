const axios = require('axios');

async function testAPI() {
  console.log('🧪 Testing API endpoint...');
  
  const testData = {
    testName: 'Sample Test',
    fileName: 'sample.jtl',
    userId: 'test-user',
    analysis: {
      aggregateStats: {
        averageResponseTime: 150,
        errorRate: 0.05,
        throughputPerSecond: 25,
        totalSamples: 1000,
        totalErrors: 50
      },
      results: []
    },
    metadata: {
      testEnvironment: 'staging',
      testType: 'load_test',
      userCount: 10,
      duration: 300
    }
  };
  
  try {
    const response = await axios.post('http://localhost:3001/api/test-results', testData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ API Test Successful!');
    console.log('📊 Response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('❌ API Test Failed:');
    console.error('   Status:', error.response?.status);
    console.error('   Message:', error.response?.data?.error || error.message);
    console.error('   Details:', error.response?.data?.message);
  }
}

testAPI();