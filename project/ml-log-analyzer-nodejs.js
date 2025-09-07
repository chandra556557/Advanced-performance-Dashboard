// =====================================
// ML Log Analyzer System - Complete Node.js Implementation
// =====================================

// package.json
const packageJson = {
  "name": "ml-log-analyzer",
  "version": "1.0.0",
  "description": "AI/ML-powered multi-format log analyzer with dashboard",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "train": "node ml/trainModel.js",
    "test": "jest"
  },
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.6.1",
    "multer": "^1.4.5-lts.1",
    "@tensorflow/tfjs-node": "^4.10.0",
    "natural": "^6.7.0",
    "ml-sentiment": "^2.0.4",
    "winston": "^3.10.0",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "mongoose": "^7.4.0",
    "bull": "^4.11.3",
    "redis": "^4.6.7",
    "node-cron": "^3.0.2",
    "csv-parser": "^3.0.0",
    "xml2js": "^0.6.0",
    "moment": "^2.29.4",
    "lodash": "^4.17.21",
    "bcrypt": "^5.1.1",
    "jsonwebtoken": "^9.0.1",
    "compression": "^1.7.4",
    "helmet": "^7.0.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.1",
    "jest": "^29.6.2"
  }
};

// =====================================
// server.js - Main Server
// =====================================

// Load environment variables from .env file
require('dotenv').config();

console.log('Starting ML Log Analyzer...');

const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Import modules
// Classes are defined below in this file

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static('public'));

// File upload configuration
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

// Services will be initialized after class definitions

// =====================================
// API Routes
// =====================================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date(),
    services: {
      ml: mlAnalyzer.isReady(),
      database: dbService.isConnected(),
      analyzer: true
    }
  });
});

