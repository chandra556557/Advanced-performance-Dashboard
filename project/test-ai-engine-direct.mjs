import AIAnalysisEngine from './backend/src/services/aiAnalysisEngine.js';

// Create sample JTL data
const sampleData = [
  {
    timeStamp: Date.now() - 10000,
    elapsed: 100,
    label: 'Test Request 1',
    success: true,
    bytes: 1024,
    sentBytes: 512,
    Latency: 50,
    Connect: 10,
    tn: 'Thread-1',
    rc: '200'
  },
  {
    timeStamp: Date.now() - 9000,
    elapsed: 150,
    label: 'Test Request 2',
    success: true,
    bytes: 2048,
    sentBytes: 1024,
    Latency: 75,
    Connect: 15,
    tn: 'Thread-1',
    rc: '200'
  },
  {
    timeStamp: Date.now() - 8000,
    elapsed: 200,
    label: 'Test Request 3',
    success: false,
    bytes: 0,
    sentBytes: 512,
    Latency: 100,
    Connect: 20,
    tn: 'Thread-2',
    rc: '500'
  },
  {
    timeStamp: Date.now() - 7000,
    elapsed: 120,
    label: 'Test Request 4',
    success: true,
    bytes: 1536,
    sentBytes: 768,
    Latency: 60,
    Connect: 12,
    tn: 'Thread-1',
    rc: '200'
  },
  {
    timeStamp: Date.now() - 6000,
    elapsed: 180,
    label: 'Test Request 5',
    success: true,
    bytes: 2560,
    sentBytes: 1280,
    Latency: 90,
    Connect: 18,
    tn: 'Thread-2',
    rc: '200'
  }
];

console.log('Testing AI Analysis Engine directly...');
console.log('Sample data:', JSON.stringify(sampleData, null, 2));

try {
  const engine = new AIAnalysisEngine();
  console.log('\nRunning AI analysis...');
  const result = await engine.analyzeJTLData(sampleData);
  console.log('\nAI Analysis Result:');
  console.log('Result type:', typeof result);
  console.log('Result keys:', Object.keys(result || {}));
  console.log('Full result:', JSON.stringify(result, null, 2));
  
  if (result && result.summary) {
    console.log('\nSummary:', result.summary);
  }
  if (result && result.statistics) {
    console.log('\nStatistics:', result.statistics);
  }
} catch (error) {
  console.error('AI Analysis failed:', error.message);
  console.error('Stack trace:', error.stack);
}