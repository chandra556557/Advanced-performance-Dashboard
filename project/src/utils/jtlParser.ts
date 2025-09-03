import { JMeterResult, AggregateStats, TimeSeriesData, DetailedTimeSeriesData, ResponseTimeData, AggregatedResponseTimeData, ThroughputData, ErrorAnalysis, JMeterAnalysis, CSVParseResult } from '../types';

// Detect delimiter in CSV file
const detectDelimiter = (text: string): string => {
    const lines = text.trim().split('\n');
    if (lines.length === 0) return ',';
    
    const firstLine = lines[0];
    
    // Count potential delimiters
    const commaCount = (firstLine.match(/,/g) || []).length;
    const tabCount = (firstLine.match(/\t/g) || []).length;
    const semicolonCount = (firstLine.match(/;/g) || []).length;
    
    // Check for space-separated values
    const spaceFields = firstLine.trim().split(/\s+/);
    
    console.log('Delimiter detection:', { 
        commaCount, 
        tabCount, 
        semicolonCount, 
        spaceFieldCount: spaceFields.length,
        firstLine: firstLine.substring(0, 100) + '...'
    });
    
    // Return the most common delimiter
    if (commaCount > 0) return ',';
    if (tabCount > 0) return '\t';
    if (semicolonCount > 0) return ';';
    
    // For space-separated, check if field count makes sense for JMeter aggregate (13 columns)
    if (spaceFields.length >= 10) { // Allow some tolerance
        return 'SPACE';
    }
    
    // Default to comma
    return ',';
};

// Smart parser for space-separated JMeter aggregate data
const parseSpaceSeparatedLine = (line: string, isHeader: boolean = false): string[] => {
    const trimmed = line.trim();
    const parts = trimmed.split(/\s+/);
    
    // Handle header line specially
    if (isHeader) {
        // Reconstruct the proper headers for JMeter aggregate format
        const reconstructedHeaders = [
            'Label',
            '# Samples', 
            'Average',
            'Median',
            '90% Line',
            '95% Line', 
            '99% Line',
            'Min',
            'Max',
            'Error %',
            'Throughput',
            'Received KB/sec',
            'Sent KB/sec'
        ];
        return reconstructedHeaders;
    }
    
    // For data lines, handle labels with spaces
    if (parts.length > 13) {
        // Find the first numeric value (should be # Samples)
        let firstNumericIndex = -1;
        for (let i = 1; i < parts.length; i++) {
            if (/^\d+$/.test(parts[i])) {
                firstNumericIndex = i;
                break;
            }
        }
        
        if (firstNumericIndex > 0) {
            // Combine all parts before the first numeric as the label
            const label = parts.slice(0, firstNumericIndex).join(' ');
            const remainingParts = parts.slice(firstNumericIndex);
            return [label, ...remainingParts];
        }
    }
    
    // If we can't find a pattern or have exactly 13 parts, return as-is
    return parts;
};

// Utility function to properly parse CSV lines with quoted values and flexible delimiters
const parseCSVLine = (line: string, delimiter: string = ',', isHeader: boolean = false): string[] => {
    if (delimiter === 'SPACE') {
        return parseSpaceSeparatedLine(line, isHeader);
    }
    
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    let i = 0;

    while (i < line.length) {
        const char = line[i];
        
        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                // Escaped quote
                current += '"';
                i += 2;
            } else {
                // Toggle quote state
                inQuotes = !inQuotes;
                i++;
            }
        } else if (char === delimiter && !inQuotes) {
            // End of field
            result.push(current.trim());
            current = '';
            i++;
        } else {
            current += char;
            i++;
        }
    }
    
    // Add the last field
    result.push(current.trim());
    return result;
};

// Enhanced parseJTLFile function is defined later in the file

// New function to parse CSV files and return the appropriate format
export const parseCSVFile = async (file: File): Promise<CSVParseResult> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = async (e) => {
            try {
                const text = e.target?.result as string;
                const result = parseCSV(text);
                resolve(result);
            } catch (error) {
                reject(error);
            }
        };

        reader.onerror = () => {
            reject(new Error('Failed to read file'));
        };

        reader.readAsText(file);
    });
};

// Function to parse aggregate CSV directly
export const parseAggregateCSVFile = async (file: File): Promise<AggregateStats[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = async (e) => {
            try {
                const text = e.target?.result as string;
                const stats = parseAggregateCSV(text);
                resolve(stats);
            } catch (error) {
                reject(error);
            }
        };

        reader.onerror = () => {
            reject(new Error('Failed to read file'));
        };

        reader.readAsText(file);
    });
};

