import { LogEntry, LogAnalysis } from '../types';

const LOG_PATTERNS = {
  // Standard Java application logs (matches sample files)
  javaStandard: /^(\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2},\d{3})\s+(\w+)\s+\[([^\]]+)\]\s+(.+?)\s+-\s+(.+)$/,
  
  // Java logs with dot separator (test-errors.log format)
  javaDot: /^(\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}\.\d{3})\s+(\w+)\s+\[([^\]]+)\]\s+(.+?)\s+-\s+(.+)$/,
  
  // Apache/Tomcat logs
  tomcat: /^(\d{2}-\w{3}-\d{4}\s\d{2}:\d{2}:\d{2}\.\d{3})\s+(\w+)\s+\[(.+?)\]\s+(.+)$/,
  
  // Standard application logs (fallback)
  standard: /^(\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}(?:[.,]\d+)?)\s+(\w+)\s+(.+?)(?:\s+-\s+(.+))?$/,
  
  // JMeter logs
  jmeter: /^(\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2},\d{3})\s+(\w+)\s+\[(.+?)\]\s+(.+)$/,
  
  // Spring Boot logs
  springBoot: /^(\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}\.\d{3})\s+(\w+)\s+\d+\s+---\s+\[\s*(.+?)\s*\]\s+(.+?)\s*:\s+(.+)$/,
  
  // Nginx/Apache access logs
  accessLog: /^(\S+)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+"([^"]+)"\s+(\d+)\s+(\d+)\s*(.*)$/,
  
  // Generic error pattern
  error: /^(\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:[.,]\d+)?(?:Z|[+-]\d{2}:\d{2})?)\s*(?:\[([^\]]+)\])?\s*(\w+)?\s*[:\-]?\s*(.+)$/,
  
  // Stack trace pattern
  stackTrace: /^\s+at\s+(.+)$/,
  
  // Caused by pattern
  causedBy: /^Caused by:\s+(.+)$/
};

const ERROR_KEYWORDS = [
  'error', 'exception', 'failed', 'failure', 'timeout', 'refused', 'denied',
  'invalid', 'unauthorized', 'forbidden', 'not found', 'internal server error',
  'bad request', 'service unavailable', 'gateway timeout', 'connection reset',
  'null pointer', 'out of memory', 'stack overflow', 'deadlock'
];

const WARNING_KEYWORDS = [
  'warn', 'warning', 'deprecated', 'retry', 'fallback', 'slow', 'performance',
  'memory usage', 'disk space', 'connection pool', 'queue full'
];

function detectLogLevel(line: string, extractedLevel?: string): string {
  if (extractedLevel) {
    return extractedLevel.toUpperCase();
  }
  
  if (!line || typeof line !== 'string') {
    return 'INFO';
  }
  
  const lowerLine = line.toLowerCase();
  
  if (ERROR_KEYWORDS.some(keyword => lowerLine.includes(keyword))) {
    return 'ERROR';
  }
  
  if (WARNING_KEYWORDS.some(keyword => lowerLine.includes(keyword))) {
    return 'WARN';
  }
  
  return 'INFO';
}

function extractSource(line: string, match: RegExpMatchArray, patternType: string): string {
  switch (patternType) {
    case 'javaStandard':
      return match[3] || 'unknown';
    case 'springBoot':
      return match[3] || 'unknown';
    case 'jmeter':
    case 'tomcat':
      return match[3] || 'unknown';
    case 'accessLog':
      return 'access';
    default:
      // Try to extract class name or component
      const classMatch = line.match(/([A-Z][a-zA-Z0-9]*(?:\.[A-Z][a-zA-Z0-9]*)*)/);
      return classMatch ? classMatch[1] : 'application';
  }
}

export const parseLogFile = async (file: File): Promise<LogAnalysis> => {
  try {
    const text = await file.text();
    const lines = text.split('\n');
    const entries: LogEntry[] = [];
    let currentEntry: LogEntry | null = null;
    let stackTrace = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;

      // Check for stack trace or caused by
      const stackTraceMatch = line.match(LOG_PATTERNS.stackTrace);
      const causedByMatch = line.match(LOG_PATTERNS.causedBy);
      
      if ((stackTraceMatch || causedByMatch) && currentEntry) {
        stackTrace += line + '\n';
        continue;
      }

      // If we have accumulated stack trace, add it to current entry
      if (currentEntry && stackTrace) {
        currentEntry.details = (currentEntry.details || '') + '\n' + stackTrace.trim();
        stackTrace = '';
      }

      // Try different log patterns
      let match: RegExpMatchArray | null = null;
      let patternType = '';

      for (const [type, pattern] of Object.entries(LOG_PATTERNS)) {
        if (type === 'stackTrace' || type === 'causedBy') continue;
        
        match = line.match(pattern);
        if (match) {
          patternType = type;
          break;
        }
      }

      if (match) {
        let timestamp, level, message, source;

        switch (patternType) {
          case 'javaStandard':
          case 'javaDot':
            timestamp = match[1];
            level = match[2];
            source = match[3];
            message = match[5];
            break;
          case 'springBoot':
            timestamp = match[1];
            level = match[2];
            source = match[3];
            message = match[5];
            break;
          case 'accessLog':
            timestamp = match[2];
            level = parseInt(match[4]) >= 400 ? 'ERROR' : 'INFO';
            source = 'access';
            message = `${match[3]} - Status: ${match[4]} - Size: ${match[5]}`;
            break;
          case 'tomcat':
          case 'jmeter':
            timestamp = match[1];
            level = match[2];
            source = match[3];
            message = match[4];
            break;
          case 'standard':
            timestamp = match[1];
            level = match[2];
            message = match[3];
            source = extractSource(line, match, patternType);
            break;
          case 'error':
            timestamp = match[1];
            level = match[3] || detectLogLevel(line);
            source = match[2] || extractSource(line, match, patternType);
            message = match[4];
            break;
          default:
            timestamp = match[1];
            level = match[2] || detectLogLevel(line);
            message = match[3] || line;
            source = extractSource(line, match, patternType);
        }

        // Normalize timestamp format
        if (timestamp) {
          timestamp = timestamp.replace(/[,.](\d{3})/, '.$1');
        }

        // Detect log level if not explicitly found
        if (!level || level === 'undefined') {
          level = detectLogLevel(message || line);
        }

        currentEntry = {
          timestamp: timestamp || new Date().toISOString(),
          level: level.toUpperCase(),
          message: message || line,
          source: source || 'unknown'
        };
        
        entries.push(currentEntry);
      } else {
        // If no pattern matches, treat as continuation of previous entry or standalone
        if (currentEntry) {
          currentEntry.details = (currentEntry.details || '') + '\n' + line;
        } else {
          // Create a generic entry
          currentEntry = {
            timestamp: new Date().toISOString(),
            level: detectLogLevel(line),
            message: line,
            source: 'unknown'
          };
          entries.push(currentEntry);
        }
      }
    }

    // Add any remaining stack trace
    if (currentEntry && stackTrace) {
      currentEntry.details = (currentEntry.details || '') + '\n' + stackTrace.trim();
    }

    // Process the log entries for analysis
    const errorCount = entries.filter(e => e.level === 'ERROR').length;
    const warningCount = entries.filter(e => e.level === 'WARN' || e.level === 'WARNING').length;

    // Calculate source distribution
    const sourceDistribution = entries.reduce((acc, entry) => {
      const source = entry.source || 'unknown';
      acc[source] = (acc[source] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calculate time distribution (by hour)
    const timeDistribution = entries.reduce((acc, entry) => {
      try {
        const date = new Date(entry.timestamp);
        const hour = date.getHours().toString().padStart(2, '0');
        acc[hour] = (acc[hour] || 0) + 1;
      } catch (e) {
        // If timestamp parsing fails, extract hour from string
        const hourMatch = entry.timestamp.match(/(\d{2}):\d{2}:\d{2}/);
        const hour = hourMatch ? hourMatch[1] : '00';
        acc[hour] = (acc[hour] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    return {
      entries: entries.slice(0, 1000), // Limit to first 1000 entries for performance
      errorCount,
      warningCount,
      sourceDistribution,
      timeDistribution
    };
  } catch (error) {
    throw new Error(`Failed to parse log file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};