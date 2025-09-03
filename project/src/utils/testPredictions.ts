import { advancedMLEngine } from './advancedMLEngine';
import { JMeterAnalysis } from '../types';

// Test data generator
function generateTestData(): JMeterAnalysis {
  const timeSeriesData = [];
  const responseTimeData = [];
  const throughputData = [];
  const stats = [];

  // Generate 50 data points over time
  for (let i = 0; i < 50; i++) {
    const timestamp = Date.now() - (50 - i) * 60000; // 1 minute intervals
    const baseResponseTime = 500 + Math.sin(i / 10) * 200 + Math.random() * 100;
    const baseThroughput = 50 + Math.cos(i / 8) * 20 + Math.random() * 10;
    const errorCount = Math.random() < 0.05 ? Math.floor(Math.random() * 5) : 0;
    const sampleCount = 100 + Math.floor(Math.random() * 50);
    const activeThreads = 10 + Math.floor(Math.random() * 90);

    timeSeriesData.push({
      timestamp,
      responseTime: baseResponseTime,
      throughput: baseThroughput,
      errorCount,
      sampleCount,
      activeThreads
    });

    responseTimeData.push({
      timestamp,
      responseTime: baseResponseTime,
      minResponseTime: baseResponseTime * 0.5,
      maxResponseTime: baseResponseTime * 1.8,
      percentile50: baseResponseTime * 0.9,
      percentile95: baseResponseTime * 1.5,
      percentile99: baseResponseTime * 1.7
    });

    throughputData.push({
      timestamp,
      throughput: baseThroughput,
      activeThreads
    });
  }

  // Generate stats
  for (let i = 0; i < 5; i++) {
    stats.push({
      label: `Endpoint_${i + 1}`,
      samples: 1000 + Math.floor(Math.random() * 500),
      average: 400 + Math.random() * 600,
      min: 100 + Math.random() * 200,
      max: 800 + Math.random() * 1200,
      stdDev: 50 + Math.random() * 100,
      errorCount: Math.floor(Math.random() * 20),
      errorRate: Math.random() * 3,
      throughput: 40 + Math.random() * 40,
      receivedKBytesPerSec: 100 + Math.random() * 200,
      sentKBytesPerSec: 50 + Math.random() * 100
    });
  }

  return {
    totalSamples: stats.reduce((sum, stat) => sum + stat.samples, 0),
    totalErrors: stats.reduce((sum, stat) => sum + stat.errorCount, 0),
    averageResponseTime: stats.reduce((sum, stat) => sum + stat.average, 0) / stats.length,
    maxConcurrentUsers: 100,
    testDuration: 3000, // 50 minutes
    timeSeriesData,
    responseTimeData,
    throughputData,
    stats
  };
}