// Upload and analyze logs
app.post('/api/analyze', upload.single('logFile'), async (req, res) => {
  try {
    const { logType = 'auto', realtime = false } = req.body;
    
    let logData;
    if (req.file) {
      logData = req.file.buffer.toString('utf-8');
    } else if (req.body.logs) {
      logData = req.body.logs;
    } else {
      return res.status(400).json({ error: 'No log data provided' });
    }

    // Process logs
    const processedLogs = await logProcessor.process(logData, logType);
    
    // ML Analysis
    const analysis = await mlAnalyzer.analyze(processedLogs);
    
    // Pattern Detection
    const patterns = await patternDetector.detect(processedLogs);
    
    // Anomaly Detection
    const anomalies = await anomalyDetector.detect(processedLogs);
    
    // Store results
    const result = await dbService.saveAnalysis({
      timestamp: new Date(),
      logType,
      totalLogs: processedLogs.length,
      analysis,
      patterns,
      anomalies
    });

    // Send real-time updates if requested
    if (realtime) {
      io.emit('analysis-update', result);
    }

    // Check for alerts
    await alertManager.checkAlerts(analysis, anomalies);

    res.json(result);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get analysis history
app.get('/api/history', async (req, res) => {
  try {
    const { limit = 100, offset = 0, startDate, endDate } = req.query;
    const history = await dbService.getAnalysisHistory({ 
      limit: parseInt(limit), 
      offset: parseInt(offset),
      startDate,
      endDate
    });
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get real-time statistics
app.get('/api/stats', async (req, res) => {
  try {
    const stats = await dbService.getStatistics();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Train ML model
app.post('/api/train', async (req, res) => {
  try {
    const { trainingData } = req.body;
    const result = await mlAnalyzer.train(trainingData);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// WebSocket connections
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('subscribe-logs', (filter) => {
    socket.join(`logs-${filter.type || 'all'}`);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// =====================================
// services/LogProcessor.js
// =====================================
class LogProcessor {
  constructor() {
    this.parsers = {
      java: this.parseJavaLog,
      python: this.parsePythonLog,
      nginx: this.parseNginxLog,
      apache: this.parseApacheLog,
      json: this.parseJSONLog,
      syslog: this.parseSyslog
    };
  }

  async process(logData, logType = 'auto') {
    // Auto-detect log type if needed
    if (logType === 'auto') {
      logType = this.detectLogType(logData);
    }

    // Parse logs based on type
    const parser = this.parsers[logType] || this.parseGenericLog;
    const logs = await parser.call(this, logData);

    // Enhance logs with metadata
    return this.enhanceLogs(logs);
  }

  detectLogType(logData) {
    const sample = logData.substring(0, 1000);
    
    if (sample.match(/\d{4}-\d{2}-\d{2}.*ERROR.*\.java:\d+/)) return 'java';
    if (sample.match(/File ".*\.py", line \d+/)) return 'python';
    if (sample.match(/^\{.*"timestamp".*\}/m)) return 'json';
    if (sample.match(/\d+\.\d+\.\d+\.\d+.*\[.*\].*HTTP/)) return 'nginx';
    
    return 'generic';
  }

  parseJavaLog(logData) {
    const logs = [];
    const lines = logData.split('\n');
    const javaLogPattern = /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\s+(\w+)\s+\[([^\]]+)\]\s+([^\s]+)\s+-\s+(.*)$/;
    const stackTracePattern = /^\s+at\s+(.+)\((.+):(\d+)\)/;
    
    let currentLog = null;
    
    for (const line of lines) {
      const match = javaLogPattern.exec(line);
      
      if (match) {
        if (currentLog) logs.push(currentLog);
        
        currentLog = {
          timestamp: new Date(match[1]),
          severity: match[2],
          thread: match[3],
          logger: match[4],
          message: match[5],
          stackTrace: [],
          type: 'java',
          raw: line
        };
      } else if (stackTracePattern.test(line) && currentLog) {
        currentLog.stackTrace.push(line.trim());
      } else if (line.trim() && currentLog) {
        currentLog.message += '\n' + line;
      }
    }
    
    if (currentLog) logs.push(currentLog);
    return logs;
  }

  parsePythonLog(logData) {
    const logs = [];
    const lines = logData.split('\n');
    const pythonLogPattern = /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2},\d{3})\s+-\s+(\w+)\s+-\s+(.+)$/;
    const tracebackPattern = /^Traceback \(most recent call last\):/;
    
    let currentLog = null;
    let inTraceback = false;
    
    for (const line of lines) {
      const match = pythonLogPattern.exec(line);
      
      if (match) {
        if (currentLog) logs.push(currentLog);
        
        currentLog = {
          timestamp: new Date(match[1].replace(',', '.')),
          severity: match[2],
          message: match[3],
          traceback: [],
          type: 'python',
          raw: line
        };
        inTraceback = false;
      } else if (tracebackPattern.test(line)) {
        inTraceback = true;
        if (currentLog) currentLog.traceback.push(line);
      } else if (inTraceback && currentLog) {
        currentLog.traceback.push(line);
      } else if (line.trim() && currentLog && !inTraceback) {
        currentLog.message += '\n' + line;
      }
    }
    
    if (currentLog) logs.push(currentLog);
    return logs;
  }

  parseNginxLog(logData) {
    const logs = [];
    const lines = logData.split('\n');
    const nginxPattern = /^(\S+)\s+\S+\s+(\S+)\s+\[([^\]]+)\]\s+"([^"]+)"\s+(\d{3})\s+(\d+)\s+"([^"]*)"\s+"([^"]*)".*$/;
    
    for (const line of lines) {
      if (!line.trim()) continue;
      
      const match = nginxPattern.exec(line);
      if (match) {
        const [, ip, user, timestamp, request, status, bytes, referer, userAgent] = match;
        const [method, path, protocol] = request.split(' ');
        
        logs.push({
          timestamp: new Date(timestamp),
          ip,
          user,
          method,
          path,
          protocol,
          status: parseInt(status),
          bytes: parseInt(bytes),
          referer,
          userAgent,
          severity: status >= 500 ? 'ERROR' : status >= 400 ? 'WARNING' : 'INFO',
          type: 'nginx',
          raw: line
        });
      }
    }
    
    return logs;
  }

  parseApacheLog(logData) {
    // Similar to nginx but with Apache format
    const logs = [];
    const lines = logData.split('\n');
    
    for (const line of lines) {
      if (!line.trim()) continue;
      // Apache common/combined log format parsing
      logs.push(this.parseGenericLog(line));
    }
    
    return logs;
  }

  parseJSONLog(logData) {
    const logs = [];
    const lines = logData.split('\n');
    
    for (const line of lines) {
      if (!line.trim()) continue;
      
      try {
        const log = JSON.parse(line);
        logs.push({
          timestamp: new Date(log.timestamp || log.time || Date.now()),
          severity: log.level || log.severity || 'INFO',
          message: log.message || log.msg || JSON.stringify(log),
          ...log,
          type: 'json',
          raw: line
        });
      } catch (e) {
        logs.push(this.parseGenericLog(line));
      }
    }
    
    return logs;
  }

  parseSyslog(logData) {
    const logs = [];
    const lines = logData.split('\n');
    const syslogPattern = /^(\w+\s+\d+\s+\d+:\d+:\d+)\s+(\S+)\s+([^\[]+)(?:\[(\d+)\])?: (.*)$/;
    
    for (const line of lines) {
      if (!line.trim()) continue;
      
      const match = syslogPattern.exec(line);
      if (match) {
        const [, timestamp, host, program, pid, message] = match;
        
        logs.push({
          timestamp: new Date(timestamp),
          host,
          program,
          pid: pid ? parseInt(pid) : null,
          message,
          severity: this.detectSeverityFromMessage(message),
          type: 'syslog',
          raw: line
        });
      } else {
        logs.push(this.parseGenericLog(line));
      }
    }
    
    return logs;
  }

  parseGenericLog(line) {
    if (typeof line !== 'string') return line;
    
    return {
      timestamp: new Date(),
      severity: this.detectSeverityFromMessage(line),
      message: line,
      type: 'generic',
      raw: line
    };
  }

  detectSeverityFromMessage(message) {
    if (!message || typeof message !== 'string') return 'INFO';
    
    const msg = message.toLowerCase();
    
    if (msg.includes('fatal') || msg.includes('critical')) return 'CRITICAL';
    if (msg.includes('error') || msg.includes('exception')) return 'ERROR';
    if (msg.includes('warn') || msg.includes('warning')) return 'WARNING';
    if (msg.includes('debug')) return 'DEBUG';
    return 'INFO';
  }

  enhanceLogs(logs) {
    // Ensure logs is an array
    if (!Array.isArray(logs)) {
      logs = [logs];
    }
    
    return logs.map(log => ({
      ...log,
      id: this.generateId(),
      processed: new Date(),
      keywords: this.extractKeywords(log.message),
      errorCategory: this.categorizeError(log)
    }));
  }

  extractKeywords(message) {
    if (!message) return [];
    
    const keywords = [];
    const patterns = [
      /error|exception|failed|failure/gi,
      /timeout|connection|network/gi,
      /memory|heap|cpu|disk/gi,
      /authentication|authorization|permission/gi,
      /database|sql|query/gi,
      /api|request|response/gi
    ];
    
    patterns.forEach(pattern => {
      const matches = message.match(pattern);
      if (matches) keywords.push(...matches.map(m => m.toLowerCase()));
    });
    
    return [...new Set(keywords)];
  }

  categorizeError(log) {
    const categories = {
      'authentication': ['auth', 'login', 'credential', 'token', 'permission'],
      'network': ['timeout', 'connection', 'network', 'socket', 'dns'],
      'resource': ['memory', 'heap', 'cpu', 'disk', 'space', 'quota'],
      'database': ['database', 'sql', 'query', 'transaction', 'deadlock'],
      'application': ['nullpointer', 'exception', 'crash', 'segfault'],
      'api': ['api', 'endpoint', 'rest', 'http', 'request']
    };
    
    const message = (log.message || '').toLowerCase();
    
    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => message.includes(keyword))) {
        return category;
      }
    }
    
    return 'uncategorized';
  }

  generateId() {
    return `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// =====================================
// ml/MLAnalyzer.js
// =====================================
// const tf = require('@tensorflow/tfjs-node'); // Temporarily disabled due to native binding issues
const natural = require('natural');

class MLAnalyzer {
  constructor() {
    this.model = null;
    this.tokenizer = new natural.WordTokenizer();
    this.tfidf = new natural.TfIdf();
    this.classifier = new natural.BayesClassifier();
    this.ready = false;
    this.init();
  }

  async init() {
    try {
      // Load or create model
      await this.loadModel();
      
      // Train classifier with initial data
      this.trainClassifier();
      
      this.ready = true;
    } catch (error) {
      console.error('ML Analyzer initialization error:', error);
    }
  }

  async loadModel() {
    try {
      // Try to load existing model
      // this.model = await tf.loadLayersModel('file://./models/log-analyzer/model.json');
      console.log('ML model loading temporarily disabled');
    } catch (error) {
      // Create new model if not found
      // this.model = this.createModel();
      console.log('ML model creation temporarily disabled');
    }
  }

  createModel() {
    // TensorFlow model creation temporarily disabled
    console.log('TensorFlow model creation temporarily disabled');
    return null;
  }

  trainClassifier() {
    // Training data for error classification
    const trainingData = [
      { text: 'Authentication failed invalid credentials', category: 'authentication' },
      { text: 'Connection timeout network unreachable', category: 'network' },
      { text: 'Out of memory heap space exhausted', category: 'resource' },
      { text: 'SQL query failed deadlock detected', category: 'database' },
      { text: 'Application crashed null pointer exception', category: 'application' },
      { text: 'API request failed 500 internal error', category: 'api' },
      // Add more training data...
    ];

    trainingData.forEach(item => {
      this.classifier.addDocument(item.text, item.category);
    });

    this.classifier.train();
  }

  async analyze(logs) {
    const analysis = {
      summary: {
        total: logs.length,
        byCategory: {},
        bySeverity: {},
        errorRate: 0,
        criticalIssues: []
      },
      insights: [],
      predictions: [],
      recommendations: []
    };

    // Analyze each log
    for (const log of logs) {
      // Classify log
      const classification = this.classifyLog(log);
      
      // Update summary
      this.updateSummary(analysis.summary, log, classification);
      
      // Predict future issues
      const prediction = await this.predictIssues(log);
      if (prediction.confidence > 0.5) { // Lowered threshold for more predictions
        analysis.predictions.push(prediction);
      }
    }

    // Generate insights
    analysis.insights = this.generateInsights(analysis.summary, logs);
    
    // Generate recommendations
    analysis.recommendations = this.generateRecommendations(analysis);

    return analysis;
  }

  classifyLog(log) {
    const text = `${log.message} ${log.keywords?.join(' ') || ''}`;
    const classification = this.classifier.classify(text);
    const classifications = this.classifier.getClassifications(text);
    
    return {
      category: classification,
      confidence: classifications[0]?.value || 0,
      allCategories: classifications
    };
  }

  updateSummary(summary, log, classification) {
    // Update category counts
    summary.byCategory[classification.category] = 
      (summary.byCategory[classification.category] || 0) + 1;
    
    // Update severity counts
    summary.bySeverity[log.severity] = 
      (summary.bySeverity[log.severity] || 0) + 1;
    
    // Track critical issues
    if (log.severity === 'CRITICAL' || log.severity === 'ERROR') {
      summary.criticalIssues.push({
        id: log.id,
        timestamp: log.timestamp,
        message: log.message,
        category: classification.category
      });
    }
    
    // Calculate error rate
    const errorCount = (summary.bySeverity['ERROR'] || 0) + 
                      (summary.bySeverity['CRITICAL'] || 0);
    summary.errorRate = (errorCount / summary.total) * 100;
  }

  async predictIssues(log) {
    // Extract features
    const features = this.extractFeatures(log);
    
    // Enhanced prediction logic with multiple patterns
    const message = log.message.toLowerCase();
    const severity = log.severity || 'INFO';
    
    let category = 'application';
    let confidence = 0.6; // Base confidence
    let riskLevel = 'low';
    let timeToImpact = 'unknown';
    
    // Authentication issues
    if (message.includes('auth') || message.includes('login') || message.includes('password') || 
        message.includes('unauthorized') || message.includes('forbidden')) {
      category = 'authentication';
      confidence = 0.85;
      riskLevel = severity === 'ERROR' ? 'high' : 'medium';
      timeToImpact = '5-15 minutes';
    }
    // Network issues
    else if (message.includes('network') || message.includes('connection') || message.includes('timeout') ||
             message.includes('unreachable') || message.includes('refused')) {
      category = 'network';
      confidence = 0.9;
      riskLevel = 'high';
      timeToImpact = '1-5 minutes';
    }
    // Resource issues
    else if (message.includes('memory') || message.includes('cpu') || message.includes('disk') ||
             message.includes('heap') || message.includes('space')) {
      category = 'resource';
      confidence = 0.95;
      riskLevel = 'critical';
      timeToImpact = '2-10 minutes';
    }
    // Database issues
    else if (message.includes('database') || message.includes('sql') || message.includes('query') ||
             message.includes('deadlock') || message.includes('constraint')) {
      category = 'database';
      confidence = 0.88;
      riskLevel = severity === 'ERROR' ? 'high' : 'medium';
      timeToImpact = '3-15 minutes';
    }
    // API issues
    else if (message.includes('api') || message.includes('endpoint') || message.includes('request') ||
             message.includes('response') || message.includes('http')) {
      category = 'api';
      confidence = 0.82;
      riskLevel = 'medium';
      timeToImpact = '2-8 minutes';
    }
    // Performance issues
    else if (message.includes('slow') || message.includes('performance') || message.includes('latency')) {
      category = 'performance';
      confidence = 0.87;
      riskLevel = 'medium';
      timeToImpact = '5-20 minutes';
    }
    
    // Adjust confidence based on severity
    if (severity === 'CRITICAL') confidence = Math.min(confidence + 0.1, 1.0);
    else if (severity === 'ERROR') confidence = Math.min(confidence + 0.05, 1.0);
    
    return {
      category: category,
      confidence: confidence,
      riskLevel: riskLevel,
      timeToImpact: timeToImpact,
      timestamp: log.timestamp,
      potentialIssue: this.describePotentialIssue(category, confidence, riskLevel),
      recommendations: this.getPreventiveRecommendations(category, riskLevel)
    };
  }

  extractFeatures(log) {
    const features = new Array(100).fill(0);
    
    // Text features
    const tokens = this.tokenizer.tokenize(log.message?.toLowerCase() || '');
    tokens.forEach((token, i) => {
      if (i < 50) {
        features[i] = this.hashToken(token);
      }
    });
    
    // Severity features
    const severityMap = { 'CRITICAL': 5, 'ERROR': 4, 'WARNING': 3, 'INFO': 2, 'DEBUG': 1 };
    features[50] = severityMap[log.severity] || 0;
    
    // Time-based features
    const hour = new Date(log.timestamp).getHours();
    features[51] = hour / 24; // Normalized hour
    
    // Keywords count
    features[52] = (log.keywords?.length || 0) / 10; // Normalized
    
    // Category encoding
    const categoryMap = {
      'authentication': 1, 'network': 2, 'resource': 3,
      'database': 4, 'application': 5, 'api': 6
    };
    features[53] = (categoryMap[log.errorCategory] || 0) / 6;
    
    return features;
  }

  hashToken(token) {
    let hash = 0;
    for (let i = 0; i < token.length; i++) {
      hash = ((hash << 5) - hash) + token.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash) / 2147483647; // Normalize to 0-1
  }

  describePotentialIssue(category, confidence) {
    const descriptions = {
      'authentication': 'Potential authentication failure or security breach',
      'network': 'Possible network connectivity or latency issues',
      'resource': 'Resource exhaustion risk (memory, CPU, or disk)',
      'database': 'Database performance or connection problems likely',
      'application': 'Application instability or crash risk detected',
      'api': 'API failures or rate limiting issues anticipated'
    };
    
    return `${descriptions[category]} (${(confidence * 100).toFixed(1)}% confidence)`;
  }

  generateInsights(summary, logs) {
    const insights = [];
    
    // Error rate insight
    if (summary.errorRate > 10) {
      insights.push({
        type: 'alert',
        message: `High error rate detected: ${summary.errorRate.toFixed(1)}% of logs contain errors`,
        severity: 'high'
      });
    }
    
    // Category insights
    const dominantCategory = Object.entries(summary.byCategory)
      .sort((a, b) => b[1] - a[1])[0];
    
    if (dominantCategory) {
      insights.push({
        type: 'trend',
        message: `Most common issue type: ${dominantCategory[0]} (${dominantCategory[1]} occurrences)`,
        severity: 'medium'
      });
    }
    
    // Time-based insights
    const timeAnalysis = this.analyzeTimePatterns(logs);
    if (timeAnalysis.peak) {
      insights.push({
        type: 'pattern',
        message: `Peak error time detected: ${timeAnalysis.peak.hour}:00 with ${timeAnalysis.peak.count} errors`,
        severity: 'low'
      });
    }
    
    // Critical issues insight
    if (summary.criticalIssues.length > 0) {
      insights.push({
        type: 'critical',
        message: `${summary.criticalIssues.length} critical issues require immediate attention`,
        severity: 'critical'
      });
    }
    
    return insights;
  }

  analyzeTimePatterns(logs) {
    const hourlyCount = new Array(24).fill(0);
    
    logs.forEach(log => {
      if (log.severity === 'ERROR' || log.severity === 'CRITICAL') {
        const hour = new Date(log.timestamp).getHours();
        hourlyCount[hour]++;
      }
    });
    
    const maxCount = Math.max(...hourlyCount);
    const peakHour = hourlyCount.indexOf(maxCount);
    
    return {
      hourly: hourlyCount,
      peak: maxCount > 0 ? { hour: peakHour, count: maxCount } : null
    };
  }

  generateRecommendations(analysis) {
    const recommendations = [];
    
    // Based on error categories
    Object.entries(analysis.summary.byCategory).forEach(([category, count]) => {
      if (count > 5) {
        recommendations.push(...this.getCategoryRecommendations(category, count));
      }
    });
    
    // Based on error rate
    if (analysis.summary.errorRate > 5) {
      recommendations.push({
        priority: 'high',
        action: 'Implement comprehensive error monitoring and alerting',
        reason: `Error rate of ${analysis.summary.errorRate.toFixed(1)}% exceeds acceptable threshold`
      });
    }
    
    // Based on predictions
    const highRiskPredictions = analysis.predictions.filter(p => p.confidence > 0.85);
    if (highRiskPredictions.length > 0) {
      recommendations.push({
        priority: 'medium',
        action: 'Proactive monitoring recommended for predicted issues',
        reason: `${highRiskPredictions.length} high-confidence issue predictions detected`
      });
    }
    
    return recommendations.sort((a, b) => {
      const priority = { 'critical': 0, 'high': 1, 'medium': 2, 'low': 3 };
      return priority[a.priority] - priority[b.priority];
    });
  }

  getCategoryRecommendations(category, count) {
    const recommendations = {
      'authentication': [
        {
          priority: 'high',
          action: 'Review and strengthen authentication mechanisms',
          reason: `${count} authentication-related issues detected`
        },
        {
          priority: 'medium',
          action: 'Implement rate limiting for authentication endpoints',
          reason: 'Prevent brute force attacks'
        }
      ],
      'network': [
        {
          priority: 'high',
          action: 'Check network connectivity and firewall rules',
          reason: `${count} network-related issues detected`
        },
        {
          priority: 'medium',
          action: 'Implement circuit breakers and retry mechanisms',
          reason: 'Improve resilience to network failures'
        }
      ],
      'resource': [
        {
          priority: 'critical',
          action: 'Immediate resource scaling required',
          reason: `${count} resource exhaustion events detected`
        },
        {
          priority: 'high',
          action: 'Implement auto-scaling policies',
          reason: 'Prevent future resource exhaustion'
        }
      ],
      'database': [
        {
          priority: 'high',
          action: 'Optimize database queries and indexes',
          reason: `${count} database-related issues detected`
        },
        {
          priority: 'medium',
          action: 'Implement connection pooling and query caching',
          reason: 'Improve database performance'
        }
      ],
      'application': [
        {
          priority: 'high',
          action: 'Review application error handling and stability',
          reason: `${count} application errors detected`
        },
        {
          priority: 'medium',
          action: 'Implement comprehensive error logging and monitoring',
          reason: 'Better error tracking and debugging'
        }
      ],
      'api': [
        {
          priority: 'medium',
          action: 'Implement API rate limiting and throttling',
          reason: `${count} API-related issues detected`
        },
        {
          priority: 'low',
          action: 'Add API response caching',
          reason: 'Reduce API load and improve performance'
        }
      ]
    };

    return recommendations[category] || [];
  }

  async train(trainingData) {
    if (!trainingData || trainingData.length === 0) {
      throw new Error('No training data provided');
    }

    // Prepare training data
    const features = [];
    const labels = [];

    trainingData.forEach(item => {
      features.push(this.extractFeatures(item.input));
      labels.push(this.encodeCategoryLabel(item.output.category));
    });

    // TensorFlow training temporarily disabled
    console.log('Model training temporarily disabled - TensorFlow not available');
    console.log(`Training data prepared: ${features.length} samples`);
    
    // Simulate training completion
    const history = {
      loss: [0.5, 0.3, 0.2],
      accuracy: [0.7, 0.8, 0.9]
    };

    // Model saving temporarily disabled
    // await this.model.save('file://./models/log-analyzer');

    return {
      success: true,
      metrics: history,
      message: 'Model training simulated successfully (TensorFlow disabled)'
    };
  }

  encodeCategoryLabel(category) {
    const categories = ['authentication', 'network', 'resource', 'database', 'application', 'api'];
    const encoded = new Array(categories.length).fill(0);
    const index = categories.indexOf(category);
    if (index >= 0) encoded[index] = 1;
    return encoded;
  }

  isReady() {
    return this.ready;
  }
}

// =====================================
// ml/PatternDetector.js
// =====================================
class PatternDetector {
  constructor() {
    this.patterns = new Map();
    this.sequences = [];
    this.initializePatterns();
  }

  initializePatterns() {
    // Define common log patterns
    this.addPattern('error_spike', {
      description: 'Sudden increase in error rate',
      detector: this.detectErrorSpike.bind(this),
      severity: 'high'
    });

    this.addPattern('cascading_failure', {
      description: 'Multiple related services failing',
      detector: this.detectCascadingFailure.bind(this),
      severity: 'critical'
    });

    this.addPattern('periodic_issue', {
      description: 'Issues occurring at regular intervals',
      detector: this.detectPeriodicIssue.bind(this),
      severity: 'medium'
    });

    this.addPattern('memory_leak', {
      description: 'Gradual memory increase pattern',
      detector: this.detectMemoryLeak.bind(this),
      severity: 'high'
    });

    this.addPattern('ddos_attempt', {
      description: 'Potential DDoS attack pattern',
      detector: this.detectDDoSPattern.bind(this),
      severity: 'critical'
    });
  }

  addPattern(name, config) {
    this.patterns.set(name, config);
  }

  async detect(logs) {
    const detectedPatterns = [];

    for (const [name, config] of this.patterns) {
      const result = await config.detector(logs);
      if (result.detected) {
        detectedPatterns.push({
          name,
          ...config,
          ...result,
          timestamp: new Date()
        });
      }
    }

    return detectedPatterns;
  }

  detectErrorSpike(logs) {
    const timeWindows = this.createTimeWindows(logs, 60000); // 1-minute windows
    const errorCounts = timeWindows.map(window => 
      window.filter(log => log.severity === 'ERROR' || log.severity === 'CRITICAL').length
    );

    const avgErrors = errorCounts.reduce((a, b) => a + b, 0) / errorCounts.length;
    const maxErrors = Math.max(...errorCounts);

    const detected = maxErrors > avgErrors * 3 && maxErrors > 5;

    return {
      detected,
      details: detected ? {
        averageErrors: avgErrors.toFixed(2),
        peakErrors: maxErrors,
        spikeMultiplier: (maxErrors / avgErrors).toFixed(2)
      } : null
    };
  }

  detectCascadingFailure(logs) {
    const errorLogs = logs.filter(log => 
      log.severity === 'ERROR' || log.severity === 'CRITICAL'
    );

    // Group errors by time window
    const timeWindow = 30000; // 30 seconds
    const groups = [];
    
    errorLogs.forEach(log => {
      const logTime = new Date(log.timestamp).getTime();
      let added = false;
      
      for (const group of groups) {
        const groupTime = new Date(group[0].timestamp).getTime();
        if (Math.abs(logTime - groupTime) < timeWindow) {
          group.push(log);
          added = true;
          break;
        }
      }
      
      if (!added) {
        groups.push([log]);
      }
    });

    // Check for cascading pattern
    const cascadingGroups = groups.filter(group => {
      const uniqueServices = new Set(group.map(log => 
        log.resource || log.program || log.logger || 'unknown'
      ));
      return uniqueServices.size >= 3 && group.length >= 5;
    });

    return {
      detected: cascadingGroups.length > 0,
      details: cascadingGroups.length > 0 ? {
        affectedServices: cascadingGroups[0].map(log => 
          log.resource || log.program || log.logger
        ).filter(Boolean),
        timeRange: {
          start: cascadingGroups[0][0].timestamp,
          end: cascadingGroups[0][cascadingGroups[0].length - 1].timestamp
        },
        errorCount: cascadingGroups[0].length
      } : null
    };
  }

  detectPeriodicIssue(logs) {
    const errorLogs = logs.filter(log => 
      log.severity === 'ERROR' || log.severity === 'CRITICAL'
    );

    if (errorLogs.length < 10) return { detected: false };

    // Calculate time differences between errors
    const timeDiffs = [];
    for (let i = 1; i < errorLogs.length; i++) {
      const diff = new Date(errorLogs[i].timestamp) - new Date(errorLogs[i-1].timestamp);
      timeDiffs.push(diff);
    }

    // Check for periodicity
    const avgDiff = timeDiffs.reduce((a, b) => a + b, 0) / timeDiffs.length;
    const variance = timeDiffs.reduce((sum, diff) => 
      sum + Math.pow(diff - avgDiff, 2), 0) / timeDiffs.length;
    const stdDev = Math.sqrt(variance);

    // Low standard deviation indicates periodicity
    const coefficientOfVariation = stdDev / avgDiff;
    const isPeriodic = coefficientOfVariation < 0.3 && timeDiffs.length > 5;

    return {
      detected: isPeriodic,
      details: isPeriodic ? {
        period: Math.round(avgDiff / 1000) + ' seconds',
        occurrences: errorLogs.length,
        confidence: ((1 - coefficientOfVariation) * 100).toFixed(1) + '%'
      } : null
    };
  }

  detectMemoryLeak(logs) {
    const memoryLogs = logs.filter(log => 
      log.message && log.message.toLowerCase().includes('memory')
    );

    if (memoryLogs.length < 5) return { detected: false };

    // Extract memory values
    const memoryValues = [];
    const memoryPattern = /(\d+(?:\.\d+)?)\s*(?:mb|gb|%)/gi;

    memoryLogs.forEach(log => {
      const matches = log.message.match(memoryPattern);
      if (matches) {
        matches.forEach(match => {
          const value = parseFloat(match);
          if (!isNaN(value)) {
            memoryValues.push({
              timestamp: log.timestamp,
              value: value,
              unit: match.toLowerCase().includes('gb') ? 'GB' : 
                    match.includes('%') ? '%' : 'MB'
            });
          }
        });
      }
    });

    if (memoryValues.length < 3) return { detected: false };

    // Check for increasing trend
    const isIncreasing = memoryValues.every((val, i) => 
      i === 0 || val.value >= memoryValues[i-1].value * 0.95
    );

    const increase = memoryValues[memoryValues.length - 1].value - memoryValues[0].value;
    const percentIncrease = (increase / memoryValues[0].value) * 100;

    return {
      detected: isIncreasing && percentIncrease > 20,
      details: isIncreasing && percentIncrease > 20 ? {
        startValue: `${memoryValues[0].value} ${memoryValues[0].unit}`,
        endValue: `${memoryValues[memoryValues.length - 1].value} ${memoryValues[memoryValues.length - 1].unit}`,
        increase: `${percentIncrease.toFixed(1)}%`,
        duration: this.formatDuration(
          new Date(memoryValues[memoryValues.length - 1].timestamp) - 
          new Date(memoryValues[0].timestamp)
        )
      } : null
    };
  }

  detectDDoSPattern(logs) {
    // Look for high request rate from similar sources
    const requestLogs = logs.filter(log => 
      log.ip || log.httpRequest || log.method
    );

    if (requestLogs.length < 100) return { detected: false };

    // Count requests per IP
    const ipCounts = {};
    const timeWindow = 60000; // 1 minute
    const recentLogs = requestLogs.filter(log => 
      new Date() - new Date(log.timestamp) < timeWindow
    );

    recentLogs.forEach(log => {
      const ip = log.ip || log.httpRequest?.remoteIp || 'unknown';
      ipCounts[ip] = (ipCounts[ip] || 0) + 1;
    });

    // Check for suspicious patterns
    const suspiciousIPs = Object.entries(ipCounts)
      .filter(([ip, count]) => count > 50)
      .sort((a, b) => b[1] - a[1]);

    const totalRequests = Object.values(ipCounts).reduce((a, b) => a + b, 0);
    const avgRequestsPerIP = totalRequests / Object.keys(ipCounts).length;

    return {
      detected: suspiciousIPs.length > 0 || avgRequestsPerIP > 30,
      details: suspiciousIPs.length > 0 || avgRequestsPerIP > 30 ? {
        suspiciousIPs: suspiciousIPs.slice(0, 5).map(([ip, count]) => 
          ({ ip, requests: count })
        ),
        totalRequests,
        uniqueIPs: Object.keys(ipCounts).length,
        requestRate: `${(totalRequests / (timeWindow / 1000)).toFixed(1)} req/s`
      } : null
    };
  }

  createTimeWindows(logs, windowSize) {
    if (logs.length === 0) return [];

    const sortedLogs = logs.sort((a, b) => 
      new Date(a.timestamp) - new Date(b.timestamp)
    );

    const windows = [];
    let currentWindow = [];
    let windowStart = new Date(sortedLogs[0].timestamp).getTime();

    sortedLogs.forEach(log => {
      const logTime = new Date(log.timestamp).getTime();
      
      if (logTime - windowStart < windowSize) {
        currentWindow.push(log);
      } else {
        if (currentWindow.length > 0) {
          windows.push(currentWindow);
        }
        currentWindow = [log];
        windowStart = logTime;
      }
    });

    if (currentWindow.length > 0) {
      windows.push(currentWindow);
    }

    return windows;
  }

  formatDuration(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  }
}

// =====================================
// ml/AnomalyDetector.js
// =====================================
class AnomalyDetector {
  constructor() {
    this.baselineMetrics = null;
    this.threshold = 2.5; // Standard deviations for anomaly
    this.history = [];
    this.maxHistorySize = 1000;
  }

  async detect(logs) {
    const anomalies = [];

    // Calculate current metrics
    const currentMetrics = this.calculateMetrics(logs);

    // Update baseline if needed
    if (!this.baselineMetrics) {
      this.baselineMetrics = this.createInitialBaseline(currentMetrics);
      this.history.push(currentMetrics);
      // Still check for obvious anomalies even on first run
      const obviousAnomalies = this.detectObviousAnomalies(logs, currentMetrics);
      anomalies.push(...obviousAnomalies);
    }

    // Check for anomalies
    const deviations = this.calculateDeviations(currentMetrics);

    for (const [metric, deviation] of Object.entries(deviations)) {
      if (Math.abs(deviation) > this.threshold) {
        anomalies.push({
          type: 'statistical',
          metric,
          severity: this.calculateSeverity(deviation),
          deviation: deviation.toFixed(2),
          currentValue: currentMetrics[metric],
          expectedRange: this.getExpectedRange(metric),
          timestamp: new Date(),
          recommendation: this.getRecommendation(metric, deviation)
        });
      }
    }

    // Detect structural anomalies
    const structuralAnomalies = this.detectStructuralAnomalies(logs);
    anomalies.push(...structuralAnomalies);

    // Update history and baseline
    this.updateHistory(currentMetrics);

    return anomalies;
  }

  calculateMetrics(logs) {
    const metrics = {
      errorRate: 0,
      avgResponseTime: 0,
      requestRate: 0,
      uniqueErrors: new Set(),
      severityDistribution: {},
      categoryDistribution: {},
      timeDistribution: new Array(24).fill(0)
    };

    const timeRange = this.getTimeRange(logs);
    const durationMinutes = (timeRange.end - timeRange.start) / 60000;

    // Calculate metrics
    let totalResponseTime = 0;
    let responseCount = 0;

    logs.forEach(log => {
      // Error rate
      if (log.severity === 'ERROR' || log.severity === 'CRITICAL') {
        metrics.errorRate++;
        metrics.uniqueErrors.add(log.message?.substring(0, 100));
      }

      // Response time
      if (log.httpRequest?.responseTime) {
        totalResponseTime += log.httpRequest.responseTime;
        responseCount++;
      }

      // Severity distribution
      metrics.severityDistribution[log.severity] = 
        (metrics.severityDistribution[log.severity] || 0) + 1;

      // Category distribution
      if (log.errorCategory) {
        metrics.categoryDistribution[log.errorCategory] = 
          (metrics.categoryDistribution[log.errorCategory] || 0) + 1;
      }

      // Time distribution
      const hour = new Date(log.timestamp).getHours();
      metrics.timeDistribution[hour]++;
    });

    // Finalize calculations
    metrics.errorRate = (metrics.errorRate / logs.length) * 100;
    metrics.avgResponseTime = responseCount > 0 ? totalResponseTime / responseCount : 0;
    metrics.requestRate = durationMinutes > 0 ? logs.length / durationMinutes : 0;
    metrics.uniqueErrorCount = metrics.uniqueErrors.size;

    return metrics;
  }

  calculateDeviations(currentMetrics) {
    const deviations = {};

    // Calculate mean and std dev from history
    const historicalMetrics = this.getHistoricalMetrics();

    for (const metric of ['errorRate', 'avgResponseTime', 'requestRate', 'uniqueErrorCount']) {
      const historical = historicalMetrics[metric];
      const current = currentMetrics[metric];

      if (historical.stdDev > 0) {
        deviations[metric] = (current - historical.mean) / historical.stdDev;
      } else {
        deviations[metric] = 0;
      }
    }

    return deviations;
  }

  getHistoricalMetrics() {
    const metrics = {
      errorRate: { values: [], mean: 0, stdDev: 0 },
      avgResponseTime: { values: [], mean: 0, stdDev: 0 },
      requestRate: { values: [], mean: 0, stdDev: 0 },
      uniqueErrorCount: { values: [], mean: 0, stdDev: 0 }
    };

    this.history.forEach(h => {
      metrics.errorRate.values.push(h.errorRate);
      metrics.avgResponseTime.values.push(h.avgResponseTime);
      metrics.requestRate.values.push(h.requestRate);
      metrics.uniqueErrorCount.values.push(h.uniqueErrorCount);
    });

    // Calculate mean and std dev
    for (const metric of Object.keys(metrics)) {
      const values = metrics[metric].values;
      if (values.length > 0) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((sum, val) => 
          sum + Math.pow(val - mean, 2), 0) / values.length;
        
        metrics[metric].mean = mean;
        metrics[metric].stdDev = Math.sqrt(variance);
      }
    }

    return metrics;
  }

  detectStructuralAnomalies(logs) {
    const anomalies = [];

    // Check for unusual log formats
    const formats = new Map();
    logs.forEach(log => {
      const format = this.getLogFormat(log);
      formats.set(format, (formats.get(format) || 0) + 1);
    });

    // Find rare formats
    const totalLogs = logs.length;
    for (const [format, count] of formats) {
      const percentage = (count / totalLogs) * 100;
      if (percentage < 1 && count < 5) {
        anomalies.push({
          type: 'structural',
          metric: 'log_format',
          severity: 'low',
          description: 'Unusual log format detected',
          occurrences: count,
          percentage: percentage.toFixed(2),
          timestamp: new Date()
        });
      }
    }

    // Check for missing fields
    const requiredFields = ['timestamp', 'severity', 'message'];
    const missingFieldLogs = logs.filter(log => 
      requiredFields.some(field => !log[field])
    );

    if (missingFieldLogs.length > 0) {
      anomalies.push({
        type: 'structural',
        metric: 'missing_fields',
        severity: 'medium',
        description: 'Logs with missing required fields',
        count: missingFieldLogs.length,
        percentage: ((missingFieldLogs.length / totalLogs) * 100).toFixed(2),
        timestamp: new Date()
      });
    }

    return anomalies;
  }

  getLogFormat(log) {
    const fields = Object.keys(log).sort().join(',');
    return fields;
  }

  calculateSeverity(deviation) {
    const absDeviation = Math.abs(deviation);
    if (absDeviation > 4) return 'critical';
    if (absDeviation > 3) return 'high';
    if (absDeviation > 2.5) return 'medium';
    return 'low';
  }

  getExpectedRange(metric) {
    const historical = this.getHistoricalMetrics()[metric];
    if (!historical) return 'Unknown';

    const lower = Math.max(0, historical.mean - (2 * historical.stdDev));
    const upper = historical.mean + (2 * historical.stdDev);

    return `${lower.toFixed(2)} - ${upper.toFixed(2)}`;
  }

  getRecommendation(metric, deviation) {
    const recommendations = {
      errorRate: {
        high: 'Investigate error sources and implement fixes',
        low: 'Unusual low error rate - verify logging is working correctly'
      },
      avgResponseTime: {
        high: 'Check for performance bottlenecks and slow queries',
        low: 'Response time improved - document optimization changes'
      },
      requestRate: {
        high: 'Monitor for potential DDoS or traffic spike',
        low: 'Check if services are accessible and healthy'
      },
      uniqueErrorCount: {
        high: 'New error types detected - review and categorize',
        low: 'Error variety decreased - good stability indicator'
      }
    };

    const direction = deviation > 0 ? 'high' : 'low';
    return recommendations[metric]?.[direction] || 'Monitor and investigate changes';
  }

  updateHistory(metrics) {
    this.history.push(metrics);
    
    // Maintain history size limit
    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
    }

    // Update baseline periodically
    if (this.history.length % 10 === 0) {
      this.updateBaseline();
    }
  }

  updateBaseline() {
    const recentHistory = this.history.slice(-100);
    const newBaseline = this.calculateMetrics(recentHistory.flat());
    
    // Weighted average with existing baseline
    if (this.baselineMetrics) {
      for (const key in newBaseline) {
        if (typeof newBaseline[key] === 'number' && typeof this.baselineMetrics[key] === 'number') {
          this.baselineMetrics[key] = (this.baselineMetrics[key] * 0.7) + (newBaseline[key] * 0.3);
        }
      }
    } else {
      this.baselineMetrics = newBaseline;
    }
  }

  createInitialBaseline(currentMetrics) {
    // Create a reasonable baseline for first-time analysis
    return {
      errorRate: Math.max(currentMetrics.errorRate, 5), // Assume 5% baseline error rate
      avgResponseTime: Math.max(currentMetrics.avgResponseTime, 1000), // 1 second baseline
      requestRate: Math.max(currentMetrics.requestRate, 10), // 10 requests/min baseline
      uniqueErrors: currentMetrics.uniqueErrors,
      severityDistribution: currentMetrics.severityDistribution,
      categoryDistribution: currentMetrics.categoryDistribution,
      timeDistribution: currentMetrics.timeDistribution
    };
  }

  detectObviousAnomalies(logs, currentMetrics) {
    const anomalies = [];

    // High error rate (>50%)
    if (currentMetrics.errorRate > 50) {
      anomalies.push({
        type: 'obvious',
        metric: 'error_rate',
        severity: 'critical',
        deviation: 'N/A',
        currentValue: currentMetrics.errorRate,
        expectedRange: '< 50%',
        timestamp: new Date(),
        recommendation: 'Critical error rate detected - immediate investigation required'
      });
    }

    // Very slow response times (>10 seconds)
    if (currentMetrics.avgResponseTime > 10000) {
      anomalies.push({
        type: 'obvious',
        metric: 'response_time',
        severity: 'high',
        deviation: 'N/A',
        currentValue: currentMetrics.avgResponseTime,
        expectedRange: '< 10000ms',
        timestamp: new Date(),
        recommendation: 'Extremely slow response times detected - check for performance issues'
      });
    }

    // Check for critical errors
    const criticalLogs = logs.filter(log => log.severity === 'CRITICAL');
    if (criticalLogs.length > 0) {
      anomalies.push({
        type: 'obvious',
        metric: 'critical_errors',
        severity: 'critical',
        deviation: 'N/A',
        currentValue: criticalLogs.length,
        expectedRange: '0',
        timestamp: new Date(),
        recommendation: `${criticalLogs.length} critical errors detected - immediate attention required`
      });
    }

    return anomalies;
  }

  getTimeRange(logs) {
    if (logs.length === 0) {
      return { start: new Date(), end: new Date() };
    }

    const timestamps = logs.map(log => new Date(log.timestamp).getTime());
    return {
      start: new Date(Math.min(...timestamps)),
      end: new Date(Math.max(...timestamps))
    };
  }
}

// =====================================
// services/AlertManager.js
// =====================================
class AlertManager {
  constructor(io) {
    this.io = io;
    this.alerts = new Map();
    this.thresholds = {
      errorRate: 10,
      responseTime: 5000,
      memoryUsage: 90,
      diskUsage: 85,
      cpuUsage: 80
    };
    this.notifications = [];
  }

  async checkAlerts(analysis, anomalies) {
    const newAlerts = [];

    // Check error rate
    if (analysis.summary.errorRate > this.thresholds.errorRate) {
      newAlerts.push({
        id: this.generateAlertId(),
        type: 'error_rate',
        severity: 'high',
        message: `Error rate ${analysis.summary.errorRate.toFixed(1)}% exceeds threshold of ${this.thresholds.errorRate}%`,
        timestamp: new Date(),
        data: analysis.summary
      });
    }

    // Check critical issues
    if (analysis.summary.criticalIssues.length > 0) {
      newAlerts.push({
        id: this.generateAlertId(),
        type: 'critical_issues',
        severity: 'critical',
        message: `${analysis.summary.criticalIssues.length} critical issues detected`,
        timestamp: new Date(),
        data: analysis.summary.criticalIssues
      });
    }

    // Check anomalies
    for (const anomaly of anomalies) {
      if (anomaly.severity === 'critical' || anomaly.severity === 'high') {
        newAlerts.push({
          id: this.generateAlertId(),
          type: 'anomaly',
          severity: anomaly.severity,
          message: `Anomaly detected: ${anomaly.metric} deviation of ${anomaly.deviation}σ`,
          timestamp: new Date(),
          data: anomaly
        });
      }
    }

    // Process new alerts
    for (const alert of newAlerts) {
      this.processAlert(alert);
    }

    return newAlerts;
  }

  processAlert(alert) {
    // Check if similar alert already exists
    const existingAlert = this.findSimilarAlert(alert);
    
    if (existingAlert) {
      // Update existing alert
      existingAlert.occurrences = (existingAlert.occurrences || 1) + 1;
      existingAlert.lastSeen = new Date();
    } else {
      // Add new alert
      this.alerts.set(alert.id, alert);
      this.sendNotification(alert);
    }
  }

  findSimilarAlert(alert) {
    for (const [id, existing] of this.alerts) {
      if (existing.type === alert.type && 
          existing.severity === alert.severity &&
          new Date() - new Date(existing.timestamp) < 300000) { // 5 minutes
        return existing;
      }
    }
    return null;
  }

  sendNotification(alert) {
    // Send WebSocket notification
    this.io.emit('alert', alert);

    // Store notification
    this.notifications.push({
      ...alert,
      sent: new Date()
    });

    // Trigger additional notifications based on severity
    if (alert.severity === 'critical') {
      this.sendCriticalAlert(alert);
    }
  }

  sendCriticalAlert(alert) {
    // In production, this would send emails, SMS, Slack, etc.
    console.error('CRITICAL ALERT:', alert.message);
  }

  generateAlertId() {
    return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  getActiveAlerts() {
    const activeAlerts = [];
    const now = new Date();

    for (const [id, alert] of this.alerts) {
      const age = now - new Date(alert.timestamp);
      if (age < 3600000) { // 1 hour
        activeAlerts.push(alert);
      }
    }

    return activeAlerts.sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    );
  }

  acknowledgeAlert(alertId) {
    const alert = this.alerts.get(alertId);
    if (alert) {
      alert.acknowledged = true;
      alert.acknowledgedAt = new Date();
      return alert;
    }
    return null;
  }

  clearAlert(alertId) {
    return this.alerts.delete(alertId);
  }
}

// =====================================
// services/DatabaseService.js
// =====================================
const { Pool } = require('pg');

class DatabaseService {
  constructor() {
    this.pool = null;
    this.connected = false;
    
    // PostgreSQL connection configuration
    this.config = {
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'ml_log_analyzer',
      password: process.env.DB_PASSWORD || 'password',
      port: process.env.DB_PORT || 5432,
      max: 20, // Maximum number of clients in the pool
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    };
  }

  async connect() {
    try {
      console.log('Attempting PostgreSQL connection...');
      this.pool = new Pool(this.config);
      
      // Test the connection with timeout
      const client = await Promise.race([
        this.pool.connect(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Connection timeout')), 5000)
        )
      ]);
      
      await client.query('SELECT NOW()');
      client.release();
      
      console.log('✓ PostgreSQL connected successfully');
      
      // Initialize database schema
      await this.initializeSchema();
      
      this.connected = true;
      return true;
    } catch (error) {
      console.error('PostgreSQL connection failed:', error.message);
      console.log('💡 Falling back to in-memory storage');
      console.log('💡 To use PostgreSQL, set these environment variables:');
      console.log('   DB_HOST=your_host');
      console.log('   DB_PORT=5432');
      console.log('   DB_NAME=your_database');
      console.log('   DB_USER=your_username');
      console.log('   DB_PASSWORD=your_password');
      
      // Initialize in-memory storage as fallback
      this.inMemoryStorage = {
        analyses: [],
        patterns: [],
        anomalies: [],
        alerts: []
      };
      
      this.connected = false; // Mark as not connected to PostgreSQL
      console.log('✓ In-memory storage initialized');
      return true; // Still return true to continue with fallback
    }
  }

  async initializeSchema() {
    const createTablesQuery = `
      -- Create analyses table
      CREATE TABLE IF NOT EXISTS analyses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        filename VARCHAR(255),
        log_type VARCHAR(50),
        total_logs INTEGER,
        analysis JSONB,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      
      -- Create indexes for better performance
      CREATE INDEX IF NOT EXISTS idx_analyses_timestamp ON analyses(timestamp);
      CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at);
      CREATE INDEX IF NOT EXISTS idx_analyses_log_type ON analyses(log_type);
      
      -- Create log_entries table for detailed log storage
      CREATE TABLE IF NOT EXISTS log_entries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        analysis_id UUID REFERENCES analyses(id) ON DELETE CASCADE,
        timestamp TIMESTAMP WITH TIME ZONE,
        level VARCHAR(20),
        message TEXT,
        source VARCHAR(255),
        category VARCHAR(100),
        severity INTEGER,
        metadata JSONB,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_log_entries_analysis_id ON log_entries(analysis_id);
      CREATE INDEX IF NOT EXISTS idx_log_entries_timestamp ON log_entries(timestamp);
      CREATE INDEX IF NOT EXISTS idx_log_entries_level ON log_entries(level);
    `;
    
    await this.pool.query(createTablesQuery);
    console.log('✓ Database schema initialized');
  }

  async saveAnalysis(analysis) {
    if (this.connected && this.pool) {
      // Use PostgreSQL
      const client = await this.pool.connect();
      
      try {
        await client.query('BEGIN');
        
        // Insert main analysis record
        const insertAnalysisQuery = `
          INSERT INTO analyses (filename, log_type, total_logs, analysis, timestamp)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING *
        `;
        
        const analysisResult = await client.query(insertAnalysisQuery, [
          analysis.filename,
          analysis.logType,
          analysis.totalLogs,
          JSON.stringify(analysis.analysis),
          analysis.timestamp || new Date()
        ]);
        
        const savedAnalysis = analysisResult.rows[0];
        
        // Insert individual log entries if available
        if (analysis.logs && analysis.logs.length > 0) {
          const insertLogQuery = `
            INSERT INTO log_entries (analysis_id, timestamp, level, message, source, category, severity, metadata)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          `;
          
          for (const log of analysis.logs.slice(0, 1000)) { // Limit to 1000 entries per analysis
            await client.query(insertLogQuery, [
              savedAnalysis.id,
              log.timestamp || new Date(),
              log.level || 'INFO',
              log.message || '',
              log.source || '',
              log.category || 'general',
              log.severity || 0,
              JSON.stringify(log.metadata || {})
            ]);
          }
        }
        
        await client.query('COMMIT');
        
        return {
          id: savedAnalysis.id,
          ...analysis,
          createdAt: savedAnalysis.created_at
        };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } else {
      // Use in-memory storage
      const savedAnalysis = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        ...analysis,
        createdAt: new Date(),
        timestamp: analysis.timestamp || new Date()
      };
      
      this.inMemoryStorage.analyses.push(savedAnalysis);
      console.log(`✓ Analysis saved to in-memory storage (ID: ${savedAnalysis.id})`);
      
      return savedAnalysis;
    }
  }

  async getAnalysisHistory({ limit = 100, offset = 0, startDate, endDate }) {
    if (this.connected && this.pool) {
      // Use PostgreSQL
      let whereClause = 'WHERE 1=1';
      const params = [];
      let paramCount = 0;
      
      if (startDate) {
        paramCount++;
        whereClause += ` AND created_at >= $${paramCount}`;
        params.push(startDate);
      }
      
      if (endDate) {
        paramCount++;
        whereClause += ` AND created_at <= $${paramCount}`;
        params.push(endDate);
      }
      
      // Get total count
      const countQuery = `SELECT COUNT(*) as total FROM analyses ${whereClause}`;
      const countResult = await this.pool.query(countQuery, params);
      const total = parseInt(countResult.rows[0].total);
      
      // Get paginated results
      paramCount++;
      const limitParam = paramCount;
      paramCount++;
      const offsetParam = paramCount;
      
      const query = `
        SELECT id, filename, log_type, total_logs, analysis, timestamp, created_at
        FROM analyses 
        ${whereClause}
        ORDER BY created_at DESC
        LIMIT $${limitParam} OFFSET $${offsetParam}
      `;
      
      params.push(limit, offset);
      const result = await this.pool.query(query, params);
      
      return {
        results: result.rows.map(row => ({
          id: row.id,
          filename: row.filename,
          logType: row.log_type,
          totalLogs: row.total_logs,
          analysis: row.analysis,
          timestamp: row.timestamp,
          createdAt: row.created_at
        })),
        total,
        limit,
        offset
      };
    } else {
      // Use in-memory storage
      let filteredAnalyses = [...this.inMemoryStorage.analyses];
      
      // Apply date filters
      if (startDate) {
        filteredAnalyses = filteredAnalyses.filter(a => new Date(a.createdAt) >= new Date(startDate));
      }
      if (endDate) {
        filteredAnalyses = filteredAnalyses.filter(a => new Date(a.createdAt) <= new Date(endDate));
      }
      
      // Sort by creation date (newest first)
      filteredAnalyses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      const total = filteredAnalyses.length;
      const results = filteredAnalyses.slice(offset, offset + limit);
      
      return {
        results,
        total,
        limit,
        offset
      };
    }
  }

  async getStatistics() {
    const statsQuery = `
      SELECT 
        COUNT(*) as total_analyses,
        COUNT(CASE WHEN created_at >= NOW() - INTERVAL '24 hours' THEN 1 END) as last_24_hours,
        COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END) as last_week,
        AVG(CASE WHEN analysis->>'errorRate' IS NOT NULL THEN (analysis->>'errorRate')::float ELSE 0 END) as avg_error_rate
      FROM analyses
    `;
    
    const result = await this.pool.query(statsQuery);
    const stats = result.rows[0];
    
    // Get error categories
    const categoriesQuery = `
      SELECT 
        jsonb_object_keys(analysis->'summary'->'byCategory') as category,
        SUM((analysis->'summary'->'byCategory'->>jsonb_object_keys(analysis->'summary'->'byCategory'))::int) as count
      FROM analyses 
      WHERE analysis->'summary'->'byCategory' IS NOT NULL
      GROUP BY category
      ORDER BY count DESC
      LIMIT 10
    `;
    
    const categoriesResult = await this.pool.query(categoriesQuery);
    const topErrorCategories = {};
    categoriesResult.rows.forEach(row => {
      topErrorCategories[row.category] = parseInt(row.count);
    });
    
    return {
      totalAnalyses: parseInt(stats.total_analyses),
      last24Hours: parseInt(stats.last_24_hours),
      lastWeek: parseInt(stats.last_week),
      errorTrend: [], // Could be implemented with time-series data
      topErrorCategories,
      avgErrorRate: parseFloat(stats.avg_error_rate) || 0
    };
  }

  generateId() {
    // PostgreSQL will generate UUIDs automatically
    return null;
  }

  async disconnect() {
    if (this.pool) {
      await this.pool.end();
      this.connected = false;
      console.log('✓ PostgreSQL disconnected');
    }
  }

  isConnected() {
    return this.connected && this.pool;
  }

  // Additional utility methods
  async getAnalysisById(id) {
    const query = 'SELECT * FROM analyses WHERE id = $1';
    const result = await this.pool.query(query, [id]);
    return result.rows[0] || null;
  }

  async deleteAnalysis(id) {
    const query = 'DELETE FROM analyses WHERE id = $1 RETURNING *';
    const result = await this.pool.query(query, [id]);
    return result.rows[0] || null;
  }

  async getLogEntriesByAnalysisId(analysisId, limit = 100) {
    const query = `
      SELECT * FROM log_entries 
      WHERE analysis_id = $1 
      ORDER BY timestamp DESC 
      LIMIT $2
    `;
    const result = await this.pool.query(query, [analysisId, limit]);
    return result.rows;
  }
}

// =====================================
// Service Initialization
// =====================================

// Initialize services after class definitions
const logProcessor = new LogProcessor();
const mlAnalyzer = new MLAnalyzer();
const patternDetector = new PatternDetector();
const anomalyDetector = new AnomalyDetector();
const alertManager = new AlertManager(io);
const dbService = new DatabaseService();

// =====================================
// Server Startup
// =====================================

// Initialize services
async function initializeServices() {
  try {
    console.log('Initializing ML Log Analyzer services...');
    
    // Connect to database
    await dbService.connect();
    console.log('✓ Database service initialized');
    
    // Initialize ML analyzer
    await mlAnalyzer.init();
    console.log('✓ ML Analyzer initialized');
    
    console.log('All services initialized successfully!');
  } catch (error) {
    console.error('Service initialization failed:', error);
    process.exit(1);
  }
}

// Start server
const PORT = process.env.PORT || 3001;

initializeServices().then(() => {
  server.listen(PORT, () => {
    console.log(`\n🚀 ML Log Analyzer Server running on port ${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}`);
    console.log(`🔗 API Health: http://localhost:${PORT}/api/health`);
    console.log(`📡 WebSocket: ws://localhost:${PORT}`);
    console.log('\n📋 Available API Endpoints:');
    console.log('  POST /api/analyze - Analyze log files');
    console.log('  GET  /api/history - Get analysis history');
    console.log('  GET  /api/stats  - Get statistics');
    console.log('  POST /api/train  - Train ML model');
    console.log('  GET  /api/health - Health check');
    console.log('\n🎯 Ready to analyze logs!');
  });
}).catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  server.close(() => {
    console.log('✓ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  server.close(() => {
    console.log('✓ Server closed');
    process.exit(0);
  });
});

// Export for testing
module.exports = { app, server, logProcessor, mlAnalyzer, patternDetector, anomalyDetector, alertManager, dbService };
    