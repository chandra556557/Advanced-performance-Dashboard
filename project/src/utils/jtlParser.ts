import { parseString } from 'xml2js';
import { JMeterResult, AggregateStats, TimeSeriesData } from '../types';

const parseCSV = (text: string): JMeterResult[] => {
  const lines = text.trim().split('\n');
  
  // Check if we have at least a header line
  if (lines.length < 2) {
    throw new Error('CSV file must have at least a header and one data row');
  }
  
  const headers = lines[0].split(',').map(h => h.trim()).filter(h => h); // Filter out empty headers
  
  console.log('CSV Headers:', headers);
  console.log('CSV Lines count:', lines.length - 1);
  
  return lines.slice(1).map((line, index) => {
    const values = line.split(',').map(v => v.trim());
    const result: any = {};
    
    // Skip empty lines
    if (line.trim() === '') {
      console.warn(`Skipping empty line at index ${index}`);
      return null;
    }
    
    headers.forEach((header, headerIndex) => {
      const value = values[headerIndex];
      
      // Skip if header is undefined or null
      if (!header) {
        console.warn(`Skipping undefined header at index ${headerIndex}`);
        return;
      }
      
      switch (header.toLowerCase()) {
        case 'timestamp':
        case 'timestamps':
        case 'elapsed':
        case 'bytes':
        case 'latency':
        case 'grpthreads':
        case 'allthreads':
        case 'responsecode':
        case 'response_code':
          result[header] = parseInt(value) || 0;
          break;
        case 'success':
          result[header] = value && typeof value === 'string' && value.toLowerCase() === 'true';
          break;
        default:
          result[header] = value;
      }
    });

    console.log(`CSV Line ${index} parsed:`, result);

    return {
      timeStamp: result.timeStamp || result.timestamp || result.timestamps || 0,
      elapsed: result.elapsed || 0,
      label: result.label || result.lb || `Sample_${index}`,
      responseCode: result.responseCode || result.responsecode || result.response_code || '',
      responseMessage: result.responseMessage || result.response_message || '',
      threadName: result.threadName || result.thread_name || result.tn || '',
      success: result.success ?? true,
      bytes: result.bytes || 0,
      latency: result.latency || 0,
      grpThreads: result.grpThreads || result.grpthreads || 0,
      allThreads: result.allThreads || result.allthreads || 0
    };
  }).filter(result => result !== null); // Filter out null results from empty lines
};

const parseXML = async (text: string): Promise<JMeterResult[]> => {
  return new Promise((resolve, reject) => {
    parseString(text, (err, result) => {
      if (err) {
        console.error('XML parsing error:', err);
        reject(new Error('Invalid XML format'));
        return;
      }

      console.log('Parsed XML structure:', JSON.stringify(result, null, 2));

      // Handle different JMeter XML formats
      let httpSamples: any[] = [];
      
      if (result?.testResults?.httpSample) {
        httpSamples = Array.isArray(result.testResults.httpSample) 
          ? result.testResults.httpSample 
          : [result.testResults.httpSample];
      } else if (result?.testResults?.sample) {
        httpSamples = Array.isArray(result.testResults.sample) 
          ? result.testResults.sample 
          : [result.testResults.sample];
      } else if (result?.httpSample) {
        httpSamples = Array.isArray(result.httpSample) 
          ? result.httpSample 
          : [result.httpSample];
      } else {
        console.error('No httpSample or sample found in XML');
        reject(new Error('Invalid JMeter XML format - no httpSample or sample elements found'));
        return;
      }

      console.log(`Found ${httpSamples.length} samples`);

      const results: JMeterResult[] = httpSamples.map((sample: any, index: number) => {
        const attrs = sample.$ || {};
        console.log(`Sample ${index} attributes:`, attrs);
        
        return {
          timeStamp: parseInt(attrs.ts) || parseInt(attrs.timeStamp) || 0,
          elapsed: parseInt(attrs.t) || parseInt(attrs.elapsed) || 0,
          label: attrs.lb || attrs.label || `Sample_${index}`,
          responseCode: attrs.rc || attrs.responseCode || '',
          responseMessage: attrs.rm || attrs.responseMessage || '',
          threadName: attrs.tn || attrs.threadName || '',
          success: attrs.s === 'true' || attrs.success === 'true',
          bytes: parseInt(attrs.by) || parseInt(attrs.bytes) || 0,
          latency: parseInt(attrs.lt) || parseInt(attrs.latency) || 0,
          grpThreads: parseInt(attrs.ng || attrs.grpThreads || '0'),
          allThreads: parseInt(attrs.na || attrs.allThreads || '0')
        };
      });

      console.log(`Parsed ${results.length} results`);
      resolve(results);
    });
  });
};

