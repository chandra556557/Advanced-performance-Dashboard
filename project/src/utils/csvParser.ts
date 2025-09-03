import Papa from 'papaparse';

export interface JMeterResult {
  timeStamp: number;
  elapsed: number;
  label: string;
  responseCode: string;
  responseMessage: string;
  threadName: string;
  success: boolean;
  bytes: number;
  sentBytes: number;
  grpThreads: number;
  allThreads: number;
  latency: number;
  connect: number;
  url?: string;
}

export interface CSVParserOptions {
  chunkSize?: number;
  onProgress?: (progress: number) => void;
  fileSize?: number;
}

export function parseCSVFile<T = any>(
  file: File,
  options: CSVParserOptions = {}
): Promise<T[]> {
  const {
    chunkSize = 2 * 1024 * 1024, // 2MB chunks by default
    onProgress,
    fileSize = file.size
  } = options;

  return new Promise<T[]>((resolve, reject) => {
    const results: T[] = [];
    
    Papa.parse<T>(file, {
      chunkSize,
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      transformHeader: (header) => {
        // Normalize header names to match JMeterResult interface
        const headerMap: Record<string, string> = {
          'timeStamp': 'timeStamp',
          'elapsed': 'elapsed',
          'label': 'label',
          'responseCode': 'responseCode',
          'responseMessage': 'responseMessage',
          'threadName': 'threadName',
          'success': 'success',
          'bytes': 'bytes',
          'latency': 'latency',
          'grpThreads': 'grpThreads',
          'allThreads': 'allThreads',
          'connect': 'connect',
          'sentBytes': 'sentBytes',
          'URL': 'url'
        };
        return headerMap[header] || header;
      },
      step: (result, parser) => {
        if (result.data) {
          results.push(result.data);
        }
        
        // Update progress based on file position
        if (fileSize > 0 && onProgress) {
          const progress = Math.min(90, (result.meta.cursor / fileSize) * 100);
          onProgress(progress);
        }
      },
      complete: () => {
        onProgress?.(100);
        resolve(results);
      },
      error: (error) => {
        reject(new Error(`CSV parsing error: ${error.message}`));
      },
    });
  });
}

export function mapCSVRowToJMeterResult(row: Record<string, any>): JMeterResult | null {
  if (!row) return null;
  
  // Map headers to JMeterResult properties with type conversion
  const map: Record<string, (val: any) => any> = {
    timeStamp: (val) => Number(val) || 0,
    elapsed: (val) => Number(val) || 0,
    label: String,
    responseCode: String,
    responseMessage: String,
    threadName: String,
    success: (val) => String(val).toLowerCase() === 'true' || val === '1',
    bytes: (val) => Number(val) || 0,
    latency: (val) => Number(val) || 0,
    grpThreads: (val) => Number(val) || 0,
    allThreads: (val) => Number(val) || 0,
    connect: (val) => Number(val) || 0,
    sentBytes: (val) => Number(val) || 0,
    url: String
  };
  
  const result: Partial<JMeterResult> = {};
  
  // Map each property with type conversion
  for (const [key, value] of Object.entries(row)) {
    const mapper = map[key];
    
    if (mapper && value !== undefined && value !== '') {
      try {
        result[key as keyof JMeterResult] = mapper(value);
      } catch (error) {
        console.warn(`Failed to map field ${key}:`, error);
      }
    }
  }
  
  return result as JMeterResult;
}

export async function parseJMeterCSV(file: File, options: CSVParserOptions = {}): Promise<JMeterResult[]> {
  const rows = await parseCSVFile<Record<string, any>>(file, options);
  return rows.map(mapCSVRowToJMeterResult).filter(Boolean) as JMeterResult[];
}
