import Papa from 'papaparse';
import { JMeterResult, AggregateStats } from '../types';

export interface EnhancedCSVParserOptions {
  chunkSize?: number;
  onProgress?: (progress: number) => void;
  fileSize?: number;
  maxRecords?: number;
  debugMode?: boolean;
}

export interface EnhancedCSVParseResult {
  success: boolean;
  data: JMeterResult[] | AggregateStats[];
  type: 'raw' | 'aggregate';
  totalRows: number;
  validRows: number;
  errors: string[];
  warnings: string[];
  fileInfo: {
    name: string;
    size: number;
    headers: string[];
    firstFewLines: string[];
  };
}

/**
 * Enhanced CSV Parser with better error handling and format detection
 */
export async function parseJMeterCSVEnhanced(
  file: File, 
  options: EnhancedCSVParserOptions = {}
): Promise<EnhancedCSVParseResult> {
  const {
    chunkSize = 1024 * 1024, // 1MB chunks
    onProgress,
    fileSize = file.size,
    maxRecords,
    debugMode = false
  } = options;

  const result: EnhancedCSVParseResult = {
    success: false,
    data: [],
    type: 'raw',
    totalRows: 0,
    validRows: 0,
    errors: [],
    warnings: [],
    fileInfo: {
      name: file.name,
      size: file.size,
      headers: [],
      firstFewLines: []
    }
  };

  try {
    if (debugMode) {
      console.log('🔍 Enhanced CSV Parser Starting...');
      console.log('📁 File:', file.name, 'Size:', (file.size / 1024).toFixed(2), 'KB');
    }

    // Step 1: Read file content for analysis
    const fileContent = await readFileContent(file);
    const lines = fileContent.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      result.errors.push('File contains insufficient data (less than 2 lines)');
      return result;
    }

    result.fileInfo.firstFewLines = lines.slice(0, 5);
    result.totalRows = lines.length - 1; // Exclude header

    // Step 2: Detect format and parse headers
    const formatInfo = detectCSVFormat(lines[0], lines.slice(1, 3));
    result.fileInfo.headers = formatInfo.headers;
    result.type = formatInfo.type;

    if (debugMode) {
      console.log('📊 Format detected:', formatInfo);
      console.log('📋 Headers:', formatInfo.headers);
    }

    // Step 3: Parse based on detected format
    if (formatInfo.type === 'aggregate') {
      const aggregateResult = parseAggregateFormat(lines, formatInfo, debugMode);
      result.data = aggregateResult.data;
      result.validRows = aggregateResult.validRows;
      result.errors = aggregateResult.errors;
      result.warnings = aggregateResult.warnings;
    } else {
      const rawResult = parseRawFormat(lines, formatInfo, maxRecords, debugMode);
      result.data = rawResult.data;
      result.validRows = rawResult.validRows;
      result.errors = rawResult.errors;
      result.warnings = rawResult.warnings;
    }

    result.success = result.validRows > 0 && result.errors.length === 0;

    if (debugMode) {
      console.log('✅ Enhanced CSV Parser completed:', {
        success: result.success,
        type: result.type,
        totalRows: result.totalRows,
        validRows: result.validRows,
        errors: result.errors.length,
        warnings: result.warnings.length
      });
    }

    return result;

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    result.errors.push(`Parser failed: ${errorMessage}`);
    
    if (debugMode) {
      console.error('❌ Enhanced CSV Parser failed:', error);
    }
    
    return result;
  }
}

