const { parentPort, workerData } = require('worker_threads');

// Simple analysis worker for processing log chunks
async function processChunk(chunk, logType, options, workerId) {
  try {
    const result = {
      workerId,
      basicAnalysis: await analyzeChunk(chunk, logType),
      anomalies: options.enableAdvanced ? await detectAnomaliesInChunk(chunk) : [],
      patterns: options.enableAdvanced ? await findPatternsInChunk(chunk) : []
    };
    
    return result;
  } catch (error) {
    throw new Error(`Worker ${workerId} failed: ${error.message}`);
  }
}

async function analyzeChunk(chunk, logType) {
  const levels = {};
  const components = new Set();
  let timeRange = { start: null, end: null };

  chunk.forEach(entry => {
    // Count log levels
    const level = entry.parsed_level || 'UNKNOWN';
    levels[level] = (levels[level] || 0) + 1;

    // Extract components
    const message = entry.parsed_message || entry.raw_message || '';
    const componentMatch = message.match(/(\w+)\.(\w+)/);
    if (componentMatch) {
      components.add(componentMatch[1]);
    }

    // Update time range
    const timestamp = new Date(entry.timestamp || entry.parsed_timestamp);
    if (!timeRange.start || timestamp < timeRange.start) {
      timeRange.start = timestamp;
    }
    if (!timeRange.end || timestamp > timeRange.end) {
      timeRange.end = timestamp;
    }
  });

  return {
    entryCount: chunk.length,
    levels,
    components: Array.from(components),
    timeRange
  };
}

async function detectAnomaliesInChunk(chunk) {
  const anomalies = [];
  const errorThreshold = chunk.length * 0.1; // 10% error rate threshold

  const errorCount = chunk.filter(entry => entry.parsed_level === 'ERROR').length;
  if (errorCount > errorThreshold) {
    anomalies.push({
      type: 'high_error_rate',
      severity: 'medium',
      count: errorCount,
      threshold: errorThreshold
    });
  }

  return anomalies;
}

async function findPatternsInChunk(chunk) {
  const patterns = [];
  const messagePatterns = new Map();

  chunk.forEach(entry => {
    const message = entry.parsed_message || entry.raw_message || '';
    const pattern = message.split(' ').slice(0, 3).join(' '); // First 3 words
    messagePatterns.set(pattern, (messagePatterns.get(pattern) || 0) + 1);
  });

  // Find recurring patterns
  messagePatterns.forEach((count, pattern) => {
    if (count > 2 && pattern.length > 5) {
      patterns.push({
        pattern,
        frequency: count,
        percentage: ((count / chunk.length) * 100).toFixed(1)
      });
    }
  });

  return patterns.sort((a, b) => b.frequency - a.frequency).slice(0, 5);
}

// Main worker execution
if (parentPort) {
  const { chunk, logType, options, workerId } = workerData;
  
  processChunk(chunk, logType, options, workerId)
    .then(result => {
      parentPort.postMessage(result);
    })
    .catch(error => {
      parentPort.postMessage({ error: error.message });
    });
}