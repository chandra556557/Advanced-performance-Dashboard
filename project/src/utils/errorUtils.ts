import { JMeterResult } from '../types';

/**
 * Determines if a JMeter result represents an error based on multiple criteria
 * @param result - The JMeter result to evaluate
 * @returns true if the result represents an error, false otherwise
 */
export const isError = (result: JMeterResult): boolean => {
  // First check the success flag - this is the primary indicator
  if (result.success === false) {
    return true;
  }
  
  // Also check response codes - HTTP 4xx and 5xx are errors
  const code = parseInt(result.responseCode);
  if (!isNaN(code) && (code >= 400)) {
    return true;
  }
  
  // Special cases for common error indicators
  if (result.responseCode === '' || result.responseCode === '0') {
    return true;
  }
  
  return false;
};

/**
 * Categorizes an error by type based on response code
 * @param result - The JMeter result to categorize
 * @returns The error category or null if not an error
 */
export const getErrorCategory = (result: JMeterResult): 'client' | 'server' | 'network' | null => {
  if (!isError(result)) {
    return null;
  }
  
  const code = parseInt(result.responseCode);
  
  if (!isNaN(code)) {
    if (code >= 400 && code < 500) {
      return 'client';
    } else if (code >= 500) {
      return 'server';
    }
  }
  
  // Connection/network errors
  if (result.responseCode === '' || result.responseCode === '0') {
    return 'network';
  }
  
  return 'network'; // Default for unknown error types
};

/**
 * Gets a human-readable description for an HTTP response code
 * @param code - The HTTP response code as a string
 * @returns A description of the response code
 */
export const getResponseCodeDescription = (code: string): string => {
  switch (code) {
    // Success codes (2xx)
    case '200': return 'OK';
    case '201': return 'Created';
    case '202': return 'Accepted';
    case '204': return 'No Content';
    
    // Redirection codes (3xx)
    case '301': return 'Moved Permanently';
    case '302': return 'Found';
    case '304': return 'Not Modified';
    
    // Client errors (4xx)
    case '400': return 'Bad Request';
    case '401': return 'Unauthorized';
    case '402': return 'Payment Required';
    case '403': return 'Forbidden';
    case '404': return 'Not Found';
    case '405': return 'Method Not Allowed';
    case '406': return 'Not Acceptable';
    case '407': return 'Proxy Authentication Required';
    case '408': return 'Request Timeout';
    case '409': return 'Conflict';
    case '410': return 'Gone';
    case '411': return 'Length Required';
    case '412': return 'Precondition Failed';
    case '413': return 'Payload Too Large';
    case '414': return 'URI Too Long';
    case '415': return 'Unsupported Media Type';
    case '416': return 'Range Not Satisfiable';
    case '417': return 'Expectation Failed';
    case '418': return "I'm a teapot";
    case '421': return 'Misdirected Request';
    case '422': return 'Unprocessable Entity';
    case '423': return 'Locked';
    case '424': return 'Failed Dependency';
    case '425': return 'Too Early';
    case '426': return 'Upgrade Required';
    case '428': return 'Precondition Required';
    case '429': return 'Too Many Requests';
    case '431': return 'Request Header Fields Too Large';
    case '451': return 'Unavailable For Legal Reasons';
    
    // Server errors (5xx)
    case '500': return 'Internal Server Error';
    case '501': return 'Not Implemented';
    case '502': return 'Bad Gateway';
    case '503': return 'Service Unavailable';
    case '504': return 'Gateway Timeout';
    case '505': return 'HTTP Version Not Supported';
    case '506': return 'Variant Also Negotiates';
    case '507': return 'Insufficient Storage';
    case '508': return 'Loop Detected';
    case '510': return 'Not Extended';
    case '511': return 'Network Authentication Required';
    
    // Connection/Network errors
    case '0': return 'Connection Failed';
    case '': return 'No Response Code';
    
    default: 
      const codeNum = parseInt(code);
      if (!isNaN(codeNum)) {
        if (codeNum >= 200 && codeNum < 300) {
          return 'Success';
        } else if (codeNum >= 300 && codeNum < 400) {
          return 'Redirection';
        } else if (codeNum >= 400 && codeNum < 500) {
          return 'Client Error';
        } else if (codeNum >= 500) {
          return 'Server Error';
        }
      }
      return 'Unknown';
  }
};

/**
 * Calculates error statistics for a set of results
 * @param results - Array of JMeter results
 * @returns Object containing error statistics
 */
export const calculateErrorStats = (results: JMeterResult[]) => {
  const totalRequests = results.length;
  const errors = results.filter(isError);
  const totalErrors = errors.length;
  const totalSuccessful = totalRequests - totalErrors;
  
  const clientErrors = errors.filter(r => getErrorCategory(r) === 'client').length;
  const serverErrors = errors.filter(r => getErrorCategory(r) === 'server').length;
  const networkErrors = errors.filter(r => getErrorCategory(r) === 'network').length;
  
  const errorRate = totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0;
  const successRate = totalRequests > 0 ? (totalSuccessful / totalRequests) * 100 : 0;
  
  return {
    totalRequests,
    totalErrors,
    totalSuccessful,
    clientErrors,
    serverErrors,
    networkErrors,
    errorRate,
    successRate
  };
};