function detectCSVFormat(headerLine: string, sampleLines: string[]): {
  type: 'raw' | 'aggregate';
  headers: string[];
  delimiter: string;
} {
  // Detect delimiter
  const delimiters = [',', ';', '\t', '|'];
  let delimiter = ',';
  let maxFields = 0;

  for (const delim of delimiters) {
    const fields = headerLine.split(delim);
    if (fields.length > maxFields) {
      maxFields = fields.length;
      delimiter = delim;
    }
  }

  // Parse headers
  const headers = headerLine.split(delimiter).map(h => h.trim().replace(/"/g, ''));

  // Detect format based on headers
  const aggregateKeywords = ['# Samples', 'Samples', 'Average', 'Median', '90% Line', '95% Line', '99% Line', 'Error %', 'Throughput'];
  const rawKeywords = ['timeStamp', 'timestamp', 'elapsed', 'label', 'responseCode', 'success', 'bytes', 'latency'];

  const aggregateMatches = aggregateKeywords.filter(keyword => 
    headers.some(header => header.toLowerCase().includes(keyword.toLowerCase()))
  );

  const rawMatches = rawKeywords.filter(keyword => 
    headers.some(header => header.toLowerCase().includes(keyword.toLowerCase()))
  );

  const type = aggregateMatches.length > rawMatches.length ? 'aggregate' : 'raw';

  return { type, headers, delimiter };
}

function parseAggregateFormat(
  lines: string[], 
  formatInfo: { headers: string[]; delimiter: string },
  debugMode: boolean
): { data: AggregateStats[]; validRows: number; errors: string[]; warnings: string[] } {
  const { headers, delimiter } = formatInfo;
  const data: AggregateStats[] = [];
  const errors: string[] = [];
  const warnings: string[] = [];

  // Skip header and process data lines
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    try {
      const values = line.split(delimiter).map(v => v.trim().replace(/"/g, ''));
      
      // Skip TOTAL rows
      if (values[0]?.toUpperCase() === 'TOTAL') {
        if (debugMode) console.log('⏭️ Skipping TOTAL row');
        continue;
      }

      const stat = parseAggregateRow(headers, values);
      if (stat) {
        data.push(stat);
      }
    } catch (error) {
      errors.push(`Line ${i + 1}: ${error instanceof Error ? error.message : 'Parse error'}`);
    }
  }

  return { data, validRows: data.length, errors, warnings };
}

function parseAggregateRow(headers: string[], values: string[]): AggregateStats | null {
  const getValue = (index: number, defaultValue: number = 0): number => {
    const value = values[index];
    if (!value || value === '') return defaultValue;
    
    // Remove percentage signs and commas
    const cleanValue = value.replace(/[%,]/g, '');
    const num = parseFloat(cleanValue);
    return isNaN(num) ? defaultValue : num;
  };

  const getStringValue = (index: number, defaultValue: string = ''): string => {
    return values[index] || defaultValue;
  };

  // Find column indices
  const labelIndex = headers.findIndex(h => h.toLowerCase().includes('label'));
  const samplesIndex = headers.findIndex(h => h.toLowerCase().includes('sample'));
  const averageIndex = headers.findIndex(h => h.toLowerCase().includes('average'));
  const medianIndex = headers.findIndex(h => h.toLowerCase().includes('median'));
  const minIndex = headers.findIndex(h => h.toLowerCase().includes('min'));
  const maxIndex = headers.findIndex(h => h.toLowerCase().includes('max'));
  const errorIndex = headers.findIndex(h => h.toLowerCase().includes('error'));
  const throughputIndex = headers.findIndex(h => h.toLowerCase().includes('throughput'));

  if (labelIndex === -1 || samplesIndex === -1) {
    return null;
  }

  return {
    label: getStringValue(labelIndex),
    samples: getValue(samplesIndex),
    average: getValue(averageIndex),
    median: getValue(medianIndex),
    min: getValue(minIndex),
    max: getValue(maxIndex),
    errorRate: getValue(errorIndex),
    throughput: getValue(throughputIndex),
    percentile90: getValue(headers.findIndex(h => h.includes('90'))),
    percentile95: getValue(headers.findIndex(h => h.includes('95'))),
    percentile99: getValue(headers.findIndex(h => h.includes('99'))),
    errorDistribution: {},
    bandwidth: 0,
    stdDev: 0
  };
}

function parseRawFormat(
  lines: string[], 
  formatInfo: { headers: string[]; delimiter: string },
  maxRecords?: number,
  debugMode?: boolean
): { data: JMeterResult[]; validRows: number; errors: string[]; warnings: string[] } {
  const { headers, delimiter } = formatInfo;
  const data: JMeterResult[] = [];
  const errors: string[] = [];
  const warnings: string[] = [];

  const maxLines = maxRecords ? Math.min(lines.length, maxRecords + 1) : lines.length;

  // Skip header and process data lines
  for (let i = 1; i < maxLines; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    try {
      const values = line.split(delimiter).map(v => v.trim().replace(/"/g, ''));
      const result = parseRawRow(headers, values);
      
      if (result) {
        data.push(result);
      }
    } catch (error) {
      errors.push(`Line ${i + 1}: ${error instanceof Error ? error.message : 'Parse error'}`);
    }
  }

  if (debugMode) {
    console.log(`📊 Raw format parsed: ${data.length} valid results`);
  }

  return { data, validRows: data.length, errors, warnings };
}

function parseRawRow(headers: string[], values: string[]): JMeterResult | null {
  const getValue = (index: number, defaultValue: number = 0): number => {
    const value = values[index];
    if (!value || value === '') return defaultValue;
    const num = parseFloat(value);
    return isNaN(num) ? defaultValue : num;
  };

  const getStringValue = (index: number, defaultValue: string = ''): string => {
    return values[index] || defaultValue;
  };

  const getBooleanValue = (index: number, defaultValue: boolean = true): boolean => {
    const value = values[index];
    if (!value) return defaultValue;
    return value.toLowerCase() === 'true' || value === '1';
  };

  // Find column indices
  const timeStampIndex = headers.findIndex(h => h.toLowerCase().includes('timestamp'));
  const elapsedIndex = headers.findIndex(h => h.toLowerCase().includes('elapsed'));
  const labelIndex = headers.findIndex(h => h.toLowerCase().includes('label'));
  const responseCodeIndex = headers.findIndex(h => h.toLowerCase().includes('responsecode'));
  const responseMessageIndex = headers.findIndex(h => h.toLowerCase().includes('responsemessage'));
  const threadNameIndex = headers.findIndex(h => h.toLowerCase().includes('threadname'));
  const successIndex = headers.findIndex(h => h.toLowerCase().includes('success'));
  const bytesIndex = headers.findIndex(h => h.toLowerCase().includes('bytes'));
  const latencyIndex = headers.findIndex(h => h.toLowerCase().includes('latency'));
  const grpThreadsIndex = headers.findIndex(h => h.toLowerCase().includes('grpthreads'));
  const allThreadsIndex = headers.findIndex(h => h.toLowerCase().includes('allthreads'));
  const connectIndex = headers.findIndex(h => h.toLowerCase().includes('connect'));
  const sentBytesIndex = headers.findIndex(h => h.toLowerCase().includes('sentbytes'));
  const urlIndex = headers.findIndex(h => h.toLowerCase().includes('url'));

  // Required fields
  if (timeStampIndex === -1 || elapsedIndex === -1 || labelIndex === -1) {
    return null;
  }

  return {
    timeStamp: getValue(timeStampIndex),
    elapsed: getValue(elapsedIndex),
    label: getStringValue(labelIndex),
    responseCode: getStringValue(responseCodeIndex, '200'),
    responseMessage: getStringValue(responseMessageIndex, 'OK'),
    threadName: getStringValue(threadNameIndex, 'Thread Group 1-1'),
    success: getBooleanValue(successIndex),
    bytes: getValue(bytesIndex),
    latency: getValue(latencyIndex),
    grpThreads: getValue(grpThreadsIndex, 1),
    allThreads: getValue(allThreadsIndex, 1),
    connect: getValue(connectIndex),
    sentBytes: getValue(sentBytesIndex),
    url: getStringValue(urlIndex)
  };
}

async function readFileContent(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

// Export a simple diagnostic function
export function quickCSVDiagnostic(file: File): Promise<void> {
  return parseJMeterCSVEnhanced(file, { debugMode: true }).then(result => {
    console.log('🔍 Enhanced CSV Diagnostic Results:');
    console.log('📁 File:', result.fileInfo.name, `(${(result.fileInfo.size / 1024).toFixed(2)} KB)`);
    console.log('📊 Type:', result.type);
    console.log('📋 Headers:', result.fileInfo.headers);
    console.log('📈 Total Rows:', result.totalRows);
    console.log('✅ Valid Rows:', result.validRows);
    console.log('📊 Data Sample:', result.data.slice(0, 3));
    
    if (result.errors.length > 0) {
      console.log('❌ Errors:', result.errors);
    }
    
    if (result.warnings.length > 0) {
      console.log('⚠️ Warnings:', result.warnings);
    }
  });
}