// Helper function to create sample aggregate CSV data for testing
export const createSampleAggregateCSV = (): string => {
    return `Label,# Samples,Average,Median,90% Line,95% Line,99% Line,Min,Max,Error %,Throughput,Received KB/sec,Sent KB/sec
HTTP Request,1000,250.5,200,450,500,800,50,1200,2.5,4.2,15.8,3.2
Login API,500,180.2,150,320,380,600,30,900,1.0,2.8,12.4,2.1
Search API,750,320.8,280,580,650,950,80,1500,3.2,3.5,18.6,4.1`;
};

// Helper function to create sample raw CSV data for testing
export const createSampleRawCSV = (): string => {
    return `timeStamp,elapsed,label,responseCode,responseMessage,threadName,success,bytes,latency
1640995200000,250,HTTP Request,200,OK,Thread Group 1-1,true,1024,200
1640995201000,180,Login API,200,OK,Thread Group 1-2,true,512,150
1640995202000,320,Search API,200,OK,Thread Group 1-3,true,2048,280
1640995203000,450,HTTP Request,500,Internal Server Error,Thread Group 1-1,false,0,400`;
};

// Test function to validate CSV parsing
export const testCSVParsing = () => {
    console.log('Testing CSV Parsing...');
    
    // Test aggregate CSV
    console.log('\n=== Testing Aggregate CSV ===');
    const aggregateCSV = createSampleAggregateCSV();
    try {
        const aggregateResult = parseCSV(aggregateCSV);
        console.log('Aggregate parsing result:', aggregateResult);
    } catch (error) {
        console.error('Aggregate parsing error:', error);
    }
    
    // Test raw CSV
    console.log('\n=== Testing Raw CSV ===');
    const rawCSV = createSampleRawCSV();
    try {
        const rawResult = parseCSV(rawCSV);
        console.log('Raw parsing result:', rawResult);
    } catch (error) {
        console.error('Raw parsing error:', error);
    }
    
    // Test with space-separated data (like user's format)
    console.log('\n=== Testing Space-Separated Data ===');
    const spaceData = `Label # Samples Average Median 90% Line 95% Line 99% Line Min Max Error % Throughput Received KB/sec Sent KB/sec
ingesturl 24 5281 2344 12949 13168 15311 294 15311 29.17% 0.51242 0.19 1.21
Transaction Controller 24 5281 2344 12949 13168 15311 294 15311 29.17% 0.51118 0.19 1.21
TOTAL 72 5281 2344 12949 13168 15311 294 15311 29.17% 1.53355 0.57 3.62`;
    
    try {
        const spaceResult = parseCSV(spaceData);
        console.log('Space-separated parsing result:', spaceResult);
        if (spaceResult.type === 'aggregate' && spaceResult.aggregateStats) {
            console.log('Total samples found:', spaceResult.aggregateStats.reduce((sum, stat) => sum + stat.samples, 0));
            console.log('Individual samples:', spaceResult.aggregateStats.map(stat => `${stat.label}: ${stat.samples}`));
        }
    } catch (error) {
        console.error('Space-separated parsing error:', error);
    }
};

