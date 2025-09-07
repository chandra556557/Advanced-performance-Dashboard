import csv from 'csv-parser';
import { createReadStream } from 'fs';
import { pipeline } from 'stream/promises';
import { Transform } from 'stream';
import winston from 'winston';
import moment from 'moment';
import { promises as fs } from 'fs';
import { DOMParser } from 'xmldom';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.simple(),
  transports: [new winston.transports.Console()]
});

class CSVParser {
  constructor() {
    this.supportedFormats = ['csv'];
    this.requiredFields = ['timeStamp', 'elapsed']; // Minimal required fields for CSV analysis
  }

  /**
   * Detect file format (XML or CSV)
   */
  async detectFileFormat(filePath) {
    const content = await fs.readFile(filePath, 'utf8');
    const firstFewLines = content.split('\n').slice(0, 5).join('\n').trim();
    
    // Check for XML indicators in the first few lines
    if (firstFewLines.includes('<?xml') || 
        firstFewLines.includes('<testResults') ||
        firstFewLines.includes('<httpSample') ||
        firstFewLines.includes('<sample ') ||
        firstFewLines.includes('xmlns="http://jmeter.apache.org')) {
      logger.info('Detected XML format based on XML markers');
      return 'xml';
    }
    
    // Check if content looks like CSV (comma-separated values)
    const lines = content.split('\n').filter(line => line.trim());
    if (lines.length > 0) {
      const firstDataLine = lines[0];
      // If first line has many commas and no XML brackets, likely CSV
      if (firstDataLine.includes(',') && !firstDataLine.includes('<') && !firstDataLine.includes('>')) {
        logger.info('Detected CSV format based on comma separation');
        return 'csv';
      }
    }
    
    logger.info('Defaulting to CSV format');
    return 'csv';
  }

  /**
   * Parse XML JTL file
   */
  async parseXMLJTL(filePath) {
    logger.info(`Parsing XML JTL file: ${filePath}`);
    
    const content = await fs.readFile(filePath, 'utf8');
    const parser = new DOMParser();
    const doc = parser.parseFromString(content, 'text/xml');
    
    const samples = doc.getElementsByTagName('httpSample');
    const results = [];
    
    for (let i = 0; i < samples.length; i++) {
      const sample = samples[i];
      const urlElement = sample.getElementsByTagName('java.net.URL')[0];
      const url = urlElement ? urlElement.textContent : '';
      
      const record = {
        timeStamp: parseInt(sample.getAttribute('ts')) || 0,
        elapsed: parseInt(sample.getAttribute('t')) || 0,
        latency: parseInt(sample.getAttribute('lt')) || 0,
        label: sample.getAttribute('lb') || 'Unknown',
        success: sample.getAttribute('s') === 'true',
        responseCode: sample.getAttribute('rc') || '200',
        responseMessage: sample.getAttribute('rm') || '',
        threadName: sample.getAttribute('tn') || '',
        dataType: sample.getAttribute('dt') || '',
        bytes: parseInt(sample.getAttribute('by')) || 0,
        sentBytes: parseInt(sample.getAttribute('sb')) || 0,
        grpThreads: parseInt(sample.getAttribute('ng')) || 1,
        allThreads: parseInt(sample.getAttribute('na')) || 1,
        URL: url,
        connectTime: 0,
        idleTime: 0,
        failureMessage: sample.getAttribute('s') === 'false' ? sample.getAttribute('rm') : null
      };
      
      results.push(record);
    }
    
    return {
      data: results,
      metadata: {
        totalLines: results.length,
        validRecords: results.length,
        errorCount: 0,
        processingTime: 0,
        filePath,
        parsedAt: new Date().toISOString()
      },
      errors: []
    };
  }

