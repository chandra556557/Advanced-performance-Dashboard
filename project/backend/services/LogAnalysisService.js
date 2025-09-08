const fs = require('fs-extra');
const path = require('path');
const readline = require('readline');
const winston = require('winston');
const AdvancedAnalyticsService = require('./AdvancedAnalyticsService');
const MLAnalyticsService = require('./MLAnalyticsService');
const LogAIEngineService = require('./LogAIEngineService');

class LogAnalysisService {
  constructor() {
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [new winston.transports.Console()]
    });
    
    // Initialize advanced analytics services
    this.advancedAnalytics = new AdvancedAnalyticsService();
    this.mlAnalytics = new MLAnalyticsService();
    this.logAI = new LogAIEngineService();
  }

  /**
   * Auto-detect log type from file content
   */
  async detectLogType(filePath) {
    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    const sampleLines = [];
    let lineCount = 0;

    for await (const line of rl) {
      sampleLines.push(line.toLowerCase());
      lineCount++;
      if (lineCount >= 10) break; // Sample first 10 lines
    }

    const content = sampleLines.join('\n');

    // Enhanced detection patterns based on actual log samples
    const patterns = {
      apache: [
        /^\d+\.\d+\.\d+\.\d+.*\[.*\].*"(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH).*HTTP\/\d\.\d"/,
        /^\d+\.\d+\.\d+\.\d+.*\[.*\].*"(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH).*"/,
        /^\d+\.\d+\.\d+\.\d+.*\[.*\].*"(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH)/
      ],
      nginx: [
        /^\d+\.\d+\.\d+\.\d+.*\[.*\].*"(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH).*HTTP\/\d\.\d"/,
        /^\d+\.\d+\.\d+\.\d+.*\[.*\].*"(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH)/
      ],
      iis: [
        /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\s+(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH)/,
        /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/
      ],
      python: [
        /(\.py:|python|traceback|import\s|from\s|warning:|error:|exception|logging\.)/,
        /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2},\d{3}\s+\w+/
      ],
      java: [
        /(\.java:|exception|stacktrace|\.jar|java\.|org\.|com\.|ERROR|WARN|INFO|DEBUG)/,
        /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\s*\[[^\]]+\]\s*\w+/
      ],
      json: [
        /^\s*\{.*\}\s*$/,
        /^\s*\{.*"timestamp".*\}/,
        /^\s*\{.*"level".*\}/,
        /^\s*\{.*"message".*\}/
      ],
      syslog: [
        /(systemd|kernel|syslog|\/var\/log\/|daemon|auth|mail|cron)/,
        /^\w+\s+\d+\s+\d{2}:\d{2}:\d{2}/
      ],
      database: [
        /(mysql|postgresql|mongodb|sql|database|connection|query|transaction)/
      ]
    };

    // Check each pattern with scoring
    const scores = {};
    
    for (const [type, typePatterns] of Object.entries(patterns)) {
      scores[type] = 0;
      
      for (const pattern of typePatterns) {
        if (pattern.test(content)) {
          scores[type] += 1;
        }
      }
    }

    // Find the type with highest score
    let bestType = 'custom';
    let bestScore = 0;
    
    for (const [type, score] of Object.entries(scores)) {
      if (score > bestScore) {
        bestScore = score;
        bestType = type;
      }
    }

    // Additional validation for web server logs
    if (bestType === 'apache' || bestType === 'nginx') {
      // Verify it's actually a web server log by checking for HTTP methods
      const httpMethodPattern = /"(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH)\s+[^\s]+\s+HTTP\/\d\.\d"/;
      if (!httpMethodPattern.test(content)) {
        // If no HTTP methods found, it might be a different type
        this.logger.warn('Web server log detected but no HTTP methods found, defaulting to custom');
        bestType = 'custom';
      }
    }

    this.logger.info(`Auto-detected log type: ${bestType} (score: ${bestScore})`, { filePath });
    return bestType;
  }

  /**
   * Validate log file format
   */
  async validateLogFile(filePath, logType) {
    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    let totalLines = 0;
    let validLines = 0;
    const errors = [];
    const sampleLines = [];

    for await (const line of rl) {
      totalLines++;
      
      if (sampleLines.length < 5) {
        sampleLines.push(line);
      }

      try {
        if (this.validateLogLine(line, logType)) {
          validLines++;
        }
      } catch (error) {
        if (errors.length < 10) {
          errors.push(`Line ${totalLines}: ${error.message}`);
        }
      }

      if (totalLines >= 100) break; // Sample first 100 lines for validation
    }

    const validationRate = totalLines > 0 ? (validLines / totalLines) * 100 : 0;

    return {
      totalLines,
      validLines,
      validationRate,
      errors,
      sampleLines,
      isValid: validationRate >= 70, // Consider valid if 70%+ lines parse correctly
      recommendation: this.getValidationRecommendation(validationRate, logType, errors)
    };
  }

  /**
   * Validate individual log line
   */
  validateLogLine(line, logType) {
    if (!line.trim()) return false;

    const validators = {
      apache: (line) => /^\d+\.\d+\.\d+\.\d+.*\[.*\].*".*".*\d+/.test(line),
      nginx: (line) => /^\d+\.\d+\.\d+\.\d+.*\[.*\].*".*"/.test(line),
      iis: (line) => /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(line),
      python: (line) => line.includes('.py') || line.includes('python') || /^\d{4}-\d{2}-\d{2}/.test(line),
      java: (line) => line.includes('.java') || line.includes('Exception') || /^\d{4}-\d{2}-\d{2}/.test(line),
      json: (line) => {
        try {
          JSON.parse(line);
          return true;
        } catch {
          return false;
        }
      },
      custom: () => true // Custom format always validates
    };

    const validator = validators[logType] || validators.custom;
    return validator(line);
  }

  /**
   * Get validation recommendation
   */
  getValidationRecommendation(validationRate, logType, errors) {
    if (validationRate >= 90) {
      return `Excellent! ${validationRate.toFixed(1)}% of lines match the ${logType} format.`;
    } else if (validationRate >= 70) {
      return `Good! ${validationRate.toFixed(1)}% of lines match the ${logType} format. Some parsing errors may occur.`;
    } else if (validationRate >= 30) {
      return `Warning: Only ${validationRate.toFixed(1)}% of lines match the ${logType} format. Consider trying a different format or using custom parsing.`;
    } else {
      return `Poor match: Only ${validationRate.toFixed(1)}% of lines match the ${logType} format. This file likely requires a different log type or custom parsing pattern.`;
    }
  }

  /**
   * Analyze processed logs from Fluentd output
   */
  async analyzeProcessedLogs(outputPath, logType) {
    const startTime = Date.now();
    
    try {
      const fileStream = fs.createReadStream(outputPath);
      const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity
      });

      const analysis = {
        totalEntries: 0,
        timeRange: { start: null, end: null },
        logType,
        entries: [],
        summary: {},
        errors: []
      };

      // Process each line
      for await (const line of rl) {
        try {
          const entry = JSON.parse(line);
          analysis.entries.push(entry);
          analysis.totalEntries++;

          // Update time range
          if (entry.timestamp) {
            const timestamp = new Date(entry.timestamp).getTime();
            if (!analysis.timeRange.start || timestamp < analysis.timeRange.start) {
              analysis.timeRange.start = timestamp;
            }
            if (!analysis.timeRange.end || timestamp > analysis.timeRange.end) {
              analysis.timeRange.end = timestamp;
            }
          }
        } catch (error) {
          analysis.errors.push(`Failed to parse line: ${line.substring(0, 100)}`);
        }
      }

      // Generate summary based on log type
      analysis.summary = await this.generateSummary(analysis.entries, logType);
      analysis.processingTime = Date.now() - startTime;

      this.logger.info(`Log analysis completed`, {
        totalEntries: analysis.totalEntries,
        logType,
        processingTime: analysis.processingTime
      });

      return analysis;

    } catch (error) {
      this.logger.error(`Failed to analyze processed logs`, {
        outputPath,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Generate summary statistics based on log type
   */
  async generateSummary(entries, logType) {
    const summary = {
      totalEntries: entries.length,
      timeRange: this.calculateTimeRange(entries),
      topItems: {},
      statistics: {}
    };

    switch (logType) {
      case 'apache':
      case 'nginx':
        summary.topItems = {
          ips: this.getTopItems(entries, 'parsed_ip'),
          urls: this.getTopItems(entries, 'parsed_url'),
          userAgents: this.getTopItems(entries, 'parsed_user_agent'),
          statusCodes: this.getTopItems(entries, 'parsed_status')
        };
        summary.statistics = {
          uniqueIPs: new Set(entries.map(e => e.parsed_ip).filter(Boolean)).size,
          totalRequests: entries.length,
          errorRate: this.calculateErrorRate(entries),
          avgResponseSize: this.calculateAverage(entries, 'parsed_size')
        };
        break;

      case 'python':
      case 'java':
        summary.topItems = {
          logLevels: this.getTopItems(entries, 'parsed_level'),
          loggers: this.getTopItems(entries, 'parsed_logger'),
          errorTypes: this.getTopItems(entries, 'parsed_error_type')
        };
        summary.statistics = {
          totalLogs: entries.length,
          errorCount: entries.filter(e => e.parsed_level === 'ERROR').length,
          warningCount: entries.filter(e => e.parsed_level === 'WARN').length,
          infoCount: entries.filter(e => e.parsed_level === 'INFO').length
        };
        break;

      case 'json':
        summary.topItems = {
          keys: this.getTopKeys(entries),
          values: this.getTopValues(entries)
        };
        summary.statistics = {
          totalEntries: entries.length,
          uniqueKeys: this.getUniqueKeys(entries).length,
          avgObjectSize: this.calculateAverage(entries, 'size')
        };
        break;

      default:
        summary.topItems = {
          patterns: this.getTopItems(entries, 'message')
        };
        summary.statistics = {
          totalEntries: entries.length,
          uniquePatterns: new Set(entries.map(e => e.message).filter(Boolean)).size
        };
    }

    return summary;
  }

  /**
   * Helper methods for analysis
   */
  getTopItems(entries, field, limit = 10) {
    const counts = {};
    entries.forEach(entry => {
      const value = entry[field];
      if (value) {
        counts[value] = (counts[value] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, limit)
      .map(([item, count]) => ({ item, count }));
  }

  calculateTimeRange(entries) {
    const timestamps = entries
      .map(e => e.timestamp ? new Date(e.timestamp).getTime() : null)
      .filter(Boolean);

    if (timestamps.length === 0) return null;

    return {
      start: Math.min(...timestamps),
      end: Math.max(...timestamps),
      duration: Math.max(...timestamps) - Math.min(...timestamps)
    };
  }

  calculateErrorRate(entries) {
    const totalRequests = entries.length;
    const errorRequests = entries.filter(e => {
      const status = parseInt(e.parsed_status);
      return status >= 400;
    }).length;

    return totalRequests > 0 ? (errorRequests / totalRequests) * 100 : 0;
  }

  calculateAverage(entries, field) {
    const values = entries
      .map(e => parseFloat(e[field]))
      .filter(v => !isNaN(v));

    return values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  }

  getTopKeys(entries) {
    const keyCounts = {};
    entries.forEach(entry => {
      Object.keys(entry).forEach(key => {
        keyCounts[key] = (keyCounts[key] || 0) + 1;
      });
    });

    return Object.entries(keyCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([key, count]) => ({ key, count }));
  }

  getTopValues(entries) {
    const valueCounts = {};
    entries.forEach(entry => {
      Object.values(entry).forEach(value => {
        if (typeof value === 'string' && value.length < 100) {
          valueCounts[value] = (valueCounts[value] || 0) + 1;
        }
      });
    });

    return Object.entries(valueCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([value, count]) => ({ value, count }));
  }

  getUniqueKeys(entries) {
    const allKeys = new Set();
    entries.forEach(entry => {
      Object.keys(entry).forEach(key => allKeys.add(key));
    });
    return Array.from(allKeys);
  }

  /**
   * Get supported log formats
   */
  async getSupportedFormats() {
    return {
      webServer: [
        {
          id: 'apache',
          name: 'Apache Common/Combined',
          description: 'Standard Apache web server access logs',
          example: '192.168.1.1 - - [10/Oct/2000:13:55:36 -0700] "GET /index.html HTTP/1.1" 200 1234',
          fields: ['ip', 'timestamp', 'method', 'url', 'status', 'size', 'referer', 'user_agent']
        },
        {
          id: 'nginx',
          name: 'Nginx Access Logs',
          description: 'Nginx web server access logs',
          example: '192.168.1.1 - - [10/Oct/2000:13:55:36 -0700] "GET /index.html HTTP/1.0" 200 1234',
          fields: ['ip', 'timestamp', 'method', 'url', 'status', 'size', 'referer', 'user_agent']
        },
        {
          id: 'iis',
          name: 'IIS W3C Extended',
          description: 'Microsoft IIS web server logs',
          example: '2000-10-10 13:55:36 GET /default.htm - 80 - 192.168.1.1 Mozilla/5.0 200 0 0 234',
          fields: ['date', 'time', 'method', 'url', 'ip', 'user_agent', 'status', 'time_taken']
        }
      ],
      application: [
        {
          id: 'python',
          name: 'Python Application Logs',
          description: 'Python application logs with timestamps and levels',
          example: '2023-10-10 13:55:36,123 INFO myapp.module Message content here',
          fields: ['timestamp', 'level', 'logger', 'message']
        },
        {
          id: 'java',
          name: 'Java Application Logs',
          description: 'Java application logs with standard format',
          example: '2023-10-10 13:55:36 [main] INFO com.example.App - Application started',
          fields: ['timestamp', 'thread', 'level', 'logger', 'message']
        },
        {
          id: 'json',
          name: 'JSON Logs',
          description: 'Structured JSON log entries',
          example: '{"timestamp":"2023-10-10T13:55:36Z","level":"info","message":"Request processed"}',
          fields: ['dynamic based on JSON structure']
        }
      ],
      custom: [
        {
          id: 'custom',
          name: 'Custom Format',
          description: 'User-defined log format with custom regex patterns',
          example: 'Define your own pattern using regex',
          fields: ['user-defined']
        }
      ]
    };
  }

  /**
   * Generate sample logs for testing
   */
  async generateSampleLogs(logType, lines = 100) {
    const generators = {
      apache: () => this.generateApacheLogs(lines),
      nginx: () => this.generateNginxLogs(lines),
      iis: () => this.generateIISLogs(lines),
      python: () => this.generatePythonLogs(lines),
      java: () => this.generateJavaLogs(lines),
      json: () => this.generateJSONLogs(lines)
    };

    const generator = generators[logType];
    if (!generator) {
      throw new Error(`Unsupported log type for sample generation: ${logType}`);
    }

    return generator();
  }

  generateApacheLogs(lines) {
    const ips = ['192.168.1.1', '10.0.0.1', '172.16.0.1'];
    const methods = ['GET', 'POST', 'PUT', 'DELETE'];
    const urls = ['/', '/index.html', '/api/users', '/login'];
    const statuses = [200, 404, 500, 301];

    const logs = [];
    for (let i = 0; i < lines; i++) {
      const timestamp = new Date(Date.now() - (lines - i) * 1000);
      const ip = ips[Math.floor(Math.random() * ips.length)];
      const method = methods[Math.floor(Math.random() * methods.length)];
      const url = urls[Math.floor(Math.random() * urls.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const size = Math.floor(Math.random() * 10000);

      const logLine = `${ip} - - [${this.formatApacheTimestamp(timestamp)}] "${method} ${url} HTTP/1.1" ${status} ${size}`;
      logs.push(logLine);
    }

    return logs.join('\n');
  }

  generatePythonLogs(lines) {
    const levels = ['INFO', 'WARNING', 'ERROR', 'DEBUG'];
    const loggers = ['myapp.main', 'myapp.database', 'myapp.api'];
    const messages = [
      'Application started successfully',
      'Database connection established',
      'Processing user request',
      'Error occurred during processing',
      'Request completed successfully'
    ];

    const logs = [];
    for (let i = 0; i < lines; i++) {
      const timestamp = new Date(Date.now() - (lines - i) * 1000);
      const level = levels[Math.floor(Math.random() * levels.length)];
      const logger = loggers[Math.floor(Math.random() * loggers.length)];
      const message = messages[Math.floor(Math.random() * messages.length)];

      const logLine = `${this.formatPythonTimestamp(timestamp)} ${level} ${logger} ${message}`;
      logs.push(logLine);
    }

    return logs.join('\n');
  }

  generateJSONLogs(lines) {
    const levels = ['info', 'warn', 'error', 'debug'];
    const services = ['api', 'database', 'auth', 'cache'];

    const logs = [];
    for (let i = 0; i < lines; i++) {
      const timestamp = new Date(Date.now() - (lines - i) * 1000);
      const level = levels[Math.floor(Math.random() * levels.length)];
      const service = services[Math.floor(Math.random() * services.length)];

      const logEntry = {
        timestamp: timestamp.toISOString(),
        level,
        service,
        message: `${service} operation completed`,
        requestId: `req-${Math.random().toString(36).substr(2, 9)}`,
        duration: Math.floor(Math.random() * 1000)
      };

      logs.push(JSON.stringify(logEntry));
    }

    return logs.join('\n');
  }

  formatApacheTimestamp(date) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hour = date.getHours().toString().padStart(2, '0');
    const minute = date.getMinutes().toString().padStart(2, '0');
    const second = date.getSeconds().toString().padStart(2, '0');

    return `${day}/${month}/${year}:${hour}:${minute}:${second} +0000`;
  }

  formatPythonTimestamp(date) {
    return date.toISOString().replace('T', ' ').replace('Z', '').replace(/\.\d{3}/, ',123');
  }

  /**
   * Analyze log file directly (simplified approach without Fluentd)
   */
  async analyzeLogFile(filePath, logType, options = {}) {
    const startTime = Date.now();
    const { timezone = 'UTC', customPattern, analysisId } = options;

    try {
      this.logger.info(`Starting direct log analysis`, {
        filePath,
        logType,
        analysisId
      });

      // Read and parse the log file
      const entries = await this.parseLogFile(filePath, logType, customPattern);
      
      // Generate basic analysis summary
      const summary = await this.generateSummary(entries, logType);
      
      // Perform advanced analytics if enabled and sufficient data
      let advancedAnalytics = null;
      let mlAnalytics = null;
      
      if (entries.length >= 50) { // Minimum entries for meaningful analytics
        try {
          this.logger.info('Performing advanced analytics', { analysisId, totalEntries: entries.length });
          
          // Run advanced analytics
          advancedAnalytics = await this.advancedAnalytics.performAdvancedAnalytics(entries, logType, {
            analysisId,
            timezone
          });
          
          // Run ML-based analytics for larger datasets
          if (entries.length >= 100) {
            mlAnalytics = {
              anomalyDetection: await this.mlAnalytics.detectAnomalies(entries),
              correlationAnalysis: await this.mlAnalytics.analyzeCorrelations(entries)
            };
          }
          
          this.logger.info('Advanced analytics completed', { 
            analysisId,
            advancedAnalyticsTime: advancedAnalytics?.processingTime,
            mlAnalyticsEnabled: mlAnalytics !== null
          });
          
        } catch (error) {
          this.logger.warn('Advanced analytics failed, continuing with basic analysis', {
            analysisId,
            error: error.message
          });
        }
      }

      // Generate AI insights that synthesize analytics results
      let aiInsights = null;
      try {
        aiInsights = await this.logAI.generateLogAIInsights(entries, logType, {
          analysisId,
          summary,
          advancedAnalytics,
          mlAnalytics
        });
      } catch (error) {
        this.logger.warn('AI insights generation failed', { analysisId, error: error.message });
      }
      
      const processingTime = Date.now() - startTime;

      const result = {
        success: true,
        detectedLogType: logType,
        result: {
          totalEntries: entries.length,
          entries: entries.slice(0, 100), // Return first 100 entries for display
          summary,
          timeRange: this.calculateTimeRange(entries),
          errors: [],
          // Advanced analytics results
          advancedAnalytics,
          mlAnalytics,
          aiInsights
        },
        metadata: {
          processingTime,
          analysisId,
          timezone,
          originalFile: path.basename(filePath),
          analyticsEnabled: {
            advanced: advancedAnalytics !== null,
            machineLearning: mlAnalytics !== null,
            ai: aiInsights !== null
          }
        }
      };

      this.logger.info(`Log analysis completed`, {
        analysisId,
        totalEntries: entries.length,
        processingTime
      });

      return result;

    } catch (error) {
      this.logger.error(`Log analysis failed`, {
        analysisId,
        error: error.message,
        filePath
      });
      throw error;
    }
  }

  /**
   * Parse log file based on log type
   */
  async parseLogFile(filePath, logType, customPattern) {
    const fs = require('fs-extra');
    const readline = require('readline');
    
    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    const entries = [];
    let lineNumber = 0;

    for await (const line of rl) {
      lineNumber++;
      
      if (line.trim().length === 0) continue;

      try {
        const parsedEntry = this.parseLogLine(line, logType, lineNumber, customPattern);
        if (parsedEntry) {
          entries.push(parsedEntry);
        }
      } catch (error) {
        // Log parsing error but continue processing
        this.logger.debug(`Failed to parse line ${lineNumber}: ${error.message}`);
      }
    }

    return entries;
  }

  /**
   * Parse individual log line based on log type
   */
  parseLogLine(line, logType, lineNumber, customPattern) {
    const baseEntry = {
      line_number: lineNumber,
      raw_message: line,
      timestamp: new Date().toISOString()
    };

    switch (logType) {
      case 'python':
        return this.parsePythonLogLine(line, baseEntry);
      case 'java':
        return this.parseJavaLogLine(line, baseEntry);
      case 'apache':
        return this.parseApacheLogLine(line, baseEntry);
      case 'nginx':
        return this.parseNginxLogLine(line, baseEntry);
      case 'json':
        return this.parseJsonLogLine(line, baseEntry);
      case 'custom':
        return this.parseCustomLogLine(line, baseEntry, customPattern);
      default:
        return { ...baseEntry, parsed_message: line };
    }
  }

  /**
   * Parse Python application log line
   */
  parsePythonLogLine(line, baseEntry) {
    // Python log patterns
    const patterns = [
      // Standard Python logging: 2024-01-15 10:30:45,123 INFO myapp.main Application starting
      /^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2},\d{3})\s+(\w+)\s+([^\s]+)\s+(.+)$/,
      // Python warnings: /path/to/file.py:123: UserWarning: message
      /^([^:]+):(\d+):\s*(\w+):\s*(.+)$/,
      // Simple timestamp: 2024-01-15 10:30:45 [INFO] message
      /^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})\s*\[(\w+)\]\s*(.+)$/
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        if (pattern === patterns[0]) {
          // Standard Python logging
          return {
            ...baseEntry,
            parsed_timestamp: match[1],
            parsed_level: match[2],
            parsed_logger: match[3],
            parsed_message: match[4],
            timestamp: new Date(match[1].replace(',', '.')).toISOString()
          };
        } else if (pattern === patterns[1]) {
          // Python warnings
          return {
            ...baseEntry,
            parsed_file: match[1],
            parsed_line: match[2],
            parsed_level: match[3],
            parsed_message: match[4],
            timestamp: new Date().toISOString()
          };
        } else if (pattern === patterns[2]) {
          // Simple timestamp format
          return {
            ...baseEntry,
            parsed_timestamp: match[1],
            parsed_level: match[2],
            parsed_message: match[3],
            timestamp: new Date(match[1]).toISOString()
          };
        }
      }
    }

    // If no pattern matches, return as generic message
    return {
      ...baseEntry,
      parsed_message: line,
      parsed_level: 'UNKNOWN'
    };
  }

  /**
   * Parse other log types (simplified implementations)
   */
  parseJavaLogLine(line, baseEntry) {
    const match = line.match(/^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})\s*\[([^\]]+)\]\s*(\w+)\s+([^\s]+)\s*-\s*(.+)$/);
    if (match) {
      return {
        ...baseEntry,
        parsed_timestamp: match[1],
        parsed_thread: match[2],
        parsed_level: match[3],
        parsed_logger: match[4],
        parsed_message: match[5],
        timestamp: new Date(match[1]).toISOString()
      };
    }
    return { ...baseEntry, parsed_message: line };
  }

  parseApacheLogLine(line, baseEntry) {
    // Enhanced Apache log parsing with multiple fallback patterns
    const patterns = [
      // Pattern 1: Standard Apache Common/Combined format (more flexible)
      // IP - - [timestamp] "method path protocol" status size [referer] [user-agent]
      /^(\S+)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+"([^"]*?)"\s+(\d+)\s+(\d+|-)/,
      
      // Pattern 2: More flexible format handling variations
      /^(\S+)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+"(\S+)\s+([^"]*?)(?:\s+HTTP\/[^"]*)"\s+(\d+)\s+(\d+|-)/,
      
      // Pattern 3: Handle logs without quotes around request
      /^(\S+)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+(\S+)\s+(\S+)\s+(\S+)\s+(\d+)\s+(\d+|-)/,
      
      // Pattern 4: Very flexible pattern for edge cases
      /^(\S+)\s+.*?\[([^\]]+)\]\s+"?([^"]*?)"?\s+(\d+)\s+(\d+|-)/,
      
      // Pattern 5: Handle logs with different spacing
      /^(\S+)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+"([^"]*?)"\s+(\d+)\s+(\S+)/
    ];

    for (let i = 0; i < patterns.length; i++) {
      const match = line.match(patterns[i]);
      if (match) {
        this.logger.debug(`Apache pattern ${i + 1} matched for line: ${line.substring(0, 100)}...`);
        
        let ip, timestamp, request, responseCode, responseSize;
        
        if (i === 0) {
          // Standard format
          [, ip, timestamp, request, responseCode, responseSize] = match;
        } else if (i === 1) {
          // Method + path format
          [, ip, timestamp, method, path, responseCode, responseSize] = match;
          request = `${method} ${path}`;
        } else if (i === 2) {
          // No quotes format
          [, ip, timestamp, method, path, protocol, responseCode, responseSize] = match;
          request = `${method} ${path}`;
        } else if (i === 3) {
          // Very flexible format
          [, ip, timestamp, request, responseCode, responseSize] = match;
        } else {
          // Last fallback
          [, ip, timestamp, request, responseCode, responseSize] = match;
        }

        // Parse the request to extract method and URL
        const requestParts = request.trim().split(/\s+/);
        const method = requestParts[0] || 'GET';
        const url = requestParts[1] || '/';
        
        // Parse timestamp
        let parsedTimestamp;
        try {
          parsedTimestamp = this.parseApacheTimestamp(timestamp);
        } catch (error) {
          this.logger.warn(`Failed to parse timestamp: ${timestamp}, using current time`);
          parsedTimestamp = new Date().toISOString();
        }

        return {
          ...baseEntry,
          parsed_ip: ip,
          parsed_timestamp: timestamp,
          parsed_method: method,
          parsed_url: url,
          parsed_request: request,
          parsed_status: parseInt(responseCode),
          parsed_size: responseSize === '-' ? 0 : parseInt(responseSize) || 0,
          timestamp: parsedTimestamp
        };
      }
    }

    // If no pattern matches, log the line for debugging
    this.logger.debug(`No Apache pattern matched for line: ${line.substring(0, 100)}...`);
    return { ...baseEntry, parsed_message: line };
  }

  /**
   * Parse Apache timestamp format: [dd/MMM/yyyy:HH:mm:ss ±HHMM]
   */
  parseApacheTimestamp(timestamp) {
    // Example: 13/Aug/2025:16:11:17 +0000
    const match = timestamp.match(/(\d{1,2})\/(\w{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2})\s*([-+]\d{4})?/);
    if (!match) {
      // Try alternative formats
      const altMatch = timestamp.match(/(\d{1,2})\/(\w{3})\/(\d{4})\s+(\d{2}):(\d{2}):(\d{2})/);
      if (altMatch) {
        const [, day, monthStr, year, hour, minute, second] = altMatch;
        const monthMap = {
          'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
          'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
        };
        
        const date = new Date(
          parseInt(year),
          monthMap[monthStr] || 0,
          parseInt(day),
          parseInt(hour),
          parseInt(minute),
          parseInt(second)
        );
        
        return date.toISOString();
      }
      
      // If all else fails, try to parse as a standard date
      const fallbackDate = new Date(timestamp);
      if (!isNaN(fallbackDate.getTime())) {
        return fallbackDate.toISOString();
      }
      
      // Return current time as last resort
      this.logger.warn(`Could not parse timestamp: ${timestamp}, using current time`);
      return new Date().toISOString();
    }
    
    const [, day, monthStr, year, hour, minute, second, timezone] = match;
    const monthMap = {
      'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
      'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
    };
    
    const date = new Date(
      parseInt(year),
      monthMap[monthStr] || 0,
      parseInt(day),
      parseInt(hour),
      parseInt(minute),
      parseInt(second)
    );
    
    return date.toISOString();
  }

  parseNginxLogLine(line, baseEntry) {
    // Enhanced Nginx log parsing with multiple patterns
    const patterns = [
      // Pattern 1: Standard Nginx format: $remote_addr - $remote_user [$time_local] "$request" $status $bytes_sent
      /^(\S+)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+"([^"]+)"\s+(\d+)\s+(\d+|-)/,
      
      // Pattern 2: Nginx with referer and user-agent
      /^(\S+)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+"([^"]+)"\s+(\d+)\s+(\d+|-)\s+"([^"]*)"\s+"([^"]*)"/,
      
      // Pattern 3: More flexible Nginx format
      /^(\S+)\s+.*?\[([^\]]+)\]\s+"([^"]*?)"\s+(\d+)\s+(\S+)/,
      
      // Pattern 4: Handle logs without quotes
      /^(\S+)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+(\S+)\s+(\S+)\s+(\d+)\s+(\d+|-)/,
      
      // Pattern 5: Very flexible pattern for edge cases
      /^(\S+)\s+.*?\[([^\]]+)\]\s+"?([^"]*?)"?\s+(\d+)\s+(\S+)/
    ];

    for (let i = 0; i < patterns.length; i++) {
      const match = line.match(patterns[i]);
      if (match) {
        this.logger.debug(`Nginx pattern ${i + 1} matched for line: ${line.substring(0, 100)}...`);
        
        let ip, timestamp, request, responseCode, responseSize, referer, userAgent;
        
        if (i === 0) {
          // Standard format
          [, ip, timestamp, request, responseCode, responseSize] = match;
        } else if (i === 1) {
          // With referer and user-agent
          [, ip, timestamp, request, responseCode, responseSize, referer, userAgent] = match;
        } else if (i === 2) {
          // Flexible format
          [, ip, timestamp, request, responseCode, responseSize] = match;
        } else if (i === 3) {
          // No quotes format
          [, ip, timestamp, method, path, responseCode, responseSize] = match;
          request = `${method} ${path}`;
        } else {
          // Last fallback
          [, ip, timestamp, request, responseCode, responseSize] = match;
        }

        // Parse the request to extract method and URL
        const requestParts = request.trim().split(/\s+/);
        const method = requestParts[0] || 'GET';
        const url = requestParts[1] || '/';
        
        // Parse timestamp (Nginx uses similar format to Apache)
        let parsedTimestamp;
        try {
          parsedTimestamp = this.parseApacheTimestamp(timestamp);
        } catch (error) {
          this.logger.warn(`Failed to parse Nginx timestamp: ${timestamp}, using current time`);
          parsedTimestamp = new Date().toISOString();
        }

        return {
          ...baseEntry,
          parsed_ip: ip,
          parsed_timestamp: timestamp,
          parsed_method: method,
          parsed_url: url,
          parsed_request: request,
          parsed_status: parseInt(responseCode),
          parsed_size: responseSize === '-' ? 0 : parseInt(responseSize) || 0,
          parsed_referer: referer || undefined,
          parsed_user_agent: userAgent || undefined,
          timestamp: parsedTimestamp
        };
      }
    }

    // If no pattern matches, try Apache parsing as fallback
    this.logger.debug(`No Nginx pattern matched, trying Apache parsing as fallback`);
    return this.parseApacheLogLine(line, baseEntry);
  }

  parseJsonLogLine(line, baseEntry) {
    try {
      const parsed = JSON.parse(line);
      return {
        ...baseEntry,
        ...parsed,
        parsed_message: parsed.message || parsed.msg || line
      };
    } catch (error) {
      return { ...baseEntry, parsed_message: line };
    }
  }

  /**
   * Parse Custom log line using provided regex with named groups
   * Supported named groups: timestamp, level, logger, message, ip, url, status, size
   */
  parseCustomLogLine(line, baseEntry, customPattern) {
    if (!customPattern || typeof customPattern !== 'string') {
      return { ...baseEntry, parsed_message: line };
    }
    try {
      let source = customPattern.trim();
      let flags = '';
      const m = source.match(/^\/(.*)\/([gimsuy]*)$/);
      if (m) {
        source = m[1];
        flags = m[2] || '';
      }
      const re = new RegExp(source, flags);
      const match = re.exec(line);
      if (match && match.groups) {
        const groups = match.groups;
        const parsed = { ...baseEntry, parsed_message: groups.message || line };
        for (const key of Object.keys(groups)) {
          parsed[`parsed_${key}`] = groups[key];
        }
        if (groups.timestamp) {
          const ts = new Date(groups.timestamp);
          if (!isNaN(ts.getTime())) parsed.timestamp = ts.toISOString();
        }
        return parsed;
      }
    } catch (e) {
      this.logger.warn('Invalid custom regex pattern; falling back to raw message', { error: e.message });
    }
    return { ...baseEntry, parsed_message: line };
  }

  /**
   * Get analysis result by ID (for caching/retrieval)
   */
  async getAnalysisResult(analysisId) {
    // This would typically retrieve from a database or cache
    // For now, return null (not implemented)
    return null;
  }

  /**
   * Helper methods
   */
  validateLogLine(line, logType) {
    if (!line || line.trim().length === 0) return false;
    
    // Basic validation - if it's not empty, consider it valid for now
    // More sophisticated validation can be added per log type
    return true;
  }

  getValidationRecommendation(validationRate, logType, errors) {
    if (validationRate >= 90) {
      return 'Excellent match for the selected format';
    } else if (validationRate >= 70) {
      return 'Good match, some lines may need attention';
    } else if (validationRate >= 50) {
      return 'Partial match, consider trying a different format';
    } else {
      return 'Poor match, try a different log format or use custom pattern';
    }
  }

  calculateTimeRange(entries) {
    if (!entries || entries.length === 0) {
      return { start: null, end: null, duration: 0 };
    }

    const timestamps = entries
      .map(entry => entry.parsed_timestamp || entry.timestamp)
      .filter(Boolean)
      .map(ts => new Date(ts))
      .filter(date => !isNaN(date.getTime()));

    if (timestamps.length === 0) {
      return { start: null, end: null, duration: 0 };
    }

    const start = new Date(Math.min(...timestamps));
    const end = new Date(Math.max(...timestamps));
    
    return {
      start: start.toISOString(),
      end: end.toISOString(),
      duration: end.getTime() - start.getTime()
    };
  }

  getTopItems(entries, field, limit = 10) {
    const counts = {};
    
    entries.forEach(entry => {
      const value = entry[field];
      if (value) {
        counts[value] = (counts[value] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, limit)
      .map(([item, count]) => ({ item, count }));
  }

  calculateErrorRate(entries) {
    const totalRequests = entries.length;
    const errorRequests = entries.filter(entry => {
      const status = entry.parsed_status || entry.status;
      return status && parseInt(status) >= 400;
    }).length;

    return totalRequests > 0 ? (errorRequests / totalRequests) * 100 : 0;
  }

  calculateAverage(entries, field) {
    const values = entries
      .map(entry => parseFloat(entry[field]))
      .filter(val => !isNaN(val));
    
    return values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
  }
}

module.exports = LogAnalysisService;