// Parse JMeter Aggregate Report CSV format
const parseAggregateCSV = (text: string): AggregateStats[] => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) {
        console.warn('CSV file contains no data.');
        return [];
    }

    const delimiter = detectDelimiter(text);
    const headers = parseCSVLine(lines[0], delimiter, true); // Pass true for header line
    console.log('Aggregate CSV Headers found:', headers);
    console.log('Using delimiter:', delimiter);
    
    // Expected headers for aggregate report (case-insensitive)
    const expectedHeaders = ['Label', '# Samples', 'Average', 'Median', '90% Line', '95% Line', '99% Line', 'Min', 'Max', 'Error %', 'Throughput', 'Received KB/sec', 'Sent KB/sec'];
    
    // Check if this looks like an aggregate report (case-insensitive)
    const hasAggregateHeaders = expectedHeaders.some(header => 
        headers.some(h => h.toLowerCase().replace(/[^a-z0-9]/g, '') === header.toLowerCase().replace(/[^a-z0-9]/g, ''))
    );
    
    if (!hasAggregateHeaders) {
        console.warn('CSV headers:', headers);
        console.warn('Expected headers like:', expectedHeaders);
        throw new Error('CSV does not appear to be a JMeter Aggregate Report format');
    }

    const dataLines = lines.slice(1);
    
    return dataLines.map((line, index) => {
        const values = parseCSVLine(line, delimiter);

        if (values.length !== headers.length) {
            console.warn(`Skipping line ${index + 2} due to inconsistent number of columns. Expected: ${headers.length}, Got: ${values.length}`);
            console.warn(`Line content: "${line}"`);
            console.warn(`Parsed values: [${values.join(', ')}]`);
            return null;
        }

        // Helper function to find header case-insensitively and with flexible matching
        const findHeader = (searchHeaders: string[]): string => {
            for (const searchHeader of searchHeaders) {
                const found = headers.find(h => 
                    h.toLowerCase().replace(/[^a-z0-9]/g, '') === searchHeader.toLowerCase().replace(/[^a-z0-9]/g, '')
                );
                if (found) return found;
            }
            return '';
        };

        const getValueByHeader = (searchHeaders: string[]): string => {
            const actualHeader = findHeader(searchHeaders);
            const idx = headers.indexOf(actualHeader);
            return idx >= 0 ? values[idx] : '';
        };

        const parseNumber = (value: string): number => {
            if (!value || value.trim() === '') return 0;
            const num = parseFloat(value.replace(/[,%]/g, ''));
            return isNaN(num) ? 0 : num;
        };

        const result: AggregateStats = {
            label: getValueByHeader(['Label', 'label', 'Sample']) || '',
            samples: parseNumber(getValueByHeader(['# Samples', 'Samples', 'Count', 'samples'])),
            average: parseNumber(getValueByHeader(['Average', 'Avg', 'Mean', 'average'])),
            median: parseNumber(getValueByHeader(['Median', 'median', '50%'])),
            min: parseNumber(getValueByHeader(['Min', 'Minimum', 'min'])),
            max: parseNumber(getValueByHeader(['Max', 'Maximum', 'max'])),
            errorRate: parseNumber(getValueByHeader(['Error %', 'Error Rate', 'Error', 'Errors %', 'error%'])),
            throughput: parseNumber(getValueByHeader(['Throughput', 'TPS', 'Req/Sec', 'throughput'])),
            percentile90: parseNumber(getValueByHeader(['90% Line', '90%', 'P90', '90th Percentile'])),
            percentile95: parseNumber(getValueByHeader(['95% Line', '95%', 'P95', '95th Percentile'])),
            percentile99: parseNumber(getValueByHeader(['99% Line', '99%', 'P99', '99th Percentile'])),
            bandwidth: parseNumber(getValueByHeader(['Received KB/sec', 'KB/sec', 'Bandwidth', 'Received KB/s'])),
            stdDev: parseNumber(getValueByHeader(['Std Dev', 'Standard Deviation', 'StdDev', 'stddev'])),
            errorDistribution: {} // Not available in aggregate report
        };

        console.log(`Parsed aggregate result for line ${index + 1}:`, {
            label: result.label,
            samples: result.samples,
            average: result.average,
            errorRate: result.errorRate,
            rawValues: values
        });
        
        return result;
    }).filter(result => result !== null) as AggregateStats[];
};

// Parse JMeter Raw Sample Data CSV format
const parseRawSampleCSV = (text: string, maxRecords?: number): JMeterResult[] => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) {
        console.warn('CSV file contains no data.');
        return [];
    }

    const delimiter = detectDelimiter(text);
    const headers = parseCSVLine(lines[0], delimiter);
    console.log('Raw CSV Headers found:', headers);
    console.log('Using delimiter:', delimiter);

    // Standard JMeter CSV headers (case-insensitive check)
    const standardHeaders = ['timeStamp', 'elapsed', 'label', 'responseCode', 'responseMessage', 'threadName', 'success', 'bytes', 'latency'];
    const hasRawHeaders = standardHeaders.some(header => 
        headers.some(h => h.toLowerCase() === header.toLowerCase())
    );
    
    if (!hasRawHeaders) {
        console.warn('CSV headers:', headers);
        console.warn('Expected one of:', standardHeaders);
        throw new Error('CSV does not appear to be a JMeter Raw Sample Data format');
    }

    // Limit the number of records for performance
    const dataLines = maxRecords ? lines.slice(1, maxRecords + 1) : lines.slice(1);

    return dataLines.map((line, index) => {
        const values = parseCSVLine(line, delimiter);

        if (values.length !== headers.length) {
            console.warn(`Skipping line ${index + 2} due to inconsistent number of columns. Expected: ${headers.length}, Got: ${values.length}`);
            console.warn(`Line content: "${line}"`);
            console.warn(`Parsed values: [${values.join(', ')}]`);
            return null;
        }

        // Helper function to find header case-insensitively
        const findHeader = (searchHeader: string): string => {
            const found = headers.find(h => h.toLowerCase() === searchHeader.toLowerCase());
            return found || searchHeader;
        };

        const getValueByHeader = (header: string): string => {
            const actualHeader = findHeader(header);
            const idx = headers.indexOf(actualHeader);
            return idx >= 0 ? values[idx] : '';
        };

        const parseNumber = (value: string): number => {
            if (!value || value.trim() === '') return 0;
            const num = parseFloat(value.replace(/[,%]/g, ''));
            return isNaN(num) ? 0 : num;
        };

        const parseBoolean = (value: string): boolean => {
            return value.toLowerCase() === 'true';
        };

        const result: JMeterResult = {
            timeStamp: parseNumber(getValueByHeader('timeStamp')),
            elapsed: parseNumber(getValueByHeader('elapsed')),
            label: getValueByHeader('label') || '',
            responseCode: getValueByHeader('responseCode') || '',
            responseMessage: getValueByHeader('responseMessage') || '',
            threadName: getValueByHeader('threadName') || getValueByHeader('tn') || '',
            success: parseBoolean(getValueByHeader('success') || getValueByHeader('s')),
            bytes: parseNumber(getValueByHeader('bytes') || getValueByHeader('by')),
            latency: parseNumber(getValueByHeader('latency') || getValueByHeader('Latency') || getValueByHeader('lt')),
            grpThreads: parseNumber(getValueByHeader('grpThreads') || getValueByHeader('na')),
            allThreads: parseNumber(getValueByHeader('allThreads') || getValueByHeader('ng')),
            connect: parseNumber(getValueByHeader('connect') || getValueByHeader('Connect') || getValueByHeader('ct')),
            sentBytes: parseNumber(getValueByHeader('sentBytes') || getValueByHeader('sc')),
            receivedBytes: parseNumber(getValueByHeader('receivedBytes') || getValueByHeader('rc')),
            url: getValueByHeader('URL') || getValueByHeader('url') || getValueByHeader('lb')
        };

        return result;
    }).filter(result => result !== null) as JMeterResult[];
};

// Detect CSV format and parse accordingly
const parseCSV = (text: string, maxRecords?: number): CSVParseResult => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) {
        console.warn('CSV file contains no data.');
        return { type: 'raw', rawResults: [] };
    }

    const delimiter = detectDelimiter(text);
    const headers = parseCSVLine(lines[0], delimiter);
    console.log('Detecting CSV format. Headers:', headers);
    console.log('Using delimiter:', delimiter);
    
    // Check if it's aggregate format (more specific detection)
    const aggregateHeaders = ['Label', '# Samples', 'Average', 'Median', '90% Line', '95% Line', '99% Line', 'Min', 'Max', 'Error %', 'Throughput'];
    const isAggregateFormat = aggregateHeaders.some(header => 
        headers.some(h => h.toLowerCase().replace(/[^a-z0-9]/g, '') === header.toLowerCase().replace(/[^a-z0-9]/g, ''))
    );
    
    // Check if it's raw sample format
    const rawHeaders = ['timeStamp', 'elapsed', 'label', 'responseCode', 'success', 'bytes'];
    const isRawFormat = rawHeaders.some(header => 
        headers.some(h => h.toLowerCase() === header.toLowerCase())
    );
    
    console.log('Is aggregate format:', isAggregateFormat);
    console.log('Is raw format:', isRawFormat);
    
    if (isAggregateFormat) {
        try {
            return {
                type: 'aggregate',
                aggregateStats: parseAggregateCSV(text)
            };
        } catch (error) {
            console.warn('Failed to parse as aggregate CSV:', error);
            // Fall back to raw format
        }
    }
    
    if (isRawFormat || !isAggregateFormat) {
        try {
            return {
                type: 'raw',
                rawResults: parseRawSampleCSV(text, maxRecords)
            };
        } catch (error) {
            console.error('Failed to parse as raw CSV:', error);
            throw new Error(`Unable to parse CSV file. Headers found: ${headers.join(', ')}`);
        }
    }
    
    throw new Error(`Unknown CSV format. Headers: ${headers.join(', ')}`);
};

