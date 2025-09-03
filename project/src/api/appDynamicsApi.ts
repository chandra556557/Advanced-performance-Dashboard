import { AppDynamicsConfig } from '../services/appDynamicsService';

const API_BASE_URL = '/api/appdynamics';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export class AppDynamicsApi {
  // Test connection to AppDynamics
  static async testConnection(config: AppDynamicsConfig): Promise<ApiResponse<any>> {
    try {
      const response = await fetch(`${API_BASE_URL}/test-connection`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error testing AppDynamics connection:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to test connection'
      };
    }
  }

  // Get application information
  static async getApplication(config: AppDynamicsConfig): Promise<ApiResponse<any>> {
    try {
      const response = await fetch(`${API_BASE_URL}/application`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting application info:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get application info'
      };
    }
  }

  // Get all applications
  static async getApplications(config: AppDynamicsConfig): Promise<ApiResponse<any[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting applications:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get applications'
      };
    }
  }

  // Get tiers
  static async getTiers(config: AppDynamicsConfig): Promise<ApiResponse<any[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tiers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting tiers:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get tiers'
      };
    }
  }

  // Get nodes
  static async getNodes(config: AppDynamicsConfig, tierId?: number): Promise<ApiResponse<any[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/nodes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config, tierId }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting nodes:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get nodes'
      };
    }
  }

  // Get metric data
  static async getMetricData(
    config: AppDynamicsConfig,
    metricPath: string,
    timeRangeType: 'BEFORE_NOW' | 'BEFORE_TIME' | 'AFTER_TIME' | 'BETWEEN_TIMES' = 'BEFORE_NOW',
    durationInMins: number = 60,
    rollup: boolean = true,
    startTime?: number,
    endTime?: number
  ): Promise<ApiResponse<any[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/metrics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          config,
          metricPath,
          timeRangeType,
          durationInMins,
          rollup,
          startTime,
          endTime
        }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting metric data:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get metric data'
      };
    }
  }

  // Get health rules
  static async getHealthRules(config: AppDynamicsConfig): Promise<ApiResponse<any[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/health-rules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting health rules:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get health rules'
      };
    }
  }

  // Get events
  static async getEvents(
    config: AppDynamicsConfig,
    timeRangeType: 'BEFORE_NOW' | 'BEFORE_TIME' | 'AFTER_TIME' | 'BETWEEN_TIMES' = 'BEFORE_NOW',
    durationInMins: number = 60,
    severity?: string,
    eventTypes?: string[]
  ): Promise<ApiResponse<any[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          config,
          timeRangeType,
          durationInMins,
          severity,
          eventTypes
        }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting events:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get events'
      };
    }
  }

  // Get business transactions
  static async getBusinessTransactions(config: AppDynamicsConfig): Promise<ApiResponse<any[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/business-transactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting business transactions:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get business transactions'
      };
    }
  }

  // Get dashboard data (comprehensive)
  static async getDashboardData(
    config: AppDynamicsConfig,
    durationInMins: number = 60
  ): Promise<ApiResponse<any>> {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config, durationInMins }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting dashboard data:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get dashboard data'
      };
    }
  }

  // Clear cache
  static async clearCache(): Promise<ApiResponse<any>> {
    try {
      const response = await fetch(`${API_BASE_URL}/clear-cache`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error clearing cache:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to clear cache'
      };
    }
  }

  // Get cache status
  static async getCacheStatus(): Promise<ApiResponse<any>> {
    try {
      const response = await fetch(`${API_BASE_URL}/cache-status`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting cache status:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get cache status'
      };
    }
  }
}

export default AppDynamicsApi;
