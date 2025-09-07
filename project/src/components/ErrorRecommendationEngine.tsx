import React, { useState, useMemo } from 'react';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Database, 
  Shield, 
  Wifi, 
  Server, 
  Code, 
  Settings, 
  TrendingUp,
  Lightbulb,
  Target,
  Zap,
  FileText,
  ExternalLink
} from 'lucide-react';

interface ErrorRecommendationEngineProps {
  logAnalysis?: any;
}

interface ErrorPattern {
  id: string;
  pattern: RegExp;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  rootCause: string;
  recommendations: Recommendation[];
  preventionTips: string[];
  relatedErrors: string[];
  estimatedImpact: string;
  urgency: number; // 1-10 scale
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  steps: string[];
  priority: 'immediate' | 'high' | 'medium' | 'low';
  estimatedTime: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'code' | 'config' | 'infrastructure' | 'monitoring';
  resources?: { title: string; url: string }[];
}

const ERROR_PATTERNS: ErrorPattern[] = [
  // Database Connection Errors
  {
    id: 'db-connection-timeout',
    pattern: /Failed to connect to database.*Connection timed out|Lost connection to.*server/i,
    category: 'Database',
    severity: 'critical',
    title: 'Database Connection Timeout',
    description: 'Unable to establish connection to database server',
    rootCause: 'Network issues, database server overload, or misconfigured connection parameters',
    estimatedImpact: 'Critical - Application cannot access data',
    urgency: 10,
    recommendations: [
      {
        id: 'check-db-connectivity',
        title: 'Verify Database Connectivity',
        description: 'Check network connectivity and database server status',
        steps: [
          'Verify database server is running and accessible',
          'Check network connectivity between app and database',
          'Validate connection string parameters',
          'Test connection with database client tools'
        ],
        priority: 'immediate',
        estimatedTime: '15-30 minutes',
        difficulty: 'easy',
        category: 'infrastructure'
      }
    ],
    preventionTips: [
      'Implement connection pooling with proper timeout settings',
      'Set up database monitoring and alerting',
      'Use connection retry logic with exponential backoff'
    ],
    relatedErrors: ['Connection refused', 'Network timeout']
  },
  {
    id: 'db-pool-exhausted',
    pattern: /Could not get a connection from the pool.*Pool exhausted/i,
    category: 'Database',
    severity: 'high',
    title: 'Database Connection Pool Exhausted',
    description: 'All available database connections are in use',
    rootCause: 'High concurrent load or connections not being properly released',
    estimatedImpact: 'High - New requests cannot access database',
    urgency: 9,
    recommendations: [
      {
        id: 'increase-pool-size',
        title: 'Optimize Connection Pool',
        description: 'Adjust pool size and connection management',
        steps: [
          'Increase maximum pool size if resources allow',
          'Review connection timeout settings',
          'Ensure connections are properly closed in finally blocks',
          'Monitor connection usage patterns'
        ],
        priority: 'immediate',
        estimatedTime: '1-2 hours',
        difficulty: 'medium',
        category: 'config'
      }
    ],
    preventionTips: [
      'Use try-with-resources for automatic connection cleanup',
      'Monitor connection pool metrics',
      'Implement connection leak detection'
    ],
    relatedErrors: ['Connection timeout', 'Resource exhaustion']
  },
  {
    id: 'db-auth-failed',
    pattern: /password authentication failed|Access denied for user/i,
    category: 'Database',
    severity: 'critical',
    title: 'Database Authentication Failed',
    description: 'Invalid credentials or insufficient permissions',
    rootCause: 'Incorrect username/password or expired credentials',
    estimatedImpact: 'Critical - Cannot access database',
    urgency: 10,
    recommendations: [
      {
        id: 'verify-credentials',
        title: 'Verify Database Credentials',
        description: 'Check and update database authentication',
        steps: [
          'Verify username and password are correct',
          'Check if user account is locked or expired',
          'Validate user permissions on target database',
          'Update connection string with correct credentials'
        ],
        priority: 'immediate',
        estimatedTime: '15-30 minutes',
        difficulty: 'easy',
        category: 'config'
      }
    ],
    preventionTips: [
      'Use environment variables for credentials',
      'Implement credential rotation policies',
      'Monitor authentication failures'
    ],
    relatedErrors: ['Access denied', 'Login failed']
  },
  {
    id: 'sql-syntax-error',
    pattern: /syntax error at or near|Unknown column.*in.*field list|relation.*does not exist/i,
    category: 'Database',
    severity: 'medium',
    title: 'SQL Syntax or Schema Error',
    description: 'Invalid SQL query or missing database objects',
    rootCause: 'Malformed SQL query or schema mismatch',
    estimatedImpact: 'Medium - Specific queries fail',
    urgency: 6,
    recommendations: [
      {
        id: 'fix-sql-query',
        title: 'Fix SQL Query',
        description: 'Correct SQL syntax and validate schema',
        steps: [
          'Review the failing SQL query for syntax errors',
          'Verify table and column names exist in database',
          'Check for typos in field names',
          'Test query in database client before deployment'
        ],
        priority: 'high',
        estimatedTime: '30-60 minutes',
        difficulty: 'easy',
        category: 'code'
      }
    ],
    preventionTips: [
      'Use database migration tools for schema changes',
      'Implement query validation in development',
      'Use ORM tools to reduce SQL errors'
    ],
    relatedErrors: ['Table not found', 'Column not found']
  },
  {
    id: 'null-pointer-exception',
    pattern: /NullPointerException|Cannot invoke.*on null|Cannot read properties of undefined/i,
    category: 'Code Quality',
    severity: 'high',
    title: 'Null Pointer Exception',
    description: 'Application attempting to use a null reference',
    rootCause: 'Missing null checks or improper initialization',
    estimatedImpact: 'High - Can cause application crashes and poor user experience',
    urgency: 8,
    recommendations: [
      {
        id: 'add-null-checks',
        title: 'Add Null Safety Checks',
        description: 'Implement proper null validation before object usage',
        steps: [
          'Identify the line causing the NPE from stack trace',
          'Add null checks before calling methods on objects',
          'Use Optional<T> for potentially null values',
          'Initialize objects properly in constructors'
        ],
        priority: 'immediate',
        estimatedTime: '30-60 minutes',
        difficulty: 'easy',
        category: 'code',
        resources: [
          { title: 'Java Null Safety Best Practices', url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/op2.html' }
        ]
      },
      {
        id: 'implement-defensive-programming',
        title: 'Implement Defensive Programming',
        description: 'Add comprehensive input validation and error handling',
        steps: [
          'Validate all method parameters',
          'Use @NonNull and @Nullable annotations',
          'Implement proper exception handling',
          'Add unit tests for edge cases'
        ],
        priority: 'high',
        estimatedTime: '2-4 hours',
        difficulty: 'medium',
        category: 'code'
      }
    ],
    preventionTips: [
      'Use static analysis tools like SpotBugs or SonarQube',
      'Enable compiler warnings for potential null pointer issues',
      'Follow defensive programming practices',
      'Write comprehensive unit tests'
    ],
    relatedErrors: ['IllegalArgumentException', 'ClassCastException']
  },
  {
    id: 'database-connection-pool-exhausted',
    pattern: /ConnectionPoolExhausted|Could not obtain connection from pool/i,
    category: 'Database',
    severity: 'critical',
    title: 'Database Connection Pool Exhausted',
    description: 'All database connections in the pool are in use',
    rootCause: 'Connection leaks, insufficient pool size, or high concurrent load',
    estimatedImpact: 'Critical - Application cannot access database, complete service disruption',
    urgency: 10,
    recommendations: [
      {
        id: 'increase-pool-size',
        title: 'Optimize Connection Pool Configuration',
        description: 'Adjust pool size and timeout settings',
        steps: [
          'Increase maximum pool size (hikari.maximum-pool-size)',
          'Adjust connection timeout (hikari.connection-timeout)',
          'Set appropriate idle timeout (hikari.idle-timeout)',
          'Configure leak detection threshold'
        ],
        priority: 'immediate',
        estimatedTime: '15-30 minutes',
        difficulty: 'easy',
        category: 'config'
      },
      {
        id: 'fix-connection-leaks',
        title: 'Identify and Fix Connection Leaks',
        description: 'Find and resolve unclosed database connections',
        steps: [
          'Enable connection leak detection in HikariCP',
          'Review code for proper try-with-resources usage',
          'Ensure all connections are closed in finally blocks',
          'Add monitoring for active connections'
        ],
        priority: 'immediate',
        estimatedTime: '1-3 hours',
        difficulty: 'medium',
        category: 'code'
      }
    ],
    preventionTips: [
      'Always use try-with-resources for database connections',
      'Monitor connection pool metrics regularly',
      'Set up alerts for high connection usage',
      'Implement connection pooling best practices'
    ],
    relatedErrors: ['SocketTimeoutException', 'SQLException']
  },
  {
    id: 'authentication-failure',
    pattern: /Authentication failed|Invalid.*JWT token|Unauthorized/i,
    category: 'Security',
    severity: 'high',
    title: 'Authentication Failure',
    description: 'User authentication or token validation failed',
    rootCause: 'Expired tokens, invalid credentials, or misconfigured authentication',
    estimatedImpact: 'High - Users cannot access protected resources',
    urgency: 7,
    recommendations: [
      {
        id: 'implement-token-refresh',
        title: 'Implement Token Refresh Mechanism',
        description: 'Add automatic token refresh for expired JWT tokens',
        steps: [
          'Implement refresh token endpoint',
          'Add client-side token refresh logic',
          'Handle token expiration gracefully',
          'Update token storage mechanism'
        ],
        priority: 'high',
        estimatedTime: '2-4 hours',
        difficulty: 'medium',
        category: 'code'
      },
      {
        id: 'enhance-error-handling',
        title: 'Enhance Authentication Error Handling',
        description: 'Improve error messages and user experience',
        steps: [
          'Provide clear error messages to users',
          'Implement proper logout on authentication failure',
          'Add retry mechanisms for transient failures',
          'Log authentication attempts for security monitoring'
        ],
        priority: 'medium',
        estimatedTime: '1-2 hours',
        difficulty: 'easy',
        category: 'code'
      }
    ],
    preventionTips: [
      'Use secure token storage mechanisms',
      'Implement proper token expiration handling',
      'Monitor authentication failure rates',
      'Use HTTPS for all authentication endpoints'
    ],
    relatedErrors: ['403 Forbidden', '401 Unauthorized']
  },
  {
    id: 'socket-timeout',
    pattern: /SocketTimeoutException|Read timed out|Connection timeout/i,
    category: 'Network',
    severity: 'medium',
    title: 'Network Timeout',
    description: 'Network operation exceeded configured timeout',
    rootCause: 'Slow network, overloaded services, or insufficient timeout values',
    estimatedImpact: 'Medium - Degraded performance and user experience',
    urgency: 6,
    recommendations: [
      {
        id: 'optimize-timeouts',
        title: 'Optimize Timeout Configuration',
        description: 'Adjust timeout values based on service requirements',
        steps: [
          'Analyze typical response times for the service',
          'Increase timeout values appropriately',
          'Implement exponential backoff for retries',
          'Add circuit breaker pattern for failing services'
        ],
        priority: 'high',
        estimatedTime: '1-2 hours',
        difficulty: 'medium',
        category: 'config'
      },
      {
        id: 'implement-async-processing',
        title: 'Implement Asynchronous Processing',
        description: 'Use async patterns to handle long-running operations',
        steps: [
          'Convert synchronous calls to asynchronous',
          'Implement callback or webhook mechanisms',
          'Add progress tracking for long operations',
          'Use message queues for decoupling'
        ],
        priority: 'medium',
        estimatedTime: '4-8 hours',
        difficulty: 'hard',
        category: 'code'
      }
    ],
    preventionTips: [
      'Monitor service response times regularly',
      'Implement health checks for external services',
      'Use connection pooling for HTTP clients',
      'Set appropriate timeout values based on SLA requirements'
    ],
    relatedErrors: ['ConnectException', 'NoRouteToHostException']
  },
  {
    id: 'rate-limit-exceeded',
    pattern: /Too many requests|Rate limit|429/i,
    category: 'API Management',
    severity: 'medium',
    title: 'Rate Limit Exceeded',
    description: 'API rate limit threshold has been exceeded',
    rootCause: 'High request volume, missing rate limiting, or inefficient API usage',
    estimatedImpact: 'Medium - Temporary service degradation for affected users',
    urgency: 5,
    recommendations: [
      {
        id: 'implement-request-throttling',
        title: 'Implement Client-Side Request Throttling',
        description: 'Add intelligent request throttling and queuing',
        steps: [
          'Implement request queuing mechanism',
          'Add exponential backoff for rate-limited requests',
          'Cache responses to reduce API calls',
          'Implement request batching where possible'
        ],
        priority: 'high',
        estimatedTime: '2-3 hours',
        difficulty: 'medium',
        category: 'code'
      },
      {
        id: 'optimize-api-usage',
        title: 'Optimize API Usage Patterns',
        description: 'Reduce unnecessary API calls and improve efficiency',
        steps: [
          'Audit API call patterns for optimization opportunities',
          'Implement response caching strategies',
          'Use pagination for large data sets',
          'Combine multiple API calls where possible'
        ],
        priority: 'medium',
        estimatedTime: '3-5 hours',
        difficulty: 'medium',
        category: 'code'
      }
    ],
    preventionTips: [
      'Monitor API usage patterns and trends',
      'Implement proper caching strategies',
      'Use API analytics to identify optimization opportunities',
      'Set up alerts for approaching rate limits'
    ],
    relatedErrors: ['503 Service Unavailable', '502 Bad Gateway']
  },
  // Additional Database Errors
  {
    id: 'db-deadlock',
    pattern: /deadlock detected|Transaction was rolled back due to a deadlock/i,
    category: 'Database',
    severity: 'high',
    title: 'Database Deadlock',
    description: 'Multiple transactions are waiting for each other to release locks',
    rootCause: 'Concurrent transactions accessing resources in different orders',
    estimatedImpact: 'High - Transactions fail and may need retry',
    urgency: 7,
    recommendations: [
      {
        id: 'optimize-transaction-order',
        title: 'Optimize Transaction Ordering',
        description: 'Restructure transactions to avoid deadlocks',
        steps: [
          'Identify the conflicting transactions from logs',
          'Ensure consistent ordering of resource access',
          'Minimize transaction duration',
          'Implement deadlock retry logic'
        ],
        priority: 'high',
        estimatedTime: '2-4 hours',
        difficulty: 'medium',
        category: 'code'
      }
    ],
    preventionTips: [
      'Keep transactions short and focused',
      'Access tables in consistent order across transactions',
      'Use appropriate isolation levels'
    ],
    relatedErrors: ['Lock timeout', 'Transaction timeout']
  },
  {
    id: 'db-constraint-violation',
    pattern: /UniqueConstraintError|Duplicate entry.*for key|unique constraint.*violated|IntegrityError/i,
    category: 'Database',
    severity: 'medium',
    title: 'Database Constraint Violation',
    description: 'Data violates database integrity constraints',
    rootCause: 'Attempting to insert duplicate or invalid data',
    estimatedImpact: 'Medium - Data insertion/update operations fail',
    urgency: 5,
    recommendations: [
      {
        id: 'handle-constraint-violations',
        title: 'Handle Constraint Violations',
        description: 'Implement proper validation and error handling',
        steps: [
          'Add data validation before database operations',
          'Implement proper error handling for constraint violations',
          'Use upsert operations where appropriate',
          'Check for existing records before insertion'
        ],
        priority: 'medium',
        estimatedTime: '1-2 hours',
        difficulty: 'easy',
        category: 'code'
      }
    ],
    preventionTips: [
      'Validate data at application level before database operations',
      'Use database transactions appropriately',
      'Implement proper error handling for constraint violations'
    ],
    relatedErrors: ['Foreign key constraint', 'Check constraint violation']
  },
  {
    id: 'out-of-memory',
    pattern: /OutOfMemoryError|out of memory|OOM|MemoryError/i,
    category: 'System',
    severity: 'critical',
    title: 'Out of Memory Error',
    description: 'Application has exhausted available memory',
    rootCause: 'Memory leaks, large data processing, or insufficient heap size',
    estimatedImpact: 'Critical - Application crashes or becomes unresponsive',
    urgency: 9,
    recommendations: [
      {
        id: 'analyze-memory-usage',
        title: 'Analyze Memory Usage',
        description: 'Identify and fix memory issues',
        steps: [
          'Use memory profiling tools to identify leaks',
          'Review large object allocations',
          'Optimize data structures and algorithms',
          'Increase heap size if necessary'
        ],
        priority: 'immediate',
        estimatedTime: '4-8 hours',
        difficulty: 'hard',
        category: 'code'
      }
    ],
    preventionTips: [
      'Implement proper resource cleanup',
      'Use streaming for large data processing',
      'Monitor memory usage in production'
    ],
    relatedErrors: ['Heap space', 'GC overhead limit']
  },
  {
    id: 'stack-overflow',
    pattern: /StackOverflowError|Maximum call stack size exceeded/i,
    category: 'Code Quality',
    severity: 'high',
    title: 'Stack Overflow Error',
    description: 'Infinite recursion or excessive method call depth',
    rootCause: 'Recursive method without proper termination condition',
    estimatedImpact: 'High - Application thread crashes',
    urgency: 8,
    recommendations: [
      {
        id: 'fix-recursion',
        title: 'Fix Recursive Logic',
        description: 'Identify and correct infinite recursion',
        steps: [
          'Locate the recursive method from stack trace',
          'Add proper termination conditions',
          'Consider iterative alternatives',
          'Add recursion depth limits'
        ],
        priority: 'immediate',
        estimatedTime: '1-3 hours',
        difficulty: 'medium',
        category: 'code'
      }
    ],
    preventionTips: [
      'Always define base cases for recursive methods',
      'Use iterative solutions when possible',
      'Test with edge cases that might cause deep recursion'
    ],
    relatedErrors: ['Infinite loop', 'Deep recursion']
  },
  {
    id: 'index-out-of-bounds',
    pattern: /IndexOutOfBoundsException|list index out of range|Array index out of bounds/i,
    category: 'Code Quality',
    severity: 'medium',
    title: 'Index Out of Bounds',
    description: 'Attempting to access array/list element at invalid index',
    rootCause: 'Incorrect array bounds checking or off-by-one errors',
    estimatedImpact: 'Medium - Specific operations fail',
    urgency: 6,
    recommendations: [
      {
        id: 'add-bounds-checking',
        title: 'Add Bounds Checking',
        description: 'Implement proper array/list bounds validation',
        steps: [
          'Check array/list size before accessing elements',
          'Use enhanced for loops when possible',
          'Validate input parameters',
          'Add unit tests for boundary conditions'
        ],
        priority: 'high',
        estimatedTime: '30-60 minutes',
        difficulty: 'easy',
        category: 'code'
      }
    ],
    preventionTips: [
      'Always check collection size before accessing elements',
      'Use safe collection access methods',
      'Test with empty and single-element collections'
    ],
    relatedErrors: ['Array bounds', 'List access error']
  },
  {
    id: 'type-error',
    pattern: /TypeError|ClassCastException|Cannot cast.*to|Type mismatch/i,
    category: 'Code Quality',
    severity: 'medium',
    title: 'Type Error',
    description: 'Incorrect type casting or type mismatch',
    rootCause: 'Improper type casting or generic type issues',
    estimatedImpact: 'Medium - Type-related operations fail',
    urgency: 5,
    recommendations: [
      {
        id: 'fix-type-casting',
        title: 'Fix Type Casting',
        description: 'Implement proper type checking and casting',
        steps: [
          'Use instanceof checks before casting',
          'Implement proper generic type handling',
          'Add type validation for method parameters',
          'Use safe casting methods'
        ],
        priority: 'medium',
        estimatedTime: '1-2 hours',
        difficulty: 'medium',
        category: 'code'
      }
    ],
    preventionTips: [
      'Use generic types properly',
      'Implement type checking before casting',
      'Use modern language features for type safety'
    ],
    relatedErrors: ['Cast exception', 'Generic type error']
  },
  {
    id: 'file-not-found',
    pattern: /FileNotFoundException|No such file or directory|ENOENT/i,
    category: 'System',
    severity: 'medium',
    title: 'File Not Found',
    description: 'Required file or resource is missing',
    rootCause: 'Missing configuration files, resources, or incorrect file paths',
    estimatedImpact: 'Medium - File-dependent operations fail',
    urgency: 6,
    recommendations: [
      {
        id: 'verify-file-paths',
        title: 'Verify File Paths',
        description: 'Check and correct file path references',
        steps: [
          'Verify the file exists at the specified path',
          'Check file permissions and accessibility',
          'Use relative paths appropriately',
          'Implement fallback mechanisms for missing files'
        ],
        priority: 'high',
        estimatedTime: '30-60 minutes',
        difficulty: 'easy',
        category: 'config'
      }
    ],
    preventionTips: [
      'Use configuration management for file paths',
      'Implement file existence checks',
      'Provide default configurations'
    ],
    relatedErrors: ['Path not found', 'Access denied']
  },
  {
    id: 'json-parse-error',
    pattern: /JSON.*parse.*error|Invalid JSON|Unexpected token.*JSON|SyntaxError.*JSON/i,
    category: 'Data Processing',
    severity: 'medium',
    title: 'JSON Parse Error',
    description: 'Invalid JSON format or parsing issues',
    rootCause: 'Malformed JSON data or encoding issues',
    estimatedImpact: 'Medium - Data parsing operations fail',
    urgency: 5,
    recommendations: [
      {
        id: 'validate-json',
        title: 'Validate JSON Data',
        description: 'Implement proper JSON validation and error handling',
        steps: [
          'Validate JSON format before parsing',
          'Implement try-catch for JSON parsing',
          'Check data encoding and character sets',
          'Use JSON schema validation'
        ],
        priority: 'medium',
        estimatedTime: '1-2 hours',
        difficulty: 'easy',
        category: 'code'
      }
    ],
    preventionTips: [
      'Use JSON schema validation',
      'Implement proper error handling for parsing',
      'Validate data sources and formats'
    ],
    relatedErrors: ['Parse error', 'Invalid format']
  }
];

export const ErrorRecommendationEngine: React.FC<ErrorRecommendationEngineProps> = ({ logAnalysis }) => {
  const [selectedError, setSelectedError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'recommendations' | 'prevention' | 'monitoring'>('recommendations');

  const detectedErrors = useMemo(() => {
    if (!logAnalysis?.entries) return [];

    const errorMatches: Array<{ pattern: ErrorPattern; matches: any[]; count: number }> = [];

    ERROR_PATTERNS.forEach(pattern => {
      const matches = logAnalysis.entries.filter((entry: any) => 
        pattern.pattern.test(entry.message || entry.content || '')
      );
      
      if (matches.length > 0) {
        errorMatches.push({ pattern, matches, count: matches.length });
      }
    });

    return errorMatches.sort((a, b) => b.pattern.urgency - a.pattern.urgency);
  }, [logAnalysis]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'immediate': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'medium': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'hard': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return <Settings className="w-4 h-4 text-gray-500" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'code': return <Code className="w-4 h-4" />;
      case 'config': return <Settings className="w-4 h-4" />;
      case 'infrastructure': return <Server className="w-4 h-4" />;
      case 'monitoring': return <TrendingUp className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  if (!logAnalysis) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <Lightbulb className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">No Error Analysis Data</h3>
          <p className="mt-2 text-gray-500">Upload a log file to get intelligent error recommendations</p>
        </div>
      </div>
    );
  }

  if (detectedErrors.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <CheckCircle className="mx-auto h-12 w-12 text-green-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">No Critical Errors Detected</h3>
          <p className="mt-2 text-gray-500">Your logs look healthy! No immediate action required.</p>
        </div>
      </div>
    );
  }

  const selectedErrorData = selectedError ? detectedErrors.find(e => e.pattern.id === selectedError) : null;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Error Recommendation Engine</h1>
          <p className="text-gray-600">AI-powered error analysis and remediation suggestions</p>
        </div>
        <div className="flex items-center space-x-2">
          <Target className="w-5 h-5 text-blue-600" />
          <span className="text-sm font-medium text-blue-600">{detectedErrors.length} Issues Detected</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Error List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Detected Issues</h3>
              <p className="text-sm text-gray-500">Sorted by urgency and impact</p>
            </div>
            <div className="divide-y">
              {detectedErrors.map(({ pattern, count }) => (
                <div
                  key={pattern.id}
                  className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedError === pattern.id ? 'bg-blue-50 border-r-4 border-blue-500' : ''
                  }`}
                  onClick={() => setSelectedError(pattern.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          getSeverityColor(pattern.severity)
                        }`}>
                          {pattern.severity.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500">{count} occurrences</span>
                      </div>
                      <h4 className="font-medium text-gray-900 mb-1">{pattern.title}</h4>
                      <p className="text-sm text-gray-600">{pattern.category}</p>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className={`w-3 h-3 rounded-full ${
                        pattern.urgency >= 8 ? 'bg-red-500' :
                        pattern.urgency >= 6 ? 'bg-orange-500' :
                        pattern.urgency >= 4 ? 'bg-yellow-500' : 'bg-green-500'
                      }`} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Error Details */}
        <div className="lg:col-span-2">
          {selectedErrorData ? (
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-6 border-b">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">{selectedErrorData.pattern.title}</h3>
                    <p className="text-gray-600 mt-1">{selectedErrorData.pattern.description}</p>
                  </div>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                    getSeverityColor(selectedErrorData.pattern.severity)
                  }`}>
                    {selectedErrorData.pattern.severity.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Occurrences</p>
                    <p className="text-2xl font-bold text-red-600">{selectedErrorData.count}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Urgency Score</p>
                    <p className="text-2xl font-bold text-orange-600">{selectedErrorData.pattern.urgency}/10</p>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-yellow-800">Root Cause</p>
                      <p className="text-yellow-700 text-sm">{selectedErrorData.pattern.rootCause}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b">
                <nav className="flex space-x-8 px-6">
                  {[
                    { id: 'recommendations', label: 'Recommendations', icon: Lightbulb },
                    { id: 'prevention', label: 'Prevention', icon: Shield },
                    { id: 'monitoring', label: 'Monitoring', icon: TrendingUp }
                  ].map(tab => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                          activeTab === tab.id
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'recommendations' && (
                  <div className="space-y-6">
                    {selectedErrorData.pattern.recommendations.map((rec, index) => (
                      <div key={rec.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-start space-x-3">
                            {getCategoryIcon(rec.category)}
                            <div>
                              <h4 className="font-semibold text-gray-900">{rec.title}</h4>
                              <p className="text-gray-600 text-sm">{rec.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              getPriorityColor(rec.priority)
                            }`}>
                              {rec.priority.toUpperCase()}
                            </span>
                            {getDifficultyIcon(rec.difficulty)}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                          <div>
                            <span className="font-medium text-gray-700">Estimated Time:</span>
                            <span className="ml-2 text-gray-600">{rec.estimatedTime}</span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Difficulty:</span>
                            <span className="ml-2 text-gray-600 capitalize">{rec.difficulty}</span>
                          </div>
                        </div>

                        <div className="mb-4">
                          <h5 className="font-medium text-gray-900 mb-2">Implementation Steps:</h5>
                          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
                            {rec.steps.map((step, stepIndex) => (
                              <li key={stepIndex}>{step}</li>
                            ))}
                          </ol>
                        </div>

                        {rec.resources && rec.resources.length > 0 && (
                          <div>
                            <h5 className="font-medium text-gray-900 mb-2">Resources:</h5>
                            <div className="space-y-1">
                              {rec.resources.map((resource, resIndex) => (
                                <a
                                  key={resIndex}
                                  href={resource.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 text-sm"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>{resource.title}</span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'prevention' && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-4">Prevention Strategies</h4>
                    <div className="space-y-3">
                      {selectedErrorData.pattern.preventionTips.map((tip, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                          <p className="text-gray-700">{tip}</p>
                        </div>
                      ))}
                    </div>

                    {selectedErrorData.pattern.relatedErrors.length > 0 && (
                      <div className="mt-6">
                        <h5 className="font-medium text-gray-900 mb-3">Related Error Types</h5>
                        <div className="flex flex-wrap gap-2">
                          {selectedErrorData.pattern.relatedErrors.map((error, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                            >
                              {error}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'monitoring' && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-4">Monitoring & Alerting</h4>
                    <div className="space-y-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start space-x-2">
                          <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                          <div>
                            <p className="font-medium text-blue-800">Impact Assessment</p>
                            <p className="text-blue-700 text-sm">{selectedErrorData.pattern.estimatedImpact}</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border border-gray-200 rounded-lg p-4">
                          <h5 className="font-medium text-gray-900 mb-2">Recommended Metrics</h5>
                          <ul className="text-sm text-gray-600 space-y-1">
                            <li>• Error occurrence frequency</li>
                            <li>• Error rate percentage</li>
                            <li>• Time to resolution</li>
                            <li>• Affected user count</li>
                          </ul>
                        </div>
                        <div className="border border-gray-200 rounded-lg p-4">
                          <h5 className="font-medium text-gray-900 mb-2">Alert Thresholds</h5>
                          <ul className="text-sm text-gray-600 space-y-1">
                            <li>• &gt; 5 occurrences in 5 minutes</li>
                            <li>• Error rate &gt; 1% of total requests</li>
                            <li>• Pattern detected in multiple services</li>
                            <li>• Critical severity errors</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
              <Target className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Error</h3>
              <p className="text-gray-500">Choose an error from the list to view detailed recommendations</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorRecommendationEngine;