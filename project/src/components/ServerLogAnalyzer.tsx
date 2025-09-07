import React, { useState, useMemo, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  AlertTriangle, 
  Info, 
  Download, 
  Search, 
  Filter,
  BarChart3,
  TrendingUp,
  Clock,
  Server,
  Activity
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

interface ServerLogEntry {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'TRACE';
  message: string;
  source: string;
  thread?: string;
  userId?: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  requestId?: string;
  responseTime?: number;
  statusCode?: number;
  method?: string;
  url?: string;
  exception?: string;
  stackTrace?: string;
}

interface ServerLogAnalysis {
  entries: ServerLogEntry[];
  totalEntries: number;
  errorCount: number;
  warningCount: number;
  infoCount: number;
  debugCount: number;
  traceCount: number;
  timeDistribution: Record<string, number>;
  levelDistribution: Record<string, number>;
  sourceDistribution: Record<string, number>;
  errorPatterns: Array<{ pattern: string; count: number; examples: string[] }>;
  performanceMetrics: {
    avgResponseTime: number;
    maxResponseTime: number;
    minResponseTime: number;
    slowRequests: ServerLogEntry[];
  };
  securityEvents: ServerLogEntry[];
  topSources: Array<{ source: string; count: number }>;
  hourlyTrends: Array<{ hour: string; errors: number; warnings: number; info: number }>;
  detectedFormat: string;
  parsingStats: {
    totalLines: number;
    parsedLines: number;
    failedLines: number;
    formatConfidence: number;
  };
}

interface ServerLogAnalyzerProps {
  logAnalysis?: any;
  onLogAnalysisUpdate?: (analysis: any) => void;
}

export const ServerLogAnalyzer: React.FC<ServerLogAnalyzerProps> = ({ logAnalysis: propLogAnalysis, onLogAnalysisUpdate }) => {
  const [logFile, setLogFile] = useState<File | null>(null);
  const [localLogAnalysis, setLocalLogAnalysis] = useState<ServerLogAnalysis | null>(null);
  
  // Use prop logAnalysis if available, otherwise use local state
  const logAnalysis = propLogAnalysis || localLogAnalysis;
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLogFile(file);
    setIsUploading(true);

    try {
      const text = await file.text();
      const analysis = await parseServerLogs(text);
      setLocalLogAnalysis(analysis);
      // Update global state if callback is provided
      if (onLogAnalysisUpdate) {
        onLogAnalysisUpdate(analysis);
      }
    } catch (error) {
      console.error('Error parsing log file:', error);
      alert('Error parsing log file. Please check the file format.');
    } finally {
      setIsUploading(false);
    }
  };

  const parseServerLogs = async (logContent: string): Promise<ServerLogAnalysis> => {
    setIsAnalyzing(true);
    
    try {
      const lines = logContent.split('\n').filter(line => line.trim());
      const entries: ServerLogEntry[] = [];
      
      // Parse different log formats
      for (const line of lines) {
        try {
          const entry = parseLogLine(line);
          if (entry) {
            entries.push(entry);
          }
        } catch (error) {
          console.warn('Failed to parse log line:', line);
        }
      }

      // Analyze logs
      const analysis = analyzeLogs(entries);
      return analysis;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const parseLogLine = (line: string): ServerLogEntry | null => {
    // Python logging format: 2024-01-15 08:00:01,123 - INFO - module_name - message
    const pythonMatch = line.match(/^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:,\d+)?)\s*-\s*(INFO|WARN|ERROR|DEBUG|TRACE)\s*-\s*([^-]+)\s*-\s*(.+)$/);
    if (pythonMatch) {
      return {
        timestamp: pythonMatch[1],
        level: pythonMatch[2] as ServerLogEntry['level'],
        source: pythonMatch[3].trim(),
        message: pythonMatch[4].trim()
      };
    }
    
    // Java logging format: 2024-01-15 08:00:01,123 INFO [main] com.example.Application - message
    const javaMatch = line.match(/^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:[.,]\d+)?)\s+(INFO|WARN|ERROR|DEBUG|TRACE)\s+\[([^\]]+)\]\s+(.+?)\s*-\s*(.+)$/);
    if (javaMatch) {
      return {
        timestamp: javaMatch[1],
        level: javaMatch[2] as ServerLogEntry['level'],
        thread: javaMatch[3],
        source: javaMatch[4].trim(),
        message: javaMatch[5].trim()
      };
    }
    
    // Spring Boot / Logback format: 2025-04-05 08:15:22.123 ERROR [http-nio-8080-exec-7] c.m.controller.UserController - message
    const springBootMatch = line.match(/^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}[.,]\d{3})\s+(INFO|WARN|ERROR|DEBUG|TRACE)\s+\[([^\]]+)\]\s+([^\s]+(?:\.[^\s]+)*)\s*-\s*(.+)$/);
    if (springBootMatch) {
      return {
        timestamp: springBootMatch[1],
        level: springBootMatch[2] as ServerLogEntry['level'],
        thread: springBootMatch[3],
        source: springBootMatch[4].trim(),
        message: springBootMatch[5].trim()
      };
    }
    
    // JavaScript/Node.js format: 2024-01-15T08:00:01.123Z INFO [module] message
    const jsMatch = line.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)\s+(INFO|WARN|ERROR|DEBUG|TRACE)\s+\[([^\]]+)\]\s+(.+)$/);
    if (jsMatch) {
      return {
        timestamp: jsMatch[1].replace('T', ' ').replace('Z', ''),
        level: jsMatch[2] as ServerLogEntry['level'],
        source: jsMatch[3],
        message: jsMatch[4].trim()
      };
    }
    
    // Winston/Express format: 2024-01-15 08:00:01,123 - info: message
    const winstonMatch = line.match(/^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:,\d+)?)\s*-\s*(info|warn|error|debug|trace):\s*(.+)$/);
    if (winstonMatch) {
      return {
        timestamp: winstonMatch[1],
        level: winstonMatch[2].toUpperCase() as ServerLogEntry['level'],
        source: 'Winston',
        message: winstonMatch[3].trim()
      };
    }
    
    // Common log patterns
    const patterns = [
      // Standard format: 2024-01-15 10:30:45,123 [INFO] [source] message
      /^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:,\d+)?)\s+\[(\w+)\]\s+\[([^\]]+)\]\s+(.+)$/,
      
      // JSON format: {"timestamp": "...", "level": "...", "message": "..."}
      /^\{.*"timestamp".*"level".*"message".*\}$/,
      
      // Simple format: 2024-01-15 10:30:45 INFO message
      /^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})\s+(\w+)\s+(.+)$/,
      
      // Log4j format: 2024-01-15 10:30:45,123 INFO [thread] source - message
      /^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:,\d+)?)\s+(\w+)\s+\[([^-]+)\]\s+([^-]+)\s+-\s+(.+)$/
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        if (pattern.source.includes('JSON')) {
          try {
            const json = JSON.parse(line);
            return {
              timestamp: json.timestamp || new Date().toISOString(),
              level: (json.level || 'INFO').toUpperCase() as ServerLogEntry['level'],
              message: json.message || '',
              source: json.source || json.logger || 'unknown',
              thread: json.thread,
              userId: json.userId,
              sessionId: json.sessionId,
              ipAddress: json.ipAddress,
              userAgent: json.userAgent,
              requestId: json.requestId,
              responseTime: json.responseTime,
              statusCode: json.statusCode,
              method: json.method,
              url: json.url,
              exception: json.exception,
              stackTrace: json.stackTrace
            };
          } catch (error) {
            console.warn('Failed to parse JSON log line:', error);
          }
        } else {
          const [, timestamp, level, source, message] = match;
          return {
            timestamp: timestamp,
            level: level.toUpperCase() as ServerLogEntry['level'],
            message: message || source,
            source: source || 'unknown'
          };
        }
      }
    }

    // Fallback: treat as INFO level
    return {
      timestamp: new Date().toISOString(),
      level: 'INFO',
      message: line,
      source: 'unknown'
    };
  };

  const analyzeLogs = (entries: ServerLogEntry[]): ServerLogAnalysis => {
    const timeDistribution: Record<string, number> = {};
    const levelDistribution: Record<string, number> = {};
    const sourceDistribution: Record<string, number> = {};
    const errorPatterns: Record<string, { count: number; examples: string[] }> = {};
    const slowRequests: ServerLogEntry[] = [];
    const securityEvents: ServerLogEntry[] = [];
    
    // Detect log format
    let detectedFormat = 'Unknown';
    let formatConfidence = 0;
    
    if (entries.length > 0) {
      const firstEntry = entries[0];
      if (firstEntry.thread && firstEntry.source.includes('com.example')) {
        detectedFormat = 'Java (Log4j/Logback)';
        formatConfidence = 95;
      } else if (firstEntry.source && firstEntry.source.includes('service')) {
        detectedFormat = 'Python (Standard Logging)';
        formatConfidence = 90;
      } else if (firstEntry.timestamp && firstEntry.timestamp.includes('T')) {
        detectedFormat = 'JavaScript/Node.js (ISO Timestamp)';
        formatConfidence = 85;
      } else if (firstEntry.source === 'Winston') {
        detectedFormat = 'JavaScript (Winston/Express)';
        formatConfidence = 90;
      }
    }

    entries.forEach(entry => {
      // Time distribution (by hour)
      const hour = new Date(entry.timestamp).getHours();
      const hourKey = `${hour.toString().padStart(2, '0')}:00`;
      timeDistribution[hourKey] = (timeDistribution[hourKey] || 0) + 1;

      // Level distribution
      levelDistribution[entry.level] = (levelDistribution[entry.level] || 0) + 1;

      // Source distribution
      sourceDistribution[entry.source] = (sourceDistribution[entry.source] || 0) + 1;

      // Error patterns
      if (entry.level === 'ERROR') {
        const pattern = extractErrorPattern(entry.message);
        if (!errorPatterns[pattern]) {
          errorPatterns[pattern] = { count: 0, examples: [] };
        }
        errorPatterns[pattern].count++;
        if (errorPatterns[pattern].examples.length < 3) {
          errorPatterns[pattern].examples.push(entry.message);
        }
      }

      // Performance analysis
      if (entry.responseTime && entry.responseTime > 1000) {
        slowRequests.push(entry);
      }

      // Security events
      if (isSecurityEvent(entry)) {
        securityEvents.push(entry);
      }
    });

    // Calculate performance metrics
    const responseTimes = entries.filter(e => e.responseTime).map(e => e.responseTime!);
    const avgResponseTime = responseTimes.length > 0 ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length : 0;

    // Generate hourly trends
    const hourlyTrends = Object.keys(timeDistribution).map(hour => ({
      hour,
      errors: entries.filter(e => e.level === 'ERROR' && new Date(e.timestamp).getHours().toString().padStart(2, '0') + ':00' === hour).length,
      warnings: entries.filter(e => e.level === 'WARN' && new Date(e.timestamp).getHours().toString().padStart(2, '0') + ':00' === hour).length,
      info: entries.filter(e => e.level === 'INFO' && new Date(e.timestamp).getHours().toString().padStart(2, '0') + ':00' === hour).length
    }));

    // Top sources
    const topSources = Object.entries(sourceDistribution)
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      entries,
      totalEntries: entries.length,
      errorCount: levelDistribution['ERROR'] || 0,
      warningCount: levelDistribution['WARN'] || 0,
      infoCount: levelDistribution['INFO'] || 0,
      debugCount: levelDistribution['DEBUG'] || 0,
      traceCount: levelDistribution['TRACE'] || 0,
      timeDistribution,
      levelDistribution,
      sourceDistribution,
      errorPatterns: Object.entries(errorPatterns)
        .map(([pattern, data]) => ({ pattern, ...data }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10),
      performanceMetrics: {
        avgResponseTime,
        maxResponseTime: Math.max(...responseTimes, 0),
        minResponseTime: Math.min(...responseTimes, 0),
        slowRequests: slowRequests.slice(0, 20)
      },
      securityEvents,
      topSources,
      hourlyTrends,
      detectedFormat,
      parsingStats: {
        totalLines: entries.length,
        parsedLines: entries.length,
        failedLines: 0,
        formatConfidence
      }
    };
  };

  const extractErrorPattern = (message: string): string => {
    // Extract HTTP status code patterns (comprehensive list)
    // Client-side errors (4xx)
    if (message.includes('400')) return 'HTTP 400 Bad Request';
    if (message.includes('401')) return 'HTTP 401 Unauthorized';
    if (message.includes('402')) return 'HTTP 402 Payment Required';
    if (message.includes('403')) return 'HTTP 403 Forbidden';
    if (message.includes('404')) return 'HTTP 404 Not Found';
    if (message.includes('405')) return 'HTTP 405 Method Not Allowed';
    if (message.includes('406')) return 'HTTP 406 Not Acceptable';
    if (message.includes('407')) return 'HTTP 407 Proxy Authentication Required';
    if (message.includes('408')) return 'HTTP 408 Request Timeout';
    if (message.includes('409')) return 'HTTP 409 Conflict';
    if (message.includes('410')) return 'HTTP 410 Gone';
    if (message.includes('411')) return 'HTTP 411 Length Required';
    if (message.includes('412')) return 'HTTP 412 Precondition Failed';
    if (message.includes('413')) return 'HTTP 413 Payload Too Large';
    if (message.includes('414')) return 'HTTP 414 URI Too Long';
    if (message.includes('415')) return 'HTTP 415 Unsupported Media Type';
    if (message.includes('416')) return 'HTTP 416 Range Not Satisfiable';
    if (message.includes('417')) return 'HTTP 417 Expectation Failed';
    if (message.includes('418')) return 'HTTP 418 I\'m a teapot';
    if (message.includes('421')) return 'HTTP 421 Misdirected Request';
    if (message.includes('422')) return 'HTTP 422 Unprocessable Entity';
    if (message.includes('423')) return 'HTTP 423 Locked';
    if (message.includes('424')) return 'HTTP 424 Failed Dependency';
    if (message.includes('425')) return 'HTTP 425 Too Early';
    if (message.includes('426')) return 'HTTP 426 Upgrade Required';
    if (message.includes('428')) return 'HTTP 428 Precondition Required';
    if (message.includes('429')) return 'HTTP 429 Too Many Requests';
    if (message.includes('431')) return 'HTTP 431 Request Header Fields Too Large';
    if (message.includes('451')) return 'HTTP 451 Unavailable For Legal Reasons';
    
    // Server-side errors (5xx)
    if (message.includes('500')) return 'HTTP 500 Internal Server Error';
    if (message.includes('501')) return 'HTTP 501 Not Implemented';
    if (message.includes('502')) return 'HTTP 502 Bad Gateway';
    if (message.includes('503')) return 'HTTP 503 Service Unavailable';
    if (message.includes('504')) return 'HTTP 504 Gateway Timeout';
    if (message.includes('505')) return 'HTTP 505 HTTP Version Not Supported';
    if (message.includes('506')) return 'HTTP 506 Variant Also Negotiates';
    if (message.includes('507')) return 'HTTP 507 Insufficient Storage';
    if (message.includes('508')) return 'HTTP 508 Loop Detected';
    if (message.includes('510')) return 'HTTP 510 Not Extended';
    if (message.includes('511')) return 'HTTP 511 Network Authentication Required';
    
    // Common Java exceptions
    if (message.includes('NullPointerException')) return 'NullPointerException';
    if (message.includes('SQLException')) return 'SQLException';
    if (message.includes('TimeoutException')) return 'TimeoutException';
    if (message.includes('Connection refused')) return 'Connection refused';
    if (message.includes('ConnectException')) return 'Connection Error';
    if (message.includes('SocketTimeoutException')) return 'Socket Timeout';
    if (message.includes('OutOfMemoryError')) return 'Out of Memory Error';
    if (message.includes('ClassNotFoundException')) return 'Class Not Found';
    if (message.includes('IllegalArgumentException')) return 'Illegal Argument';
    if (message.includes('SecurityException')) return 'Security Exception';
    if (message.includes('IOException')) return 'IO Exception';
    if (message.includes('RuntimeException')) return 'Runtime Exception';
    
    // Database errors - PostgreSQL
    if (message.includes('PostgreSQL error') || message.includes('psql:')) return 'PostgreSQL Error';
    if (message.includes('connection refused') && (message.includes('PostgreSQL') || message.includes('postgres') || message.includes('psql'))) return 'PostgreSQL Connection Refused';
    if (message.includes('duplicate key violates unique constraint')) return 'PostgreSQL Duplicate Key Error';
    if (message.includes('too many connections')) return 'PostgreSQL Too Many Connections';
    if (message.includes('database does not exist')) return 'PostgreSQL Database Not Found';
    if (message.includes('role does not exist')) return 'PostgreSQL Role Not Found';
    if (message.includes('permission denied for')) return 'PostgreSQL Permission Denied';
    if (message.includes('could not connect to server')) return 'PostgreSQL Connection Failed';
    if (message.includes('server closed the connection unexpectedly')) return 'PostgreSQL Connection Lost';
    if (message.includes('relation does not exist')) return 'PostgreSQL Table Not Found';
    if (message.includes('column does not exist')) return 'PostgreSQL Column Not Found';
    if (message.includes('syntax error at or near')) return 'PostgreSQL Syntax Error';
    if (message.includes('invalid input syntax')) return 'PostgreSQL Invalid Input';
    if (message.includes('violates foreign key constraint')) return 'PostgreSQL Foreign Key Violation';
    if (message.includes('violates not-null constraint')) return 'PostgreSQL Not-Null Violation';
    if (message.includes('violates check constraint')) return 'PostgreSQL Check Constraint Violation';
    if (message.includes('deadlock detected')) return 'PostgreSQL Deadlock';
    if (message.includes('lock timeout')) return 'PostgreSQL Lock Timeout';
    if (message.includes('out of shared memory')) return 'PostgreSQL Out of Memory';
    
    // Database errors - MySQL
    if (message.includes('MySQL error') || message.includes('mysql:')) return 'MySQL Error';
    if (message.includes('Access denied for user')) return 'MySQL Access Denied';
    if (message.includes('Unknown database')) return 'MySQL Database Not Found';
    if (message.includes('Table doesn\'t exist')) return 'MySQL Table Not Found';
    if (message.includes('Unknown column')) return 'MySQL Column Not Found';
    if (message.includes('Duplicate entry')) return 'MySQL Duplicate Entry';
    if (message.includes('Data too long for column')) return 'MySQL Data Too Long';
    if (message.includes('Cannot add or update a child row')) return 'MySQL Foreign Key Error';
    if (message.includes('Cannot delete or update a parent row')) return 'MySQL Foreign Key Constraint';
    if (message.includes('Lost connection to MySQL server')) return 'MySQL Connection Lost';
    if (message.includes('Too many connections')) return 'MySQL Too Many Connections';
    
    // Database errors - MongoDB
    if (message.includes('MongoDB error') || message.includes('mongo:')) return 'MongoDB Error';
    if (message.includes('Authentication failed')) return 'MongoDB Authentication Failed';
    if (message.includes('not authorized')) return 'MongoDB Authorization Error';
    if (message.includes('connection refused') && message.includes('mongo')) return 'MongoDB Connection Refused';
    if (message.includes('network timeout')) return 'MongoDB Network Timeout';
    if (message.includes('duplicate key error')) return 'MongoDB Duplicate Key';
    if (message.includes('validation failed')) return 'MongoDB Validation Error';
    if (message.includes('index build failed')) return 'MongoDB Index Build Failed';
    
    // Database errors - Oracle
    if (message.includes('ORA-')) {
      const oraMatch = message.match(/ORA-(\d+)/);
      if (oraMatch) return `Oracle Error ORA-${oraMatch[1]}`;
      return 'Oracle Database Error';
    }
    
    // Database errors - SQL Server
    if (message.includes('SQL Server') || message.includes('MSSQL')) return 'SQL Server Error';
    if (message.includes('Login failed for user')) return 'SQL Server Login Failed';
    if (message.includes('Invalid object name')) return 'SQL Server Invalid Object';
    if (message.includes('Cannot open database')) return 'SQL Server Database Access Error';
    
    // Generic database errors
    if (message.includes('Deadlock')) return 'Database Deadlock';
    if (message.includes('Lock timeout')) return 'Database Lock Timeout';
    if (message.includes('Connection pool')) return 'Connection Pool Error';
    if (message.includes('SQLException')) return 'SQL Exception';
    if (message.includes('database connection')) return 'Database Connection Error';
     if (message.includes('transaction')) return 'Database Transaction Error';
    
    // Authentication/Authorization errors
    if (message.includes('Authentication failed')) return 'Authentication Failed';
    if (message.includes('Access denied')) return 'Access Denied';
    if (message.includes('Permission denied')) return 'Permission Denied';
    if (message.includes('Invalid token')) return 'Invalid Token';
    if (message.includes('Token expired')) return 'Token Expired';
    
    // Network errors
    if (message.includes('Network unreachable')) return 'Network Unreachable';
    if (message.includes('Host unreachable')) return 'Host Unreachable';
    if (message.includes('Connection reset')) return 'Connection Reset';
    
    // Extract class names from stack traces
    const classMatch = message.match(/at\s+([a-zA-Z0-9_.]+)\./); 
    if (classMatch) return `${classMatch[1]} Error`;
    
    return 'Unknown Error';
  };

  const isSecurityEvent = (entry: ServerLogEntry): boolean => {
    const securityKeywords = [
      'authentication', 'authorization', 'login', 'logout', 'password', 'token',
      'session', 'csrf', 'xss', 'injection', 'sql', 'unauthorized', 'forbidden',
      'brute force', 'suspicious', 'malicious', 'attack'
    ];
    
    return entry.message && securityKeywords.some(keyword => 
      entry.message.toLowerCase().includes(keyword.toLowerCase())
    );
  };

  const filteredEntries = useMemo(() => {
    if (!logAnalysis) return [];
    
    return logAnalysis.entries.filter(entry => {
      const matchesSearch = !searchTerm || 
        (entry.message && entry.message.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (entry.source && entry.source.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesLevel = levelFilter === 'ALL' || entry.level === levelFilter;
      const matchesSource = sourceFilter === 'ALL' || entry.source === sourceFilter;
      
      return matchesSearch && matchesLevel && matchesSource;
    });
  }, [logAnalysis, searchTerm, levelFilter, sourceFilter]);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  if (!logAnalysis) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No log data</h3>
            <p className="mt-1 text-sm text-gray-500">
              Upload a server log file to begin analysis
            </p>
            <div className="mt-6">
              <input
                ref={fileInputRef}
                type="file"
                accept=".log,.txt,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isUploading ? (
                  <>
                    <Upload className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Log File
                  </>
                )}
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Supports .log, .txt, and .json files
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Server Log Analyzer</h1>
            <p className="text-gray-600">Analysis of {logAnalysis.totalEntries.toLocaleString()} log entries</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <Upload className="w-4 h-4 mr-2 inline" />
              Upload New Log
            </button>
            <button
              onClick={() => {/* TODO: Export functionality */}}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <Download className="w-4 h-4 mr-2 inline" />
              Export Report
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-64">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search log messages..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="min-w-32">
            <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="ALL">All Levels</option>
              <option value="ERROR">Error</option>
              <option value="WARN">Warning</option>
              <option value="INFO">Info</option>
              <option value="DEBUG">Debug</option>
              <option value="TRACE">Trace</option>
            </select>
          </div>
          <div className="min-w-32">
            <label className="block text-sm font-medium text-gray-700 mb-2">Source</label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="ALL">All Sources</option>
              {Object.keys(logAnalysis.sourceDistribution).map(source => (
                <option key={source} value={source}>{source}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Format Detection */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Log Format Detection</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm font-medium text-gray-500">Detected Format</div>
            <div className="text-lg font-semibold text-blue-600">{logAnalysis.detectedFormat}</div>
          </div>
          <div>
            <div className="text-sm font-medium text-gray-500">Format Confidence</div>
            <div className="text-lg font-semibold text-green-600">{logAnalysis.parsingStats.formatConfidence}%</div>
          </div>
          <div>
            <div className="text-sm font-medium text-gray-500">Total Lines</div>
            <div className="text-lg font-semibold text-gray-900">{logAnalysis.parsingStats.totalLines}</div>
          </div>
          <div>
            <div className="text-sm font-medium text-gray-500">Successfully Parsed</div>
            <div className="text-lg font-semibold text-green-600">{logAnalysis.parsingStats.parsedLines}</div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Errors</p>
              <p className="text-2xl font-semibold text-red-600">{logAnalysis.errorCount.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Warnings</p>
              <p className="text-2xl font-semibold text-yellow-600">{logAnalysis.warningCount.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Info className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Info</p>
              <p className="text-2xl font-semibold text-blue-600">{logAnalysis.infoCount.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Activity className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Avg Response</p>
              <p className="text-2xl font-semibold text-green-600">
                {logAnalysis.performanceMetrics.avgResponseTime.toFixed(0)}ms
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Log Level Distribution */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('levelDistribution')}>
          <h2 className="text-lg font-semibold">Log Level Distribution</h2>
          {expandedSection === 'levelDistribution' ? <span>▼</span> : <span>▶</span>}
        </div>
        {expandedSection === 'levelDistribution' && (
          <div className="mt-4">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={Object.entries(logAnalysis.levelDistribution).map(([level, count]) => ({
                    name: level,
                    value: count
                  }))}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {Object.entries(logAnalysis.levelDistribution).map(([level], index) => (
                    <Cell key={level} fill={getLevelColor(level)} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Hourly Trends */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('hourlyTrends')}>
          <h2 className="text-lg font-semibold">Hourly Trends</h2>
          {expandedSection === 'hourlyTrends' ? <span>▼</span> : <span>▶</span>}
        </div>
        {expandedSection === 'hourlyTrends' && (
          <div className="mt-4">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={logAnalysis.hourlyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="errors" stackId="1" stroke="#ef4444" fill="#fecaca" name="Errors" />
                <Area type="monotone" dataKey="warnings" stackId="1" stroke="#f59e0b" fill="#fef3c7" name="Warnings" />
                <Area type="monotone" dataKey="info" stackId="1" stroke="#3b82f6" fill="#dbeafe" name="Info" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Error Patterns */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('errorPatterns')}>
          <h2 className="text-lg font-semibold">Top Error Patterns</h2>
          {expandedSection === 'errorPatterns' ? <span>▼</span> : <span>▶</span>}
        </div>
        {expandedSection === 'errorPatterns' && (
          <div className="mt-4">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={logAnalysis.errorPatterns}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="pattern" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#ef4444" name="Count" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4">
              <h3 className="text-md font-semibold mb-2">Error Pattern Details</h3>
              <div className="space-y-2">
                {logAnalysis.errorPatterns.map((pattern, index) => (
                  <div key={index} className="border rounded-lg p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{pattern.pattern}</span>
                      <span className="text-sm text-gray-500">{pattern.count} occurrences</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <strong>Examples:</strong>
                      <ul className="mt-1 ml-4 list-disc">
                        {pattern.examples.map((example, i) => (
                          <li key={i} className="truncate">{example}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Log Entries Table */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('logEntries')}>
          <h2 className="text-lg font-semibold">Log Entries ({filteredEntries.length})</h2>
          {expandedSection === 'logEntries' ? <span>▼</span> : <span>▶</span>}
        </div>
        {expandedSection === 'logEntries' && (
          <div className="mt-4">
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Level</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredEntries.slice(0, 100).map((entry, index) => (
                    <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                        {new Date(entry.timestamp).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getLevelBadgeClass(entry.level)}`}>
                          {entry.level}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate">
                        {entry.source}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="max-w-md">
                          <div className="truncate">{entry.message}</div>
                          {entry.exception && (
                            <details className="mt-1">
                              <summary className="text-xs text-red-600 cursor-pointer">Show exception</summary>
                              <div className="mt-1 text-xs text-gray-500 font-mono whitespace-pre-wrap max-h-32 overflow-y-auto bg-gray-50 p-2 rounded">
                                {entry.exception}
                              </div>
                            </details>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredEntries.length > 100 && (
                <div className="p-4 text-center text-gray-500">
                  Showing first 100 entries of {filteredEntries.length} total
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".log,.txt,.json"
        onChange={handleFileUpload}
        className="hidden"
      />
    </div>
  );
};

const getLevelColor = (level: string): string => {
  switch (level) {
    case 'ERROR': return '#ef4444';
    case 'WARN': return '#f59e0b';
    case 'INFO': return '#3b82f6';
    case 'DEBUG': return '#10b981';
    case 'TRACE': return '#8b5cf6';
    default: return '#6b7280';
  }
};

const getLevelBadgeClass = (level: string): string => {
  switch (level) {
    case 'ERROR': return 'bg-red-100 text-red-800';
    case 'WARN': return 'bg-yellow-100 text-yellow-800';
    case 'INFO': return 'bg-blue-100 text-blue-800';
    case 'DEBUG': return 'bg-green-100 text-green-800';
    case 'TRACE': return 'bg-purple-100 text-purple-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};