  /**
   * Parse JTL file and return structured data
   */
  async parseJTLFile(filePath, options = {}) {
    logger.info(`Starting to parse JTL file: ${filePath}`);
    
    const startTime = Date.now();
    
    try {
      // Detect file format
      const format = await this.detectFileFormat(filePath);
      logger.info(`Detected file format: ${format}`);
      
      if (format === 'xml') {
        return await this.parseXMLJTL(filePath);
      }
      
      // Continue with CSV parsing for non-XML files
      const results = [];
      const errors = [];
      let lineCount = 0;
      let validRecords = 0;
      // Create transform stream to process and validate data
      const self = this;
      const transformStream = new Transform({
        objectMode: true,
        transform(chunk, encoding, callback) {
          lineCount++;
          
          try {
            const record = self.validateAndTransformRecord(chunk, lineCount);
            if (record) {
              validRecords++;
              results.push(record);
            }
          } catch (error) {
            errors.push({
              line: lineCount,
              error: error.message,
              data: chunk
            });
          }
          
          callback();
        }
      });

      // Check if file has headers by reading first few lines
      const content = await fs.readFile(filePath, 'utf8');
      const lines = content.split('\n').slice(0, 3);
      const firstLine = lines[0]?.trim();
      
      logger.info(`First line of CSV file: ${firstLine}`);
      
      // Detect if first line contains headers or data
      const hasHeaders = firstLine && (
        firstLine.includes('timeStamp') || 
        firstLine.includes('elapsed') || 
        firstLine.includes('label') ||
        firstLine.includes('success')
      );
      
      logger.info(`Has headers detected: ${hasHeaders}`);
      logger.info(`Will use headers: ${hasHeaders ? 'from file' : 'default headers'}`);
      
      // Default JTL column names for files without headers
      const defaultHeaders = [
        'timeStamp', 'elapsed', 'label', 'responseCode', 'responseMessage',
        'threadName', 'dataType', 'success', 'failureMessage', 'bytes',
        'sentBytes', 'grpThreads', 'allThreads', 'URL', 'Latency', 'IdleTime', 'Connect'
      ];

      // Parse CSV/JTL file
      await pipeline(
        createReadStream(filePath),
        csv({
          separator: options.separator || ',',
          headers: options.headers || (hasHeaders ? true : defaultHeaders),
          skipEmptyLines: true,
          skipLinesWithError: true
        }),
        transformStream
      );

      const processingTime = Date.now() - startTime;
      
      logger.info(`JTL parsing completed: ${validRecords}/${lineCount} valid records in ${processingTime}ms`);
      
      if (errors.length > 0) {
        logger.warn(`Found ${errors.length} parsing errors`);
      }

      return {
        data: results,
        metadata: {
          totalLines: lineCount,
          validRecords,
          errorCount: errors.length,
          processingTime,
          filePath,
          parsedAt: new Date().toISOString()
        },
        errors: errors.slice(0, 100) // Limit error reporting
      };
    } catch (error) {
      logger.error(`Failed to parse JTL file: ${error.message}`);
      throw new Error(`JTL parsing failed: ${error.message}`);
    }
  }

  /**
   * Validate and transform a single record
   */
  validateAndTransformRecord(record, lineNumber) {
    // Check for required fields
    const missingFields = this.requiredFields.filter(field => !(field in record));
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }

    // Parse and validate timestamp - be flexible for generic CSV files
    let timestamp = this.parseTimestamp(record.timeStamp);
    if (!timestamp) {
      // For generic CSV files, use current time if timestamp is invalid
      timestamp = Date.now();
      logger.warn(`Invalid timestamp at line ${lineNumber}, using current time`);
    }

    // Parse numeric fields
    const elapsed = this.parseNumeric(record.elapsed, 'elapsed');
    const bytes = this.parseNumeric(record.bytes, 'bytes', 0);
    const sentBytes = this.parseNumeric(record.sentBytes, 'sentBytes', 0);
    const latency = this.parseNumeric(record.Latency, 'latency', 0);
    const connectTime = this.parseNumeric(record.Connect, 'connectTime', 0);
    const idleTime = this.parseNumeric(record.IdleTime, 'idleTime', 0);

    // Parse boolean success field
    const success = this.parseBoolean(record.success);

