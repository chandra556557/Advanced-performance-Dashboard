/**
 * API service for universal log analysis using Fluentd backend
 */

export interface LogAnalysisRequest {
  logType: 'auto' | 'apache' | 'nginx' | 'iis' | 'python' | 'java' | 'json' | 'custom';
  customPattern?: string;
  timezone?: string;
  outputFormat?: 'json' | 'csv' | 'tsv';
  maxLines?: number;
  includeRawData?: boolean;
  enableRealTime?: boolean;
}

export interface LogAnalysisResponse {
  success: boolean;
  analysisId: string;
  detectedLogType: string;
  result: {
    totalEntries: number;
    timeRange?: any; // backend returns ISO strings; keep flexible
    logType?: string;
    entries: any[];
    summary: {
      totalEntries: number;
      timeRange: any;
      topItems: any;
      statistics: any;
    };
    errors?: string[];
    // analytics payloads
    advancedAnalytics?: any;
    mlAnalytics?: any;
    aiInsights?: any;
    // keep backward compatibility
    processingTime?: number;
  };
  metadata: {
    originalFilename?: string;
    fileSize?: number;
    processingTime?: number;
    analyticsEnabled?: {
      advanced?: boolean;
      machineLearning?: boolean;
      ai?: boolean;
    };
    fluentdVersion?: string; // legacy
  };
}

export interface LogValidationResponse {
  success: boolean;
  validation: {
    totalLines: number;
    validLines: number;
    validationRate: number;
    errors: string[];
    sampleLines: string[];
    isValid: boolean;
    recommendation: string;
  };
}

export interface SupportedFormatsResponse {
  success: boolean;
  formats: {
    webServer: LogFormat[];
    application: LogFormat[];
    custom: LogFormat[];
  };
}

export interface LogFormat {
  id: string;
  name: string;
  description: string;
  example: string;
  fields: string[];
}

export interface SampleLogResponse {
  success: boolean;
  logType: string;
  lines: number;
  data: string;
}

class LogAnalysisApiService {
  private baseUrl: string;

  constructor() {
    const envBase = (import.meta as any)?.env?.VITE_API_URL
      || (typeof process !== 'undefined' && (process as any).env?.VITE_API_URL)
      || (typeof process !== 'undefined' && (process as any).env?.REACT_APP_API_URL);
    this.baseUrl = envBase || 'http://localhost:3001/api';
  }

  /**
   * Upload and analyze log file
   */
  async analyzeLogFile(
    file: File, 
    options: LogAnalysisRequest,
    onProgress?: (progress: number) => void
  ): Promise<LogAnalysisResponse> {
    const formData = new FormData();
    formData.append('logFile', file);
    
    // Append options as form fields
    Object.entries(options).forEach(([key, value]) => {
      if (value !== undefined) {
        formData.append(key, value.toString());
      }
    });

    try {
      const response = await fetch(`${this.baseUrl}/logs/analyze`, {
        method: 'POST',
        body: formData,
        // Note: Don't set Content-Type header, let browser set it with boundary
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Analysis failed');
      }

      return result;

    } catch (error) {
      console.error('Log analysis failed:', error);
      throw error;
    }
  }

  /**
   * Validate log file format without full processing
   */
  async validateLogFile(file: File, logType: string): Promise<LogValidationResponse> {
    const formData = new FormData();
    formData.append('logFile', file);
    formData.append('logType', logType);

    try {
      const response = await fetch(`${this.baseUrl}/logs/validate`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();

    } catch (error) {
      console.error('Log validation failed:', error);
      throw error;
    }
  }

  /**
   * Get supported log formats
   */
  async getSupportedFormats(): Promise<SupportedFormatsResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/logs/formats`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();

    } catch (error) {
      console.error('Failed to get supported formats:', error);
      throw error;
    }
  }

  /**
   * Generate sample log data
   */
  async generateSampleLogs(logType: string, lines: number = 100): Promise<SampleLogResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/logs/sample`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ logType, lines }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();

    } catch (error) {
      console.error('Failed to generate sample logs:', error);
      throw error;
    }
  }

  /**
   * Download sample log file
   */
  async downloadSampleLog(logType: string, lines: number = 100): Promise<void> {
    try {
      const sampleData = await this.generateSampleLogs(logType, lines);
      
      if (!sampleData.success) {
        throw new Error('Failed to generate sample log');
      }

      // Create and download file
      const blob = new Blob([sampleData.data], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sample-${logType}-${lines}lines.log`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Failed to download sample log:', error);
      throw error;
    }
  }

  /**
   * Get analysis result by ID
   */
  async getAnalysisResult(analysisId: string): Promise<LogAnalysisResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/logs/analysis/${analysisId}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Analysis not found');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();

    } catch (error) {
      console.error('Failed to get analysis result:', error);
      throw error;
    }
  }

  /**
   * Check API health
   */
  async checkHealth(): Promise<{ success: boolean; message: string; services?: any }> {
    try {
      const response = await fetch(`${this.baseUrl}/health/detailed`);
      return await response.json();

    } catch (error) {
      console.error('Health check failed:', error);
      return {
        success: false,
        message: 'API is not available'
      };
    }
  }

  /**
   * Check Fluentd status
   */
  async checkFluentdStatus(): Promise<{ success: boolean; fluentd?: any }> {
    try {
      const response = await fetch(`${this.baseUrl}/health/fluentd`);
      return await response.json();

    } catch (error) {
      console.error('Fluentd health check failed:', error);
      return {
        success: false
      };
    }
  }
}

// Export singleton instance
export const logAnalysisApi = new LogAnalysisApiService();

// Export types
export type {
  LogAnalysisRequest,
  LogAnalysisResponse,
  LogValidationResponse,
  SupportedFormatsResponse,
  LogFormat,
  SampleLogResponse
};