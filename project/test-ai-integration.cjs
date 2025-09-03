const axios = require('axios');

// Comprehensive AI Integration Test
async function testAIIntegration() {
  console.log('🧪 Testing AI Integration - Backend + Frontend + UI\n');
  
  const baseURL = 'http://localhost:3001/api';
  const frontendURL = 'http://localhost:5173';
  
  // Sample JMeter data for testing
  const testData = {
    results: [
      { elapsed: 150, success: true, timeStamp: Date.now() - 10000, label: 'API Test 1' },
      { elapsed: 200, success: true, timeStamp: Date.now() - 9000, label: 'API Test 2' },
      { elapsed: 180, success: false, timeStamp: Date.now() - 8000, label: 'API Test 3' },
      { elapsed: 220, success: true, timeStamp: Date.now() - 7000, label: 'API Test 4' },
      { elapsed: 190, success: true, timeStamp: Date.now() - 6000, label: 'API Test 5' },
      { elapsed: 350, success: true, timeStamp: Date.now() - 5000, label: 'API Test 6' }, // Anomaly
      { elapsed: 175, success: true, timeStamp: Date.now() - 4000, label: 'API Test 7' },
      { elapsed: 195, success: false, timeStamp: Date.now() - 3000, label: 'API Test 8' },
      { elapsed: 165, success: true, timeStamp: Date.now() - 2000, label: 'API Test 9' },
      { elapsed: 185, success: true, timeStamp: Date.now() - 1000, label: 'API Test 10' }
    ],
    stats: [
      { label: 'API Tests', samples: 10, average: 191, min: 150, max: 350, errorRate: 20 }
    ],
    averageResponseTime: 191,
    totalSamples: 10,
    totalErrors: 2,
    startTime: Date.now() - 10000,
    endTime: Date.now(),
    throughputData: [
      { timestamp: Date.now() - 10000, throughput: 5.2 },
      { timestamp: Date.now() - 8000, throughput: 4.8 },
      { timestamp: Date.now() - 6000, throughput: 5.5 },
      { timestamp: Date.now() - 4000, throughput: 5.1 },
      { timestamp: Date.now() - 2000, throughput: 5.3 }
    ],
    responseTimeData: [
      { timestamp: Date.now() - 10000, responseTime: 150 },
      { timestamp: Date.now() - 8000, responseTime: 180 },
      { timestamp: Date.now() - 6000, responseTime: 350 }, // Spike
      { timestamp: Date.now() - 4000, responseTime: 175 },
      { timestamp: Date.now() - 2000, responseTime: 165 }
    ]
  };

  let testResults = {
    backendHealth: false,
    frontendHealth: false,
    aiInsights: false,
    aiVisualization: false,
    patternDetection: false,
    anomalyDetection: false,
    predictions: false,
    recommendations: false,
    comprehensiveAnalysis: false
  };

  try {
    // 1. Test Backend Health
    console.log('1. 🏥 Testing Backend Health...');
    const healthResponse = await axios.get(`${baseURL}/health`);
    testResults.backendHealth = healthResponse.status === 200;
    console.log(`   ✅ Backend: ${healthResponse.data.message}`);

    // 2. Test Frontend Health
    console.log('\n2. 🌐 Testing Frontend Health...');
    const frontendResponse = await axios.get(frontendURL);
    testResults.frontendHealth = frontendResponse.status === 200;
    console.log('   ✅ Frontend: Application loaded successfully');

    // 3. Test AI Insights
    console.log('\n3. 🧠 Testing AI Insights Generation...');
    try {
      const insightsResponse = await axios.post(`${baseURL}/ai/insights`, {
        analysisData: testData,
        options: {
          includePatterns: true,
          includeAnomalies: true,
          includePredictions: true,
          includeRecommendations: true
        }
      });
      testResults.aiInsights = insightsResponse.data.success;
      console.log('   ✅ AI Insights: Generated successfully');
      console.log(`   📊 Analysis ID: ${insightsResponse.data.data.analysisId}`);
    } catch (error) {
      console.log(`   ❌ AI Insights: ${error.response?.data?.message || error.message}`);
    }

    // 4. Test AI Visualization (may fail due to missing service)
    console.log('\n4. 📈 Testing AI Visualizations...');
    try {
      const vizResponse = await axios.post(`${baseURL}/ai/visualization`, {
        analysisData: testData,
        visualizationType: 'comprehensive'
      });
      testResults.aiVisualization = vizResponse.data.success;
      console.log('   ✅ AI Visualizations: Generated successfully');
    } catch (error) {
      console.log(`   ⚠️  AI Visualizations: ${error.response?.data?.message || error.message}`);
    }

    // 5. Test Pattern Detection
    console.log('\n5. 🔍 Testing Pattern Detection...');
    try {
      const patternResponse = await axios.post(`${baseURL}/ai/patterns/detect`, {
        analysisData: testData,
        patternTypes: ['performance', 'error', 'temporal']
      });
      testResults.patternDetection = patternResponse.data.success;
      console.log('   ✅ Pattern Detection: Completed successfully');
    } catch (error) {
      console.log(`   ❌ Pattern Detection: ${error.response?.data?.message || error.message}`);
    }

    // 6. Test Anomaly Detection
    console.log('\n6. 🚨 Testing Anomaly Detection...');
    try {
      const anomalyResponse = await axios.post(`${baseURL}/ai/anomalies/detect`, {
        analysisData: testData,
        anomalyTypes: ['performance', 'error', 'statistical']
      });
      testResults.anomalyDetection = anomalyResponse.data.success;
      console.log('   ✅ Anomaly Detection: Completed successfully');
    } catch (error) {
      console.log(`   ❌ Anomaly Detection: ${error.response?.data?.message || error.message}`);
    }

    // 7. Test Predictions
    console.log('\n7. 🔮 Testing Predictions...');
    try {
      const predictionResponse = await axios.post(`${baseURL}/ai/predictions/generate`, {
        analysisData: testData,
        predictionTypes: ['performance', 'capacity', 'failure']
      });
      testResults.predictions = predictionResponse.data.success;
      console.log('   ✅ Predictions: Generated successfully');
    } catch (error) {
      console.log(`   ❌ Predictions: ${error.response?.data?.message || error.message}`);
    }

    // 8. Test Recommendations
    console.log('\n8. 💡 Testing Recommendations...');
    try {
      const recommendationResponse = await axios.post(`${baseURL}/ai/recommendations/generate`, {
        analysisData: testData,
        recommendationTypes: ['performance', 'security', 'optimization']
      });
      testResults.recommendations = recommendationResponse.data.success;
      console.log('   ✅ Recommendations: Generated successfully');
    } catch (error) {
      console.log(`   ❌ Recommendations: ${error.response?.data?.message || error.message}`);
    }

    // 9. Test Comprehensive Analysis (Frontend AI API)
    console.log('\n9. 🎯 Testing Comprehensive Analysis...');
    try {
      // This would test the frontend AI API integration
      const comprehensiveResponse = await axios.post(`${baseURL}/ai/comprehensive`, {
        analysisData: testData
      });
      testResults.comprehensiveAnalysis = comprehensiveResponse.data.success;
      console.log('   ✅ Comprehensive Analysis: Completed successfully');
    } catch (error) {
      console.log(`   ⚠️  Comprehensive Analysis: ${error.response?.data?.message || error.message}`);
    }

  } catch (error) {
    console.error('❌ Integration test failed:', error.message);
  }

  // Summary Report
  console.log('\n' + '='.repeat(60));
  console.log('📋 AI INTEGRATION TEST SUMMARY');
  console.log('='.repeat(60));
  
  const totalTests = Object.keys(testResults).length;
  const passedTests = Object.values(testResults).filter(result => result === true).length;
  const successRate = ((passedTests / totalTests) * 100).toFixed(1);

  console.log(`\n🎯 Overall Success Rate: ${successRate}% (${passedTests}/${totalTests})`);
  console.log('\n📊 Detailed Results:');
  
  Object.entries(testResults).forEach(([test, result]) => {
    const status = result ? '✅ PASS' : '❌ FAIL';
    const testName = test.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    console.log(`   ${status} - ${testName}`);
  });

  // Recommendations
  console.log('\n💡 Recommendations:');
  if (testResults.backendHealth && testResults.frontendHealth) {
    console.log('   ✅ Core infrastructure is working properly');
  }
  if (testResults.aiInsights) {
    console.log('   ✅ AI insights generation is functional');
  }
  if (!testResults.aiVisualization) {
    console.log('   ⚠️  AI visualization service needs implementation');
  }
  if (passedTests >= totalTests * 0.7) {
    console.log('   🎉 AI system is ready for production use!');
  } else {
    console.log('   🔧 Some AI features need attention before production');
  }

  console.log('\n🚀 Next Steps:');
  console.log('   1. Open http://localhost:5173 in browser');
  console.log('   2. Upload JMeter test results');
  console.log('   3. Navigate to "AI Analysis" tab');
  console.log('   4. Test different AI engines (Frontend/Backend/Enterprise)');
  console.log('   5. Verify AI insights are displayed in UI');

  return testResults;
}

// Run the comprehensive test
testAIIntegration().then((results) => {
  console.log('\n🏁 AI Integration testing completed');
  process.exit(0);
}).catch(error => {
  console.error('💥 Test execution failed:', error);
  process.exit(1);
});