const parseJTL = async (text: string, maxRecords?: number): Promise<JMeterResult[]> => {
    try {
        if (text.startsWith('<?xml')) {
            // XML Parsing
            const parser = new xml2js.Parser({ explicitArray: false });
            const xml = await parser.parseStringPromise(text);

            if (!xml || !xml.testResults || !xml.testResults.httpSample) {
                console.warn('Invalid XML structure: Missing testResults or httpSample elements');
                return [];
            }

            const samples = Array.isArray(xml.testResults.httpSample) ? xml.testResults.httpSample : [xml.testResults.httpSample];

            return samples.map((sample: any) => {
                const result: JMeterResult = {
                    timeStamp: parseInt(sample.$.ts) || 0,
                    elapsed: parseInt(sample.$.t) || 0,
                    label: sample.$.lb || '',
                    responseCode: sample.$.rc || '',
                    responseMessage: sample.$.rm || '',
                    threadName: sample.$.tn || '',
                    success: sample.$.s === 'true',
                    bytes: parseInt(sample.$.by) || 0,
                    latency: parseInt(sample.$.lt) || 0,
                    grpThreads: parseInt(sample.$.na) || 0,
                    allThreads: parseInt(sample.$.ng) || 0,
                    connect: parseInt(sample.$.ct) || 0,
                };
                return result;
            });
        } else {
            // CSV Parsing - handle both formats
            const csvResult = parseCSV(text, maxRecords);
            if (csvResult.type === 'raw' && csvResult.rawResults) {
                return csvResult.rawResults;
            } else if (csvResult.type === 'aggregate' && csvResult.aggregateStats) {
                // Convert aggregate stats to raw results for backward compatibility
                console.warn('Aggregate CSV format detected. Converting to raw results format for compatibility.');
                const rawResults: JMeterResult[] = [];
                
                csvResult.aggregateStats.forEach(stat => {
                    console.log(`Processing aggregate stat: ${stat.label}, samples: ${stat.samples}, errorRate: ${stat.errorRate}%`);
                    
                    // Skip TOTAL row as it's a summary, not individual test data
                    if (stat.label.toUpperCase() === 'TOTAL') {
                        console.log(`Skipping TOTAL row: ${stat.samples} samples`);
                        return;
                    }
                    
                    // Validate stat data
                    if (!stat.samples || stat.samples <= 0) {
                        console.warn(`Invalid sample count for ${stat.label}: ${stat.samples}`);
                        return;
                    }
                    
                    // Create multiple raw results based on the sample count
                    const successCount = Math.round(stat.samples * (100 - (stat.errorRate || 0)) / 100);
                    const errorCount = stat.samples - successCount;
                    
                    console.log(`Creating ${successCount} success and ${errorCount} error results for ${stat.label}`);
                    
                    // Base timestamp for this test
                    const baseTimestamp = Date.now() - (60 * 60 * 1000); // 1 hour ago
                    const avgResponseTime = stat.average || 250; // Default if not available
                    const bytesPerRequest = Math.round((stat.bandwidth || 1) * 1024 / (stat.throughput || 1)) || 1024;
                    
                    // Create successful requests
                    for (let i = 0; i < successCount; i++) {
                        rawResults.push({
                            timeStamp: baseTimestamp + i * 1000, // Spread over time
                            elapsed: Math.max(1, avgResponseTime + (Math.random() - 0.5) * avgResponseTime * 0.2), // Add some variance
                            label: stat.label,
                            responseCode: '200',
                            responseMessage: 'OK',
                            threadName: `Thread Group 1-${(i % 10) + 1}`,
                            success: true,
                            bytes: bytesPerRequest,
                            latency: Math.max(1, avgResponseTime * 0.8),
                            grpThreads: Math.min(10, Math.max(1, Math.ceil(i / 10))),
                            allThreads: Math.min(10, Math.max(1, Math.ceil(i / 10))),
                            connect: Math.max(1, avgResponseTime * 0.1)
                        });
                    }
                    
                    // Create failed requests
                    for (let i = 0; i < errorCount; i++) {
                        rawResults.push({
                            timeStamp: baseTimestamp + (successCount + i) * 1000,
                            elapsed: Math.max(1, avgResponseTime + (Math.random() - 0.5) * avgResponseTime * 0.3),
                            label: stat.label,
                            responseCode: '500',
                            responseMessage: 'Internal Server Error',
                            threadName: `Thread Group 1-${((successCount + i) % 10) + 1}`,
                            success: false,
                            bytes: 0,
                            latency: Math.max(1, avgResponseTime * 0.9),
                            grpThreads: Math.min(10, Math.max(1, Math.ceil((successCount + i) / 10))),
                            allThreads: Math.min(10, Math.max(1, Math.ceil((successCount + i) / 10))),
                            connect: Math.max(1, avgResponseTime * 0.15)
                        });
                    }
                });
                
                console.log(`Converted ${csvResult.aggregateStats.length} aggregate stats to ${rawResults.length} raw results`);
                return rawResults;
            }
            return [];
        }
    } catch (error) {
        console.error('Error parsing JTL file:', error);
        throw new Error('Failed to parse JTL file: ' + error);
    }
};

