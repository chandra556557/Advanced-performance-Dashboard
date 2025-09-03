const winston = require('winston');
const { Worker } = require('worker_threads');
const path = require('path');

class PerformanceOptimizationService {
  constructor() {
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [new winston.transports.Console()]
    });
    
    this.cache = new Map();
    this.cacheExpiry = new Map();
    this.workerPool = [];
    this.maxWorkers = 4;
    this.activeWorkers = 0;
  }

  /**
   * Optimize log analysis performance using various techniques
   */
  async optimizeAnalysis(entries, logType, options = {}) {
    const startTime = Date.now();
    
    try {
      // Check cache first
      const cacheKey = this.generateCacheKey(entries, logType, options);
      const cachedResult = this.getFromCache(cacheKey);
      
      if (cachedResult) {
        this.logger.info('Cache hit for analysis', { 
          cacheKey: cacheKey.substring(0, 20) + '...',
          processingTime: Date.now() - startTime 
        });
        return cachedResult;
      }

      // Determine optimization strategy based on data size
      const optimizationStrategy = this.determineOptimizationStrategy(entries, options);
      
      let result;
      switch (optimizationStrategy) {
        case 'parallel':
          result = await this.parallelProcessing(entries, logType, options);
          break;
        case 'streaming':
          result = await this.streamingProcessing(entries, logType, options);
          break;
        case 'batch':
          result = await this.batchProcessing(entries, logType, options);
          break;
        case 'worker':
          result = await this.workerThreadProcessing(entries, logType, options);
          break;
        default:
          result = await this.standardProcessing(entries, logType, options);
      }

      // Cache the result
      this.setCache(cacheKey, result, 300000); // 5 minutes

      const processingTime = Date.now() - startTime;
      this.logger.info('Analysis optimization completed', {
        strategy: optimizationStrategy,
        entriesCount: entries.length,
        processingTime,
        cacheKey: cacheKey.substring(0, 20) + '...'
      });

      return {
        ...result,
        optimization: {
          strategy: optimizationStrategy,
          processingTime,
          cached: false,
          entriesProcessed: entries.length
        }
      };

    } catch (error) {
      this.logger.error('Analysis optimization failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Determine the best optimization strategy based on data characteristics
   */
  determineOptimizationStrategy(entries, options) {
    const entryCount = entries.length;
    const hasComplexAnalytics = options.enableAdvanced || options.enableML;
    const memoryUsage = process.memoryUsage();
    const availableMemory = memoryUsage.heapTotal - memoryUsage.heapUsed;

    // Strategy decision matrix
    if (entryCount > 10000 && hasComplexAnalytics) {
      return 'worker'; // Use worker threads for heavy computation
    } else if (entryCount > 5000) {
      return 'parallel'; // Parallel processing for medium datasets
    } else if (entryCount > 1000 && availableMemory < 100 * 1024 * 1024) {
      return 'streaming'; // Streaming for memory-constrained environments
    } else if (entryCount > 500) {
      return 'batch'; // Batch processing for moderate datasets
    } else {
      return 'standard'; // Standard processing for small datasets
    }
  }

  /**
   * Parallel processing using Promise.all for independent operations
   */
  async parallelProcessing(entries, logType, options) {
    const chunks = this.chunkArray(entries, Math.ceil(entries.length / 4));
    
    const promises = chunks.map(async (chunk, index) => {
      return {
        chunkIndex: index,
        basicAnalysis: await this.analyzeChunk(chunk, logType),
        anomalies: options.enableAdvanced ? await this.detectAnomaliesInChunk(chunk) : null,
        patterns: options.enableAdvanced ? await this.findPatternsInChunk(chunk) : null
      };
    });

    const chunkResults = await Promise.all(promises);
    return this.mergeChunkResults(chunkResults, entries.length);
  }

  /**
   * Streaming processing for memory efficiency
   */
  async streamingProcessing(entries, logType, options) {
    const batchSize = 100;
    const results = {
      totalEntries: entries.length,
      summary: { levels: {}, components: {}, timeRange: null },
      anomalies: [],
      patterns: [],
      processingBatches: 0
    };

    for (let i = 0; i < entries.length; i += batchSize) {
      const batch = entries.slice(i, i + batchSize);
      const batchResult = await this.processBatch(batch, logType, options);
      
      // Merge results incrementally
      this.mergeBatchResult(results, batchResult);
      results.processingBatches++;

      // Yield control to prevent blocking
      if (i % (batchSize * 10) === 0) {
        await new Promise(resolve => setImmediate(resolve));
      }
    }

    return this.finalizeStreamingResults(results);
  }

  /**
   * Batch processing with optimized memory usage
   */
  async batchProcessing(entries, logType, options) {
    const batchSize = Math.min(500, Math.ceil(entries.length / 8));
    const batches = this.chunkArray(entries, batchSize);
    const results = [];

    for (const batch of batches) {
      const batchResult = await this.processBatch(batch, logType, options);
      results.push(batchResult);
      
      // Garbage collection hint
      if (global.gc) {
        global.gc();
      }
    }

    return this.aggregateBatchResults(results, entries.length);
  }

  /**
   * Worker thread processing for CPU-intensive tasks
   */
  async workerThreadProcessing(entries, logType, options) {
    const numWorkers = Math.min(this.maxWorkers, Math.ceil(entries.length / 2500));
    const chunks = this.chunkArray(entries, Math.ceil(entries.length / numWorkers));
    
    const workerPromises = chunks.map((chunk, index) => 
      this.processWithWorker(chunk, logType, options, index)
    );

    const workerResults = await Promise.all(workerPromises);
    return this.mergeWorkerResults(workerResults, entries.length);
  }

  /**
   * Standard processing for small datasets
   */
  async standardProcessing(entries, logType, options) {
    return {
      totalEntries: entries.length,
      summary: await this.generateBasicSummary(entries, logType),
      anomalies: options.enableAdvanced ? await this.detectAnomalies(entries) : [],
      patterns: options.enableAdvanced ? await this.findPatterns(entries) : [],
      correlations: options.enableML ? await this.analyzeCorrelations(entries) : null
    };
  }

  /**
   * Process chunk with worker thread
   */
  async processWithWorker(chunk, logType, options, workerId) {
    return new Promise((resolve, reject) => {
      const workerPath = path.join(__dirname, 'workers', 'analysisWorker.js');
      const worker = new Worker(workerPath, {
        workerData: { chunk, logType, options, workerId }
      });

      const timeout = setTimeout(() => {
        worker.terminate();
        reject(new Error(`Worker ${workerId} timeout`));
      }, 30000); // 30 second timeout

      worker.on('message', (result) => {
        clearTimeout(timeout);
        resolve(result);
      });

      worker.on('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });

      worker.on('exit', (code) => {
        clearTimeout(timeout);
        if (code !== 0) {
          reject(new Error(`Worker ${workerId} exited with code ${code}`));
        }
      });
    });
  }

  /**
   * Cache management
   */
  generateCacheKey(entries, logType, options) {
    const dataHash = this.hashData(entries.slice(0, 10)); // Hash first 10 entries
    const optionsHash = this.hashData(options);
    return `${logType}_${dataHash}_${optionsHash}_${entries.length}`;
  }

  hashData(data) {
    return require('crypto')
      .createHash('md5')
      .update(JSON.stringify(data))
      .digest('hex')
      .substring(0, 8);
  }

  getFromCache(key) {
    if (this.cache.has(key)) {
      const expiry = this.cacheExpiry.get(key);
      if (expiry && Date.now() < expiry) {
        return { ...this.cache.get(key), cached: true };
      } else {
        this.cache.delete(key);
        this.cacheExpiry.delete(key);
      }
    }
    return null;
  }

  setCache(key, value, ttl) {
    this.cache.set(key, value);
    this.cacheExpiry.set(key, Date.now() + ttl);
    
    // Cleanup old cache entries
    if (this.cache.size > 100) {
      this.cleanupCache();
    }
  }

  cleanupCache() {
    const now = Date.now();
    for (const [key, expiry] of this.cacheExpiry.entries()) {
      if (expiry < now) {
        this.cache.delete(key);
        this.cacheExpiry.delete(key);
      }
    }
  }

  /**
   * Utility methods
   */
  chunkArray(array, chunkSize) {
    const chunks = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  }

  async analyzeChunk(chunk, logType) {
    // Basic analysis for a chunk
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

  async detectAnomaliesInChunk(chunk) {
    // Simplified anomaly detection for chunk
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

  async findPatternsInChunk(chunk) {
    // Simplified pattern detection for chunk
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

  mergeChunkResults(chunkResults, totalEntries) {
    const merged = {
      totalEntries,
      summary: { levels: {}, components: [], timeRange: { start: null, end: null } },
      anomalies: [],
      patterns: []
    };

    chunkResults.forEach(result => {
      // Merge levels
      Object.entries(result.basicAnalysis.levels).forEach(([level, count]) => {
        merged.summary.levels[level] = (merged.summary.levels[level] || 0) + count;
      });

      // Merge components
      result.basicAnalysis.components.forEach(component => {
        if (!merged.summary.components.includes(component)) {
          merged.summary.components.push(component);
        }
      });

      // Update time range
      const timeRange = result.basicAnalysis.timeRange;
      if (!merged.summary.timeRange.start || timeRange.start < merged.summary.timeRange.start) {
        merged.summary.timeRange.start = timeRange.start;
      }
      if (!merged.summary.timeRange.end || timeRange.end > merged.summary.timeRange.end) {
        merged.summary.timeRange.end = timeRange.end;
      }

      // Merge anomalies and patterns
      if (result.anomalies) merged.anomalies.push(...result.anomalies);
      if (result.patterns) merged.patterns.push(...result.patterns);
    });

    return merged;
  }

  async processBatch(batch, logType, options) {
    return {
      basicAnalysis: await this.analyzeChunk(batch, logType),
      anomalies: options.enableAdvanced ? await this.detectAnomaliesInChunk(batch) : [],
      patterns: options.enableAdvanced ? await this.findPatternsInChunk(batch) : []
    };
  }

  mergeBatchResult(results, batchResult) {
    // Merge batch result into accumulated results
    const basic = batchResult.basicAnalysis;
    
    // Merge levels
    Object.entries(basic.levels).forEach(([level, count]) => {
      results.summary.levels[level] = (results.summary.levels[level] || 0) + count;
    });

    // Merge components
    basic.components.forEach(component => {
      results.summary.components[component] = (results.summary.components[component] || 0) + 1;
    });

    // Update time range
    if (!results.summary.timeRange || basic.timeRange.start < results.summary.timeRange.start) {
      results.summary.timeRange = basic.timeRange.start;
    }

    // Add anomalies and patterns
    results.anomalies.push(...batchResult.anomalies);
    results.patterns.push(...batchResult.patterns);
  }

  finalizeStreamingResults(results) {
    // Convert component counts to array
    results.summary.components = Object.keys(results.summary.components);
    
    // Deduplicate and sort patterns
    const patternMap = new Map();
    results.patterns.forEach(pattern => {
      const key = pattern.pattern;
      if (patternMap.has(key)) {
        patternMap.get(key).frequency += pattern.frequency;
      } else {
        patternMap.set(key, pattern);
      }
    });
    
    results.patterns = Array.from(patternMap.values())
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 10);

    return results;
  }

  aggregateBatchResults(results, totalEntries) {
    return this.mergeChunkResults(results, totalEntries);
  }

  mergeWorkerResults(workerResults, totalEntries) {
    return this.mergeChunkResults(workerResults, totalEntries);
  }

  // Placeholder methods for basic analysis
  async generateBasicSummary(entries, logType) {
    return this.analyzeChunk(entries, logType);
  }

  async detectAnomalies(entries) {
    return this.detectAnomaliesInChunk(entries);
  }

  async findPatterns(entries) {
    return this.findPatternsInChunk(entries);
  }

  async analyzeCorrelations(entries) {
    // Simplified correlation analysis
    return {
      correlations: [],
      message: 'Correlation analysis requires larger dataset'
    };
  }

  /**
   * Performance monitoring
   */
  getPerformanceMetrics() {
    const memUsage = process.memoryUsage();
    return {
      memory: {
        used: Math.round(memUsage.heapUsed / 1024 / 1024) + ' MB',
        total: Math.round(memUsage.heapTotal / 1024 / 1024) + ' MB',
        external: Math.round(memUsage.external / 1024 / 1024) + ' MB'
      },
      cache: {
        size: this.cache.size,
        hitRate: this.calculateCacheHitRate()
      },
      workers: {
        active: this.activeWorkers,
        max: this.maxWorkers
      }
    };
  }

  calculateCacheHitRate() {
    // This would need to be tracked over time
    return 'N/A';
  }

  /**
   * Cleanup resources
   */
  cleanup() {
    this.cache.clear();
    this.cacheExpiry.clear();
    
    // Terminate any active workers
    this.workerPool.forEach(worker => {
      if (worker && !worker.terminated) {
        worker.terminate();
      }
    });
    this.workerPool = [];
  }
}

module.exports = PerformanceOptimizationService;const winston = require('winston');
const { Worker } = require('worker_threads');
const path = require('path');

class PerformanceOptimizationService {
  constructor() {
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [new winston.transports.Console()]
    });
    
    this.cache = new Map();
    this.cacheExpiry = new Map();
    this.workerPool = [];
    this.maxWorkers = 4;
    this.activeWorkers = 0;
  }

  /**
   * Optimize log analysis performance using various techniques
   */
  async optimizeAnalysis(entries, logType, options = {}) {
    const startTime = Date.now();
    
    try {
      // Check cache first
      const cacheKey = this.generateCacheKey(entries, logType, options);
      const cachedResult = this.getFromCache(cacheKey);
      
      if (cachedResult) {
        this.logger.info('Cache hit for analysis', { 
          cacheKey: cacheKey.substring(0, 20) + '...',
          processingTime: Date.now() - startTime 
        });
        return cachedResult;
      }

      // Determine optimization strategy based on data size
      const optimizationStrategy = this.determineOptimizationStrategy(entries, options);
      
      let result;
      switch (optimizationStrategy) {
        case 'parallel':
          result = await this.parallelProcessing(entries, logType, options);
          break;
        case 'streaming':
          result = await this.streamingProcessing(entries, logType, options);
          break;
        case 'batch':
          result = await this.batchProcessing(entries, logType, options);
          break;
        case 'worker':
          result = await this.workerThreadProcessing(entries, logType, options);
          break;
        default:
          result = await this.standardProcessing(entries, logType, options);
      }

      // Cache the result
      this.setCache(cacheKey, result, 300000); // 5 minutes

      const processingTime = Date.now() - startTime;
      this.logger.info('Analysis optimization completed', {
        strategy: optimizationStrategy,
        entriesCount: entries.length,
        processingTime,
        cacheKey: cacheKey.substring(0, 20) + '...'
      });

      return {
        ...result,
        optimization: {
          strategy: optimizationStrategy,
          processingTime,
          cached: false,
          entriesProcessed: entries.length
        }
      };

    } catch (error) {
      this.logger.error('Analysis optimization failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Determine the best optimization strategy based on data characteristics
   */
  determineOptimizationStrategy(entries, options) {
    const entryCount = entries.length;
    const hasComplexAnalytics = options.enableAdvanced || options.enableML;
    const memoryUsage = process.memoryUsage();
    const availableMemory = memoryUsage.heapTotal - memoryUsage.heapUsed;

    // Strategy decision matrix
    if (entryCount > 10000 && hasComplexAnalytics) {
      return 'worker'; // Use worker threads for heavy computation
    } else if (entryCount > 5000) {
      return 'parallel'; // Parallel processing for medium datasets
    } else if (entryCount > 1000 && availableMemory < 100 * 1024 * 1024) {
      return 'streaming'; // Streaming for memory-constrained environments
    } else if (entryCount > 500) {
      return 'batch'; // Batch processing for moderate datasets
    } else {
      return 'standard'; // Standard processing for small datasets
    }
  }

  /**
   * Parallel processing using Promise.all for independent operations
   */
  async parallelProcessing(entries, logType, options) {
    const chunks = this.chunkArray(entries, Math.ceil(entries.length / 4));
    
    const promises = chunks.map(async (chunk, index) => {
      return {
        chunkIndex: index,
        basicAnalysis: await this.analyzeChunk(chunk, logType),
        anomalies: options.enableAdvanced ? await this.detectAnomaliesInChunk(chunk) : null,
        patterns: options.enableAdvanced ? await this.findPatternsInChunk(chunk) : null
      };
    });

    const chunkResults = await Promise.all(promises);
    return this.mergeChunkResults(chunkResults, entries.length);
  }

  /**
   * Streaming processing for memory efficiency
   */
  async streamingProcessing(entries, logType, options) {
    const batchSize = 100;
    const results = {
      totalEntries: entries.length,
      summary: { levels: {}, components: {}, timeRange: null },
      anomalies: [],
      patterns: [],
      processingBatches: 0
    };

    for (let i = 0; i < entries.length; i += batchSize) {
      const batch = entries.slice(i, i + batchSize);
      const batchResult = await this.processBatch(batch, logType, options);
      
      // Merge results incrementally
      this.mergeBatchResult(results, batchResult);
      results.processingBatches++;

      // Yield control to prevent blocking
      if (i % (batchSize * 10) === 0) {
        await new Promise(resolve => setImmediate(resolve));
      }
    }

    return this.finalizeStreamingResults(results);
  }

  /**
   * Batch processing with optimized memory usage
   */
  async batchProcessing(entries, logType, options) {
    const batchSize = Math.min(500, Math.ceil(entries.length / 8));
    const batches = this.chunkArray(entries, batchSize);
    const results = [];

    for (const batch of batches) {
      const batchResult = await this.processBatch(batch, logType, options);
      results.push(batchResult);
      
      // Garbage collection hint
      if (global.gc) {
        global.gc();
      }
    }

    return this.aggregateBatchResults(results, entries.length);
  }

  /**
   * Worker thread processing for CPU-intensive tasks
   */
  async workerThreadProcessing(entries, logType, options) {
    const numWorkers = Math.min(this.maxWorkers, Math.ceil(entries.length / 2500));
    const chunks = this.chunkArray(entries, Math.ceil(entries.length / numWorkers));
    
    const workerPromises = chunks.map((chunk, index) => 
      this.processWithWorker(chunk, logType, options, index)
    );

    const workerResults = await Promise.all(workerPromises);
    return this.mergeWorkerResults(workerResults, entries.length);
  }

  /**
   * Standard processing for small datasets
   */
  async standardProcessing(entries, logType, options) {
    return {
      totalEntries: entries.length,
      summary: await this.generateBasicSummary(entries, logType),
      anomalies: options.enableAdvanced ? await this.detectAnomalies(entries) : [],
      patterns: options.enableAdvanced ? await this.findPatterns(entries) : [],
      correlations: options.enableML ? await this.analyzeCorrelations(entries) : null
    };
  }

  /**
   * Process chunk with worker thread
   */
  async processWithWorker(chunk, logType, options, workerId) {
    return new Promise((resolve, reject) => {
      const workerPath = path.join(__dirname, 'workers', 'analysisWorker.js');
      const worker = new Worker(workerPath, {
        workerData: { chunk, logType, options, workerId }
      });

      const timeout = setTimeout(() => {
        worker.terminate();
        reject(new Error(`Worker ${workerId} timeout`));
      }, 30000); // 30 second timeout

      worker.on('message', (result) => {
        clearTimeout(timeout);
        resolve(result);
      });

      worker.on('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });

      worker.on('exit', (code) => {
        clearTimeout(timeout);
        if (code !== 0) {
          reject(new Error(`Worker ${workerId} exited with code ${code}`));
        }
      });
    });
  }

  /**
   * Cache management
   */
  generateCacheKey(entries, logType, options) {
    const dataHash = this.hashData(entries.slice(0, 10)); // Hash first 10 entries
    const optionsHash = this.hashData(options);
    return `${logType}_${dataHash}_${optionsHash}_${entries.length}`;
  }

  hashData(data) {
    return require('crypto')
      .createHash('md5')
      .update(JSON.stringify(data))
      .digest('hex')
      .substring(0, 8);
  }

  getFromCache(key) {
    if (this.cache.has(key)) {
      const expiry = this.cacheExpiry.get(key);
      if (expiry && Date.now() < expiry) {
        return { ...this.cache.get(key), cached: true };
      } else {
        this.cache.delete(key);
        this.cacheExpiry.delete(key);
      }
    }
    return null;
  }

  setCache(key, value, ttl) {
    this.cache.set(key, value);
    this.cacheExpiry.set(key, Date.now() + ttl);
    
    // Cleanup old cache entries
    if (this.cache.size > 100) {
      this.cleanupCache();
    }
  }

  cleanupCache() {
    const now = Date.now();
    for (const [key, expiry] of this.cacheExpiry.entries()) {
      if (expiry < now) {
        this.cache.delete(key);
        this.cacheExpiry.delete(key);
      }
    }
  }

  /**
   * Utility methods
   */
  chunkArray(array, chunkSize) {
    const chunks = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  }

  async analyzeChunk(chunk, logType) {
    // Basic analysis for a chunk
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

  async detectAnomaliesInChunk(chunk) {
    // Simplified anomaly detection for chunk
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

  async findPatternsInChunk(chunk) {
    // Simplified pattern detection for chunk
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

  mergeChunkResults(chunkResults, totalEntries) {
    const merged = {
      totalEntries,
      summary: { levels: {}, components: [], timeRange: { start: null, end: null } },
      anomalies: [],
      patterns: []
    };

    chunkResults.forEach(result => {
      // Merge levels
      Object.entries(result.basicAnalysis.levels).forEach(([level, count]) => {
        merged.summary.levels[level] = (merged.summary.levels[level] || 0) + count;
      });

      // Merge components
      result.basicAnalysis.components.forEach(component => {
        if (!merged.summary.components.includes(component)) {
          merged.summary.components.push(component);
        }
      });

      // Update time range
      const timeRange = result.basicAnalysis.timeRange;
      if (!merged.summary.timeRange.start || timeRange.start < merged.summary.timeRange.start) {
        merged.summary.timeRange.start = timeRange.start;
      }
      if (!merged.summary.timeRange.end || timeRange.end > merged.summary.timeRange.end) {
        merged.summary.timeRange.end = timeRange.end;
      }

      // Merge anomalies and patterns
      if (result.anomalies) merged.anomalies.push(...result.anomalies);
      if (result.patterns) merged.patterns.push(...result.patterns);
    });

    return merged;
  }

  async processBatch(batch, logType, options) {
    return {
      basicAnalysis: await this.analyzeChunk(batch, logType),
      anomalies: options.enableAdvanced ? await this.detectAnomaliesInChunk(batch) : [],
      patterns: options.enableAdvanced ? await this.findPatternsInChunk(batch) : []
    };
  }

  mergeBatchResult(results, batchResult) {
    // Merge batch result into accumulated results
    const basic = batchResult.basicAnalysis;
    
    // Merge levels
    Object.entries(basic.levels).forEach(([level, count]) => {
      results.summary.levels[level] = (results.summary.levels[level] || 0) + count;
    });

    // Merge components
    basic.components.forEach(component => {
      results.summary.components[component] = (results.summary.components[component] || 0) + 1;
    });

    // Update time range
    if (!results.summary.timeRange || basic.timeRange.start < results.summary.timeRange.start) {
      results.summary.timeRange = basic.timeRange.start;
    }

    // Add anomalies and patterns
    results.anomalies.push(...batchResult.anomalies);
    results.patterns.push(...batchResult.patterns);
  }

  finalizeStreamingResults(results) {
    // Convert component counts to array
    results.summary.components = Object.keys(results.summary.components);
    
    // Deduplicate and sort patterns
    const patternMap = new Map();
    results.patterns.forEach(pattern => {
      const key = pattern.pattern;
      if (patternMap.has(key)) {
        patternMap.get(key).frequency += pattern.frequency;
      } else {
        patternMap.set(key, pattern);
      }
    });
    
    results.patterns = Array.from(patternMap.values())
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 10);

    return results;
  }

  aggregateBatchResults(results, totalEntries) {
    return this.mergeChunkResults(results, totalEntries);
  }

  mergeWorkerResults(workerResults, totalEntries) {
    return this.mergeChunkResults(workerResults, totalEntries);
  }

  // Placeholder methods for basic analysis
  async generateBasicSummary(entries, logType) {
    return this.analyzeChunk(entries, logType);
  }

  async detectAnomalies(entries) {
    return this.detectAnomaliesInChunk(entries);
  }

  async findPatterns(entries) {
    return this.findPatternsInChunk(entries);
  }

  async analyzeCorrelations(entries) {
    // Simplified correlation analysis
    return {
      correlations: [],
      message: 'Correlation analysis requires larger dataset'
    };
  }

  /**
   * Performance monitoring
   */
  getPerformanceMetrics() {
    const memUsage = process.memoryUsage();
    return {
      memory: {
        used: Math.round(memUsage.heapUsed / 1024 / 1024) + ' MB',
        total: Math.round(memUsage.heapTotal / 1024 / 1024) + ' MB',
        external: Math.round(memUsage.external / 1024 / 1024) + ' MB'
      },
      cache: {
        size: this.cache.size,
        hitRate: this.calculateCacheHitRate()
      },
      workers: {
        active: this.activeWorkers,
        max: this.maxWorkers
      }
    };
  }

  calculateCacheHitRate() {
    // This would need to be tracked over time
    return 'N/A';
  }

  /**
   * Cleanup resources
   */
  cleanup() {
    this.cache.clear();
    this.cacheExpiry.clear();
    
    // Terminate any active workers
    this.workerPool.forEach(worker => {
      if (worker && !worker.terminated) {
        worker.terminate();
      }
    });
    this.workerPool = [];
  }
}

module.exports = PerformanceOptimizationService;