    // Validate response code
    const responseCode = record.responseCode || record.rc || '200';
    
    // Extract additional fields
    const label = (record.label || 'Unknown').trim();
    const threadName = (record.tn || record.threadName || 'Unknown').trim();
    const dataType = (record.dt || record.dataType || '').trim();
    const responseMessage = (record.rm || record.responseMessage || '').trim();
    const failureMessage = (record.fm || record.failureMessage || '').trim();
    const grpThreads = this.parseNumeric(record.grpThreads, 'grpThreads', 1);
    const allThreads = this.parseNumeric(record.allThreads, 'allThreads', 1);

    return {
      // Core timing data
      timeStamp: timestamp,
      elapsed,
      latency,
      connectTime,
      idleTime,
      
      // Request/Response data
      label,
      success,
      responseCode,
      responseMessage,
      failureMessage,
      
      // Data transfer
      bytes,
      sentBytes,
      dataType,
      
      // Thread information
      threadName,
      grpThreads,
      allThreads,
      
      // Calculated fields
      throughput: elapsed > 0 ? 1000 / elapsed : 0, // requests per second
      errorRate: success ? 0 : 1,
      
      // Metadata
      lineNumber,
      parsedAt: new Date().toISOString()
    };
  }

  /**
   * Parse timestamp from various formats
   */
  parseTimestamp(timestampStr) {
    if (!timestampStr) return null;
    
    // Try parsing as Unix timestamp (milliseconds)
    const unixTimestamp = parseInt(timestampStr);
    if (!isNaN(unixTimestamp) && unixTimestamp > 0) {
      return unixTimestamp; // Return as Unix timestamp, not Date object
    }
    
    // Try parsing as ISO string or other common formats
    const formats = [
      'YYYY-MM-DD HH:mm:ss.SSS',
      'YYYY-MM-DD HH:mm:ss',
      'MM/DD/YYYY HH:mm:ss',
      'DD/MM/YYYY HH:mm:ss'
    ];
    
    for (const format of formats) {
      const parsed = moment(timestampStr, format, true);
      if (parsed.isValid()) {
        return parsed.valueOf(); // Return as Unix timestamp
      }
    }
    
    // Try default parsing
    const defaultParsed = new Date(timestampStr);
    if (!isNaN(defaultParsed.getTime())) {
      return defaultParsed.getTime(); // Return as Unix timestamp
    }
    
    return null;
  }

  /**
   * Parse numeric field with validation
   */
  parseNumeric(value, fieldName, defaultValue = null) {
    if (value === undefined || value === null || value === '') {
      return defaultValue;
    }
    
    const parsed = parseFloat(value);
    if (isNaN(parsed)) {
      if (defaultValue !== null) {
        return defaultValue;
      }
      throw new Error(`Invalid numeric value for ${fieldName}: ${value}`);
    }
    
    // Validate reasonable ranges
    if (fieldName === 'elapsed' && parsed < 0) {
      throw new Error(`Negative elapsed time: ${parsed}`);
    }
    
    if ((fieldName === 'bytes' || fieldName === 'sentBytes') && parsed < 0) {
      throw new Error(`Negative byte count for ${fieldName}: ${parsed}`);
    }
    
    return parsed;
  }

  /**
   * Parse boolean field with flexible validation for CSV files
   */
  parseBoolean(value) {
    if (typeof value === 'boolean') {
      return value;
    }
    
    if (typeof value === 'string') {
      const lower = value.toLowerCase().trim();
      if (lower === 'true' || lower === '1' || lower === 'yes') {
        return true;
      }
      if (lower === 'false' || lower === '0' || lower === 'no') {
        return false;
      }
    }
    
    if (typeof value === 'number') {
      return value !== 0;
    }
    
    // For generic CSV files, default to true if value exists and is not empty
    if (value !== undefined && value !== null && value !== '') {
      return true;
    }
    
    return false; // Default to false for empty/null values
  }

  /**
   * Validate JTL file format and structure
   */
  async validateJTLFile(filePath) {
    logger.info(`Validating JTL file: ${filePath}`);
    
    try {
      // Detect file format first
      const format = await this.detectFileFormat(filePath);
      
      if (format === 'xml') {
        // For XML files, try to parse a small sample
        const content = await fs.readFile(filePath, 'utf8');
        const parser = new DOMParser();
        const doc = parser.parseFromString(content, 'text/xml');
        const samples = doc.getElementsByTagName('httpSample');
        
        if (samples.length === 0) {
          throw new Error('No httpSample elements found in XML file');
        }
        
        logger.info('XML JTL file validation passed');
        return {
          isValid: true,
          sampleSize: Math.min(samples.length, 10),
          availableFields: ['timeStamp', 'elapsed', 'label', 'success', 'responseCode'],
          errors: [],
          estimatedRecords: samples.length
        };
      } else {
        // Continue with CSV validation for non-XML files
        logger.info('Processing as CSV JTL file');
      }
      
      const sampleSize = 10;
      const sampleData = [];
      
      // Check if file has headers by reading first few lines
      const content = await fs.readFile(filePath, 'utf8');
      const lines = content.split('\n').slice(0, 3);
      const firstLine = lines[0]?.trim();
      
      // Detect if first line contains headers or data
      const hasJTLHeaders = firstLine && (
        firstLine.includes('timeStamp') || 
        firstLine.includes('elapsed') || 
        firstLine.includes('label') ||
        firstLine.includes('success')
      );
      
      // Check if first line has generic headers like _0, _1, _2, etc.
      const hasGenericHeaders = firstLine && /^_\d+/.test(firstLine.split(',')[0]?.trim());
      
      // Default JTL column names for files without headers or with generic headers
      const defaultHeaders = [
        'timeStamp', 'elapsed', 'label', 'responseCode', 'responseMessage',
        'threadName', 'success', 'bytes', 'failureMessage', 'grpThreads',
        'allThreads', 'URL', 'Latency', 'IdleTime', 'Connect', 'dataType', 'sentBytes'
      ];
      
      let csvOptions;
       let skipFirstRow = false;
       
       if (hasJTLHeaders) {
         // Use existing headers
         csvOptions = { headers: true, skipEmptyLines: true };
       } else if (hasGenericHeaders) {
         // Map generic headers to JTL column names and skip the header row
         csvOptions = { headers: defaultHeaders, skipEmptyLines: true };
         skipFirstRow = true;
         logger.info('Detected generic column headers (_0, _1, etc.), mapping to JTL format and skipping header row');
       } else {
         // No headers or unrecognized format, use default mapping
         csvOptions = { headers: defaultHeaders, skipEmptyLines: true };
       }
      
      logger.info(`CSV parser options:`, csvOptions);
      
      let rowCount = 0;
      await pipeline(
        createReadStream(filePath),
        csv(csvOptions),
        new Transform({
          objectMode: true,
          transform(chunk, encoding, callback) {
            rowCount++;
            // Skip first row if it contains generic headers
            if (skipFirstRow && rowCount === 1) {
              callback();
              return;
            }
            if (sampleData.length < sampleSize) {
              sampleData.push(chunk);
            }
            callback();
          }
        })
      );
      
      if (sampleData.length === 0) {
        throw new Error('File appears to be empty or invalid');
      }
      
      // Check for required fields in sample data
      const firstRecord = sampleData[0];
      logger.info(`First parsed record:`, firstRecord);
      
      const availableFields = Object.keys(firstRecord);
      logger.info(`Available fields after parsing: ${availableFields.join(', ')}`);
      
      const missingRequired = this.requiredFields.filter(field => !availableFields.includes(field));
      logger.info(`Missing required fields: ${missingRequired.join(', ')}`);
      
      if (missingRequired.length > 0) {
        throw new Error(`Missing required fields: ${missingRequired.join(', ')}. Available fields: ${availableFields.join(', ')}`);
      }
      
      // Validate sample records
      const validationErrors = [];
      sampleData.forEach((record, index) => {
        try {
          this.validateAndTransformRecord(record, index + 1);
        } catch (error) {
          validationErrors.push(`Line ${index + 1}: ${error.message}`);
        }
      });
      
      const validationResult = {
        isValid: validationErrors.length === 0,
        sampleSize: sampleData.length,
        availableFields,
        errors: validationErrors,
        estimatedRecords: null // Could be calculated by counting lines
      };
      
      if (validationResult.isValid) {
        logger.info('JTL file validation passed');
      } else {
        logger.warn(`JTL file validation found ${validationErrors.length} issues`);
      }
      
      return validationResult;
    } catch (error) {
      logger.error(`JTL file validation failed: ${error.message}`);
      throw new Error(`Validation failed: ${error.message}`);
    }
  }

  /**
   * Get file statistics without full parsing
   */
  async getFileStats(filePath) {
    const fs = await import('fs/promises');
    
    try {
      const stats = await fs.stat(filePath);
      
      // Estimate record count by sampling
      let estimatedRecords = 0;
      let actualSampleSize = 0;
      
      await pipeline(
        createReadStream(filePath),
        csv({ headers: true }),
        new Transform({
          objectMode: true,
          transform(chunk, encoding, callback) {
            actualSampleSize++;
            if (actualSampleSize <= 1000) { // Sample first 1000 records
              estimatedRecords++;
            }
            callback();
          }
        })
      );
      
      // If we read less than 1000, that's the actual count
      if (actualSampleSize <= 1000) {
        estimatedRecords = actualSampleSize;
      } else {
        // Estimate based on file size ratio
        const sampleRatio = 1000 / actualSampleSize;
        estimatedRecords = Math.round(actualSampleSize / sampleRatio);
      }
      
      return {
        fileName: filePath.split('/').pop(),
        fileSize: stats.size,
        fileSizeFormatted: this.formatFileSize(stats.size),
        lastModified: stats.mtime,
        estimatedRecords,
        isLargeFile: stats.size > 50 * 1024 * 1024 // > 50MB
      };
    } catch (error) {
      throw new Error(`Failed to get file stats: ${error.message}`);
    }
  }

  /**
   * Format file size in human readable format
   */
  formatFileSize(bytes) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Parse JTL data from string content (for uploaded files)
   */
  async parseJTLString(content, options = {}) {
    logger.info('Parsing JTL data from string content');
    
    const startTime = Date.now();
    const results = [];
    const errors = [];
    
    try {
      const lines = content.split('\n');
      const headers = lines[0].split(options.separator || ',').map(h => h.trim());
      
      // Validate headers
      const missingRequired = this.requiredFields.filter(field => !headers.includes(field));
      if (missingRequired.length > 0) {
        throw new Error(`Missing required fields: ${missingRequired.join(', ')}`);
      }
      
      // Process data lines
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        try {
          const values = line.split(options.separator || ',');
          const record = {};
          
          headers.forEach((header, index) => {
            record[header] = values[index] ? values[index].trim() : '';
          });
          
          const transformedRecord = this.validateAndTransformRecord(record, i);
          if (transformedRecord) {
            results.push(transformedRecord);
          }
        } catch (error) {
          errors.push({
            line: i,
            error: error.message,
            data: line
          });
        }
      }
      
      const processingTime = Date.now() - startTime;
      
      logger.info(`String parsing completed: ${results.length}/${lines.length - 1} valid records in ${processingTime}ms`);
      
      return {
        data: results,
        metadata: {
          totalLines: lines.length - 1,
          validRecords: results.length,
          errorCount: errors.length,
          processingTime,
          parsedAt: new Date().toISOString()
        },
        errors: errors.slice(0, 100)
      };
    } catch (error) {
      logger.error(`Failed to parse JTL string: ${error.message}`);
      throw new Error(`String parsing failed: ${error.message}`);
    }
  }
}

export default CSVParser;