export const calculateStats = (results: JMeterResult[]): AggregateStats[] => {
    console.log(`Calculating stats for ${results.length} results`);
    
    if (!results || results.length === 0) {
        console.warn('No results to calculate stats for');
        return [];
    }

    const statsMap: { [label: string]: any } = {};

    results.forEach(result => {
        if (!result.label) {
            console.warn('Result missing label:', result);
            return;
        }

        if (!statsMap[result.label]) {
            statsMap[result.label] = {
                label: result.label,
                samples: 0,
                average: 0,
                median: 0,
                percentile90: 0,
                percentile95: 0,
                percentile99: 0,
                min: Infinity,
                max: 0,
                throughput: 0,
                errorRate: 0,
                bandwidth: 0,
                stdDev: 0,
                errorDistribution: {},
                responseTimes: [],
                totalBytes: 0,
                errorCodes: {}
            };
        }

        const stat = statsMap[result.label];
        stat.samples++;
        
        const elapsed = result.elapsed || 0;
        stat.responseTimes.push(elapsed);
        stat.min = Math.min(stat.min, elapsed);
        stat.max = Math.max(stat.max, elapsed);
        stat.totalBytes += result.bytes || 0;
        
        if (!result.success) {
            stat.errorRate++;
            const errorCode = result.responseCode || 'Unknown';
            stat.errorCodes[errorCode] = (stat.errorCodes[errorCode] || 0) + 1;
        }
    });

    const stats = Object.values(statsMap);
    console.log(`Processing stats for ${stats.length} labels`);

    stats.forEach((stat: any) => {
        if (stat.samples === 0) {
            console.warn(`No samples for label: ${stat.label}`);
            return;
        }

        // Calculate basic statistics
        stat.average = stat.responseTimes.reduce((sum: number, time: number) => sum + time, 0) / stat.samples;
        stat.errorRate = (stat.errorRate / stat.samples) * 100;
        
        // Sort response times for percentile calculations
        stat.responseTimes.sort((a: number, b: number) => a - b);
        
        // Handle percentile calculations safely
        const sampleCount = stat.samples;
        stat.median = sampleCount > 0 ? stat.responseTimes[Math.floor(sampleCount / 2)] || 0 : 0;
        stat.percentile90 = sampleCount > 0 ? stat.responseTimes[Math.max(0, Math.ceil(sampleCount * 0.9) - 1)] || 0 : 0;
        stat.percentile95 = sampleCount > 0 ? stat.responseTimes[Math.max(0, Math.ceil(sampleCount * 0.95) - 1)] || 0 : 0;
        stat.percentile99 = sampleCount > 0 ? stat.responseTimes[Math.max(0, Math.ceil(sampleCount * 0.99) - 1)] || 0 : 0;
        
        // Calculate throughput (requests per second)
        const testDuration = results.length > 0 ? Math.max(1, (results[results.length - 1].timeStamp - results[0].timeStamp) / 1000) : 1;
        stat.throughput = stat.samples / testDuration;
        
        // Calculate bandwidth (KB/sec)
        stat.bandwidth = (stat.totalBytes / 1024) / testDuration;
        
        // Calculate standard deviation
        if (stat.samples > 1) {
            const variance = stat.responseTimes.reduce((sum: number, time: number) => sum + Math.pow(time - stat.average, 2), 0) / stat.samples;
            stat.stdDev = Math.sqrt(variance);
        } else {
            stat.stdDev = 0;
        }
        
        // Handle infinity values
        if (stat.min === Infinity) stat.min = 0;
        
        // Set error distribution
        stat.errorDistribution = stat.errorCodes;
        
        console.log(`Stats for ${stat.label}:`, {
            samples: stat.samples,
            average: stat.average,
            errorRate: stat.errorRate,
            throughput: stat.throughput
        });
        
        // Clean up temporary properties
        delete stat.responseTimes;
        delete stat.totalBytes;
        delete stat.errorCodes;
    });

    return stats as AggregateStats[];
};

export const calculateTimeSeriesData = (results: JMeterResult[], interval: number = 1000): DetailedTimeSeriesData[] => {
    const timeSeriesMap: { [time: number]: DetailedTimeSeriesData } = {};

    results.forEach(result => {
        const time = Math.floor(result.timeStamp / interval) * interval;
        if (!timeSeriesMap[time]) {
            timeSeriesMap[time] = {
                timestamp: time,
                activeThreads: 0,
                responseTime: 0,
                sampleCount: 0,
                errorCount: 0
            };
        }

        const timeSeries = timeSeriesMap[time];
        timeSeries.activeThreads = Math.max(timeSeries.activeThreads, result.allThreads || 0);
        timeSeries.responseTime += result.elapsed;
        timeSeries.sampleCount++;
        if (!result.success) {
            timeSeries.errorCount++;
        }
    });

    const timeSeriesData = Object.values(timeSeriesMap);

    timeSeriesData.forEach(timeSeries => {
        timeSeries.responseTime /= timeSeries.sampleCount;
    });

    return timeSeriesData;
};

