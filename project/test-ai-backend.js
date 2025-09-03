const axios = require('axios');

// Test data for AI analysis
const testJMeterData = {
  results: [
    { elapsed: 150, success: true, timeStamp: Date.now() - 10000 },
    { elapsed: 200, success: true, timeStamp: Date.now() - 9000 },
    { elapsed: 180, success: false, timeStamp: Date.now() - 8000 },
    { elapsed: 220, success: true, timeStamp: Date.now() - 7000 },
    { elapsed: 190, success: true, timeStamp: Date.now() - 6000 }
  ],
  stats: [
    { label: 'Test API', samples: 5, average: 188, min: 150, max: 220, errorRate: 20 }
  ],
  averageResponseTime: 188,
  totalSamples: 5,
  totalErrors: 1,
  startTime: Date.now() - 10000,
  endTime: Date.now()
};

async function testAIBackend() {
  const baseURL = 'http://localhost:3001/api';
  
  console.log('🧪 Testing AI Backend Functionality...\n');
  
  try {
    // Test 1: Health check
    console.log('1. Testing backend health...');
    const healthResponse = await axios.get(`${baseURL}/health`);
    console.log('✅ Backend health:', healthResponse.data.message);
    
    // Test 2: AI Insights
    console.log('\n2. Testing AI insights generation...');
    try {
      const insightsResponse = await axios.post(`${baseURL}/ai/insights`, {
        analysisData: testJMeterData,
        options: {
          includePatterns: true,
          includeAnomalies: true,
          includePredictions: true,
          includeRecommendations: true
        }
      });
      console.log('✅ AI Insights generated successfully');
      console.log('📊 Insights summary:', JSON.stringify(insightsResponse.data, null, 2));
    } catch (error) {
      console.log('❌ AI Insights failed:', error.response?.data || error.message);
    }
    
    // Test 3: AI Visualizations
    console.log('\n3. Testing AI visualizations...');
    try {
      const vizResponse = await axios.post(`${baseURL}/ai/visualization`, {
        analysisData: testJMeterData,
        visualizationType: 'comprehensive'
      });
      console.log('✅ AI Visualizations generated successfully');
      console.log('📈 Visualization data available');
    } catch (error) {
      console.log('❌ AI Visualizations failed:', error.response?.data || error.message);
    }
    
    // Test 4: Pattern Detection
    console.log('\n4. Testing pattern detection...');
    try {
      const patternResponse = await axios.post(`${baseURL}/ai/patterns/detect`, {
        analysisData: testJMeterData,
        patternTypes: ['performance', 'error', 'temporal']
      });
      console.log('✅ Pattern detection completed');
    } catch (error) {
      console.log('❌ Pattern detection failed:', error.response?.data || error.message);
    }
    
    // Test 5: Anomaly Detection
    console.log('\n5. Testing anomaly detection...');
    try {
      const anomalyResponse = await axios.post(`${baseURL}/ai/anomalies/detect`, {
        analysisData: testJMeterData,
        anomalyTypes: ['performance', 'error', 'statistical']
      });
      console.log('✅ Anomaly detection completed');
    } catch (error) {
      console.log('❌ Anomaly detection failed:', error.response?.data || error.message);
    }
    
  } catch (error) {
    console.error('❌ Backend connection failed:', error.message);
  }
}

// Run the test
testAIBackend().then(() => {
  console.log('\n🏁 AI Backend testing completed');
}).catch(error => {
  console.error('💥 Test execution failed:', error);
});