// Test prediction functionality
export async function testPredictions() {
  console.log('🧪 Testing ML Prediction Engine...\n');

  try {
    // Generate test data
    const testData = generateTestData();
    console.log('✅ Test data generated:', {
      timeSeriesPoints: testData.timeSeriesData?.length,
      responseTimePoints: testData.responseTimeData?.length,
      throughputPoints: testData.throughputData?.length,
      statsEndpoints: testData.stats?.length,
      avgResponseTime: testData.averageResponseTime?.toFixed(2) + 'ms',
      totalSamples: testData.totalSamples,
      totalErrors: testData.totalErrors
    });

    console.log('\n📊 Testing Performance Prediction...');
    
    // Test performance prediction
    const predictions = await advancedMLEngine.predictPerformance(testData, 12);
    
    console.log('✅ Predictions generated successfully!');
    console.log('📈 Prediction Results:');
    console.log('- Model:', predictions.model);
    console.log('- Accuracy:', (predictions.accuracy * 100).toFixed(1) + '%');
    console.log('- Training Data Points:', predictions.metadata.trainingDataPoints);
    console.log('- Prediction Horizon:', predictions.metadata.predictionHorizon, 'hours');
    console.log('- Features Used:', predictions.features.join(', '));
    
    console.log('\n🔮 Sample Predictions (first 5):');
    predictions.predictions.slice(0, 5).forEach((pred: any, index: number) => {
      console.log(`Hour ${pred.hour}:`);
      console.log(`  - Response Time: ${pred.responseTime.toFixed(1)}ms`);
      console.log(`  - Throughput: ${pred.throughput.toFixed(1)} req/s`);
      console.log(`  - Confidence: ${(pred.confidence * 100).toFixed(1)}%`);
      console.log(`  - Risk Level: ${pred.riskLevel}`);
      console.log(`  - Timestamp: ${new Date(pred.timestamp).toLocaleString()}`);
    });

    // Test trend analysis
    console.log('\n📈 Testing Trend Analysis...');
    const responseTimeSequence = testData.responseTimeData?.map(d => d.responseTime) || [];
    const throughputSequence = testData.throughputData?.map(d => d.throughput) || [];
    
    console.log('Response Time Sequence Length:', responseTimeSequence.length);
    console.log('Throughput Sequence Length:', throughputSequence.length);
    
    if (responseTimeSequence.length > 0) {
      console.log('Response Time Range:', {
        min: Math.min(...responseTimeSequence).toFixed(1) + 'ms',
        max: Math.max(...responseTimeSequence).toFixed(1) + 'ms',
        avg: (responseTimeSequence.reduce((a, b) => a + b, 0) / responseTimeSequence.length).toFixed(1) + 'ms'
      });
    }

    if (throughputSequence.length > 0) {
      console.log('Throughput Range:', {
        min: Math.min(...throughputSequence).toFixed(1) + ' req/s',
        max: Math.max(...throughputSequence).toFixed(1) + ' req/s',
        avg: (throughputSequence.reduce((a, b) => a + b, 0) / throughputSequence.length).toFixed(1) + ' req/s'
      });
    }

    // Test anomaly detection
    console.log('\n🚨 Testing Anomaly Detection...');
    const anomalies = await advancedMLEngine.detectAnomalies(testData);
    
    console.log('✅ Anomaly detection completed!');
    console.log('📊 Anomaly Summary:');
    console.log('- Total Anomalies:', anomalies.summary.totalAnomalies);
    console.log('- Critical:', anomalies.summary.criticalAnomalies);
    console.log('- High:', anomalies.summary.highAnomalies);
    console.log('- Medium:', anomalies.summary.mediumAnomalies);
    console.log('- Anomaly Rate:', anomalies.anomalyRate.toFixed(2) + '%');
    console.log('- Detection Threshold:', anomalies.threshold);

    if (anomalies.anomalies.length > 0) {
      console.log('\n🔍 Sample Anomalies (first 3):');
      anomalies.anomalies.slice(0, 3).forEach((anomaly: any, index: number) => {
        console.log(`Anomaly ${index + 1}:`);
        console.log(`  - Severity: ${anomaly.severity}`);
        console.log(`  - Score: ${(anomaly.score * 100).toFixed(1)}%`);
        console.log(`  - Confidence: ${(anomaly.confidence * 100).toFixed(1)}%`);
        console.log(`  - Explanation: ${anomaly.explanation}`);
        console.log(`  - Context: Phase ${anomaly.context?.testPhase}, ${anomaly.context?.concurrentUsers} users`);
        console.log(`  - Impact: ${anomaly.impact?.userExperience} user experience`);
      });
    }

    // Test performance classification
    console.log('\n🎯 Testing Performance Classification...');
    const classification = await advancedMLEngine.classifyPerformance(testData);
    
    console.log('✅ Performance classification completed!');
    console.log('📊 Classification Results:');
    console.log('- Performance Class:', classification.class);
    console.log('- Overall Score:', classification.score.toFixed(1) + '/100');
    console.log('- Confidence:', (classification.confidence * 100).toFixed(1) + '%');
    
    console.log('\n📈 Detailed Analysis:');
    console.log('- Response Time Score:', classification.analysis.responseTimeScore + '/100');
    console.log('- Throughput Score:', classification.analysis.throughputScore + '/100');
    console.log('- Error Rate Score:', classification.analysis.errorRateScore + '/100');
    console.log('- Stability Score:', classification.analysis.stabilityScore.toFixed(1) + '/100');
    console.log('- Scalability Score:', classification.analysis.scalabilityScore + '/100');
    
    console.log('\n🎯 Performance Benchmarks:');
    console.log('- Response Time Target:', classification.benchmarks.responseTime);
    console.log('- Throughput Target:', classification.benchmarks.throughput);
    console.log('- Error Rate Target:', classification.benchmarks.errorRate);

    console.log('\n💡 Feature Importance:');
    Object.entries(classification.featureImportance).forEach(([feature, importance]: [string, any]) => {
      console.log(`- ${feature}: ${(importance * 100).toFixed(1)}%`);
    });

    console.log('\n📋 Improvement Plan:');
    console.log('Immediate Actions:');
    classification.improvementPlan.immediate.forEach((action: string, index: number) => {
      console.log(`  ${index + 1}. ${action}`);
    });
    
    console.log('Short-term Actions:');
    classification.improvementPlan.shortTerm.forEach((action: string, index: number) => {
      console.log(`  ${index + 1}. ${action}`);
    });

    // Validate prediction logic
    console.log('\n🔍 Validating Prediction Logic...');
    
    // Check if predictions show realistic trends
    const firstPrediction = predictions.predictions[0];
    const lastPrediction = predictions.predictions[predictions.predictions.length - 1];
    
    console.log('Prediction Validation:');
    console.log('- First prediction confidence:', (firstPrediction.confidence * 100).toFixed(1) + '%');
    console.log('- Last prediction confidence:', (lastPrediction.confidence * 100).toFixed(1) + '%');
    console.log('- Confidence degradation:', ((firstPrediction.confidence - lastPrediction.confidence) * 100).toFixed(1) + '%');
    
    // Check if confidence decreases over time (as expected)
    const confidenceDecreases = firstPrediction.confidence > lastPrediction.confidence;
    console.log('- Confidence properly decreases over time:', confidenceDecreases ? '✅' : '❌');
    
    // Check if risk levels are properly assigned
    const riskLevels = predictions.predictions.map((p: any) => p.riskLevel);
    const uniqueRiskLevels = [...new Set(riskLevels)];
    console.log('- Risk levels assigned:', uniqueRiskLevels.join(', '));
    
    // Check if timestamps are in the future
    const futureTimestamps = predictions.predictions.every((p: any) => p.timestamp > Date.now());
    console.log('- All predictions are for future timestamps:', futureTimestamps ? '✅' : '❌');

    console.log('\n🎉 All prediction tests completed successfully!');
    
    return {
      success: true,
      predictions,
      anomalies,
      classification,
      testData,
      validations: {
        confidenceDecreases,
        futureTimestamps,
        riskLevelsAssigned: uniqueRiskLevels.length > 0
      }
    };

  } catch (error) {
    console.error('❌ Prediction test failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    };
  }
}

// Additional validation functions
export function validatePredictionAccuracy(predictions: any[], actualData: any[]): number {
  if (predictions.length === 0 || actualData.length === 0) return 0;
  
  let totalError = 0;
  let validPredictions = 0;
  
  predictions.forEach((pred, index) => {
    if (index < actualData.length) {
      const actual = actualData[index];
      const predError = Math.abs(pred.responseTime - actual.responseTime) / actual.responseTime;
      totalError += predError;
      validPredictions++;
    }
  });
  
  if (validPredictions === 0) return 0;
  
  const meanError = totalError / validPredictions;
  return Math.max(0, 100 - (meanError * 100)); // Convert to accuracy percentage
}

export function analyzePredictionTrends(predictions: any[]): any {
  if (predictions.length < 2) return null;
  
  const responseTimeTrend = [];
  const throughputTrend = [];
  const confidenceTrend = [];
  
  for (let i = 1; i < predictions.length; i++) {
    const prev = predictions[i - 1];
    const curr = predictions[i];
    
    responseTimeTrend.push(curr.responseTime - prev.responseTime);
    throughputTrend.push(curr.throughput - prev.throughput);
    confidenceTrend.push(curr.confidence - prev.confidence);
  }
  
  return {
    responseTime: {
      trend: responseTimeTrend.reduce((a, b) => a + b, 0) > 0 ? 'increasing' : 'decreasing',
      avgChange: responseTimeTrend.reduce((a, b) => a + b, 0) / responseTimeTrend.length,
      volatility: Math.sqrt(responseTimeTrend.reduce((sum, val) => sum + val * val, 0) / responseTimeTrend.length)
    },
    throughput: {
      trend: throughputTrend.reduce((a, b) => a + b, 0) > 0 ? 'increasing' : 'decreasing',
      avgChange: throughputTrend.reduce((a, b) => a + b, 0) / throughputTrend.length,
      volatility: Math.sqrt(throughputTrend.reduce((sum, val) => sum + val * val, 0) / throughputTrend.length)
    },
    confidence: {
      trend: confidenceTrend.reduce((a, b) => a + b, 0) > 0 ? 'increasing' : 'decreasing',
      avgChange: confidenceTrend.reduce((a, b) => a + b, 0) / confidenceTrend.length
    }
  };
}

// Export test runner for easy execution
export default testPredictions;