export const calculateResponseTimeData = (results: JMeterResult[], interval: number = 5000): AggregatedResponseTimeData[] => {
    const responseTimeMap: { [time: number]: AggregatedResponseTimeData } = {};

    results.forEach(result => {
        const time = Math.floor(result.timeStamp / interval) * interval;
        if (!responseTimeMap[time]) {
            responseTimeMap[time] = {
                timestamp: time,
                responseTime: 0,
                success: 0,
                failure: 0
            };
        }

        const responseTime = responseTimeMap[time];
        responseTime.responseTime += result.elapsed;
        if (result.success) {
            responseTime.success++;
        } else {
            responseTime.failure++;
        }
    });

    const responseTimeData = Object.values(responseTimeMap);

    responseTimeData.forEach(responseTime => {
        responseTime.responseTime /= (responseTime.success + responseTime.failure);
    });

    return responseTimeData;
};

export const calculateThroughputData = (results: JMeterResult[], interval: number = 5000): ThroughputData[] => {
    const throughputMap: { [time: number]: ThroughputData } = {};

    results.forEach(result => {
        const time = Math.floor(result.timeStamp / interval) * interval;
        if (!throughputMap[time]) {
            throughputMap[time] = {
                timestamp: time,
                throughput: 0,
                activeThreads: 0
            };
        }

        const throughput = throughputMap[time];
        throughput.throughput++;
        throughput.activeThreads = Math.max(throughput.activeThreads, result.allThreads);
    });

    const throughputData = Object.values(throughputMap);

    throughputData.forEach(throughput => {
        throughput.throughput /= (interval / 1000);
    });

    return throughputData;
};

export const calculateErrorAnalysis = (results: JMeterResult[]): ErrorAnalysis[] => {
    const errorMap: { [code: string]: ErrorAnalysis } = {};

    results.forEach(result => {
        if (result.success === false) {
            const code = result.responseCode || 'Unknown';
            if (!errorMap[code]) {
                errorMap[code] = {
                    errorCode: code,
                    errorMessage: result.responseMessage || 'Unknown',
                    count: 0,
                    percentage: 0
                };
            }
            errorMap[code].count++;
        }
    });

    const errorAnalysis = Object.values(errorMap);

    errorAnalysis.forEach(error => {
        error.percentage = (error.count / results.length) * 100;
    });

    return errorAnalysis;
};

/**
 * Parse a JTL or CSV file and return the results with a unique file ID
 * @param file The file to parse
 * @returns A promise that resolves to an array of JMeterResult objects
 */
export const parseJTLFile = async (file: File): Promise<JMeterResult[]> => {
    // Generate a unique file ID once at the beginning
    const fileId = `file-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    
    try {
        // Read the file content
        const text = await readFileAsText(file);
        console.log(`File read successfully: ${file.name}, size: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
        
        // Parse the file content based on file extension
        let results: JMeterResult[];
        
        if (file.name.toLowerCase().endsWith('.csv')) {
            results = await parseCSVContent(text);
        } else {
            // For JTL files, use the JTL parser
            results = await parseJTL(text);
        }
        
        console.log(`Parsed ${results.length} results from file ${file.name}`);
        
        // Add the file ID to each result - use a more efficient approach for large arrays
        return results.map(result => ({ ...result, fileId }));
    } catch (error) {
        console.error(`Error parsing file ${file.name}:`, error);
        throw error; // Re-throw to be handled by the caller
    }
};

/**
 * Helper function to read a file as text
 */
const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            const text = e.target?.result as string;
            if (!text) {
                reject(new Error('Failed to read file content'));
                return;
            }
            resolve(text);
        };
        
        reader.onerror = () => reject(new Error('Error reading file'));
        reader.readAsText(file);
    });
};

/**
 * Helper function to parse CSV content
 */
const parseCSVContent = async (text: string): Promise<JMeterResult[]> => {
    const csvResult = parseCSV(text);
    
    if (csvResult.type === 'raw' && csvResult.rawResults) {
        return csvResult.rawResults;
    } else if (csvResult.type === 'aggregate' && csvResult.aggregateStats) {
        // Convert aggregate stats to raw results
        return convertAggregateToRaw(csvResult.aggregateStats);
    }
    
    throw new Error('Failed to parse CSV file - unknown format');
};

/**
 * Convert aggregate statistics to raw JMeter results
 * This function creates synthetic raw data based on aggregate statistics
 */