export const parseJTLFile = async (file: File): Promise<JMeterResult[]> => {
  try {
    console.log('Starting to parse file:', file.name, 'Size:', file.size);
    const text = await file.text();
    console.log('File content preview:', text.substring(0, 500));
    
    // Detect file format
    const isCSV = file.name.toLowerCase().endsWith('.csv') || 
                 text.trim().split('\n')[0].includes(',');
    
    console.log('Detected format:', isCSV ? 'CSV' : 'XML');
    
    let results: JMeterResult[];
    
    if (isCSV) {
      results = parseCSV(text);
    } else {
      results = await parseXML(text);
    }

    console.log('Initial parsing results:', results.length);

    // Validate results
    if (!results || results.length === 0) {
      throw new Error('No valid test results found in the file');
    }

    // Sort by timestamp and validate required fields
    const validResults = results.filter(result => {
      const isValid = result.timeStamp != null && 
                     result.elapsed != null && 
                     result.label != null;
      if (!isValid) {
        console.warn('Invalid result filtered out:', result);
      }
      return isValid;
    });

    console.log('Valid results after filtering:', validResults.length);

    if (validResults.length === 0) {
      throw new Error('No valid records found after validation');
    }

    const sortedResults = validResults.sort((a, b) => a.timeStamp - b.timeStamp);
    console.log('Final results count:', sortedResults.length);
    console.log('Sample result:', sortedResults[0]);

    return sortedResults;

  } catch (error) {
    console.error('Error in parseJTLFile:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to parse JTL file: ${error.message}`);
    }
    throw new Error('Failed to parse JTL file');
  }
};

export const calculateStats = (results: JMeterResult[]): AggregateStats[] => {
  // Helper function to determine if a response is actually an error (consistent with ErrorDistributionChart)
  const isActualError = (result: JMeterResult): boolean => {
    // Parse response code as number
    const code = parseInt(result.responseCode);
    
    // HTTP 4xx and 5xx are definitely errors
    if (!isNaN(code) && code >= 400) {
      return true;
    }
    
    // Connection failures (no response code or 0)
    if (result.responseCode === '' || result.responseCode === '0') {
      return true;
    }
    
    // If success flag is false AND it's not a 2xx/3xx response, it's an error
    if (result.success === false) {
      // But double-check: if it's HTTP 200-399, it shouldn't be an error
      if (!isNaN(code) && code >= 200 && code < 400) {
        return false; // This is likely a data parsing issue, treat as success
      }
      return true;
    }
    
    return false;
  };

  const groupedByLabel = results.reduce((acc, curr) => {
    if (!acc[curr.label]) {
      acc[curr.label] = [];
    }
    acc[curr.label].push(curr);
    return acc;
  }, {} as Record<string, JMeterResult[]>);

  return Object.entries(groupedByLabel).map(([label, samples]) => {
    const sortedElapsed = samples.map(s => s.elapsed).sort((a, b) => a - b);
    const errors = samples.filter(s => isActualError(s));
    const duration = (samples[samples.length - 1].timeStamp - samples[0].timeStamp) / 1000;
    const totalBytes = samples.reduce((acc, curr) => acc + curr.bytes, 0);

    // Calculate error distribution
    const errorDistribution = errors.reduce((acc, curr) => {
      const key = curr.responseCode;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      label,
      samples: samples.length,
      average: samples.reduce((acc, curr) => acc + curr.elapsed, 0) / samples.length,
      min: sortedElapsed[0],
      max: sortedElapsed[sortedElapsed.length - 1],
      errorRate: (errors.length / samples.length) * 100,
      throughput: samples.length / duration,
      percentile90: sortedElapsed[Math.floor(sortedElapsed.length * 0.9)],
      percentile95: sortedElapsed[Math.floor(sortedElapsed.length * 0.95)],
      percentile99: sortedElapsed[Math.floor(sortedElapsed.length * 0.99)],
      errorDistribution,
      bandwidth: totalBytes / duration / 1024 // KB/sec
    };
  });
};

export const calculateTimeSeriesData = (results: JMeterResult[], interval: number = 1000): TimeSeriesData[] => {
  const timeSeriesData: TimeSeriesData[] = [];
  const startTime = results[0].timeStamp;
  const endTime = results[results.length - 1].timeStamp;

  for (let time = startTime; time <= endTime; time += interval) {
    const samplesInInterval = results.filter(
      r => r.timeStamp >= time && r.timeStamp < time + interval
    );
    
    timeSeriesData.push({
      timestamp: time,
      value: samplesInInterval.length
    });
  }

  return timeSeriesData;
};