const convertAggregateToRaw = (stats: AggregateStats[]): JMeterResult[] => {
    // Filter out TOTAL rows first
    const filteredStats = stats.filter(stat => stat.label.toUpperCase() !== 'TOTAL');
    
    // Pre-allocate array size if possible (estimate)
    const estimatedResultsCount = filteredStats.reduce((sum, stat) => sum + Math.ceil(stat.samples || 0), 0);
    const rawResults: JMeterResult[] = new Array(estimatedResultsCount);
    
    // Base timestamp for this test
    const baseTimestamp = Date.now() - (60 * 60 * 1000); // 1 hour ago
    let resultIndex = 0;
    
    // Process each stat
    filteredStats.forEach(stat => {
        // Calculate counts and metrics
        const samples = stat.samples || 0;
        const errorRate = stat.errorRate || 0;
        const successCount = Math.round(samples * (100 - errorRate) / 100);
        const errorCount = samples - successCount;
        const avgResponseTime = stat.average || 250; // Default if not available
        const bytesPerRequest = Math.round((stat.bandwidth || 1) * 1024 / (stat.throughput || 1)) || 1024;
        
        // Create successful requests (batch processing)
        for (let i = 0; i < successCount; i++) {
            const threadNum = (i % 10) + 1;
            const threadCount = Math.min(10, Math.max(1, Math.ceil(i / 10)));
            
            rawResults[resultIndex++] = {
                timeStamp: baseTimestamp + i * 1000, // Spread over time
                elapsed: Math.max(1, avgResponseTime + (Math.random() - 0.5) * avgResponseTime * 0.2),
                label: stat.label,
                responseCode: '200',
                responseMessage: 'OK',
                threadName: `Thread Group 1-${threadNum}`,
                success: true,
                bytes: bytesPerRequest,
                latency: Math.max(1, avgResponseTime * 0.8),
                grpThreads: threadCount,
                allThreads: threadCount,
                connect: Math.max(1, avgResponseTime * 0.1)
            };
        }
        
        // Create failed requests (batch processing)
        for (let i = 0; i < errorCount; i++) {
            const threadNum = ((successCount + i) % 10) + 1;
            const threadCount = Math.min(10, Math.max(1, Math.ceil((successCount + i) / 10)));
            
            rawResults[resultIndex++] = {
                timeStamp: baseTimestamp + (successCount + i) * 1000,
                elapsed: Math.max(1, avgResponseTime + (Math.random() - 0.5) * avgResponseTime * 0.3),
                label: stat.label,
                responseCode: '500',
                responseMessage: 'Internal Server Error',
                threadName: `Thread Group 1-${threadNum}`,
                success: false,
                bytes: 0,
                latency: Math.max(1, avgResponseTime * 0.9),
                grpThreads: threadCount,
                allThreads: threadCount,
                connect: Math.max(1, avgResponseTime * 0.15)
            };
        }
    });
    
    // Trim array if needed (in case our estimate was off)
    if (resultIndex < rawResults.length) {
        return rawResults.slice(0, resultIndex);
    }
    
    return rawResults;
};

export const performAdvancedAnalysis = (results: JMeterResult[]): JMeterAnalysis => {
    console.log(`Performing advanced analysis on ${results.length} results`);
    
    // Handle empty results
    if (!results || results.length === 0) {
        console.warn('No results to analyze');
        return {
            results: [],
            stats: [],
            timeSeriesData: [],
            responseTimeData: [],
            throughputData: [],
            errorAnalysis: [],
            totalSamples: 0,
            totalErrors: 0,
            averageResponseTime: 0,
            maxConcurrentUsers: 0,
            testStartTime: 0,
            testEndTime: 0,
            testDuration: 0
        };
    }

    const stats = calculateStats(results);
    const timeSeriesData = calculateTimeSeriesData(results);
    const responseTimeData = calculateResponseTimeData(results);
    const throughputData = calculateThroughputData(results);
    const errorAnalysis = calculateErrorAnalysis(results);

    const totalSamples = results.length;
    const totalErrors = errorAnalysis.reduce((sum, error) => sum + error.count, 0);
    
    // Safely calculate average response time
    let averageResponseTime = 0;
    if (stats.length > 0) {
        const totalAverage = stats.reduce((sum, stat) => sum + (stat.average || 0), 0);
        averageResponseTime = totalAverage / stats.length;
    }
    
    // Safely calculate max concurrent users
    const maxConcurrentUsers = timeSeriesData.length > 0 
        ? timeSeriesData.reduce((max, timeSeries) => Math.max(max, timeSeries.activeThreads || 0), 0)
        : 0;

    const analysis = {
        results,
        stats,
        timeSeriesData,
        responseTimeData,
        throughputData,
        errorAnalysis,
        totalSamples,
        totalErrors,
        averageResponseTime: isNaN(averageResponseTime) ? 0 : averageResponseTime,
        maxConcurrentUsers,
        testStartTime: results.length > 0 ? results[0].timeStamp : 0,
        testEndTime: results.length > 0 ? results[results.length - 1].timeStamp : 0,
        testDuration: results.length > 0 ? results[results.length - 1].timeStamp - results[0].timeStamp : 0
    };

    console.log('Analysis completed:', {
        totalSamples: analysis.totalSamples,
        totalErrors: analysis.totalErrors,
        averageResponseTime: analysis.averageResponseTime,
        maxConcurrentUsers: analysis.maxConcurrentUsers,
        statsCount: analysis.stats.length
    });

    return analysis;
};