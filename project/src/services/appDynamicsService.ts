export interface AppDynamicsConfig {
  controllerUrl: string;
  clientId: string;
  clientSecret: string;
  applicationId: string;
  accountName?: string;
}

export interface AppDMetric {
  metricName: string;
  metricPath: string;
  metricValues: Array<{
    value: number;
    startTimeInMillis: number;
    occurrences: number;
    current: number;
    min: number;
    max: number;
    sum: number;
    standardDeviation: number;
  }>;
}

export interface AppDApplication {
  id: number;
  name: string;
  description?: string;
  businessTransactions: number;
  tiers: number;
  nodes: number;
}

export interface AppDTier {
  id: number;
  name: string;
  type: string;
  description?: string;
  numberOfNodes: number;
}

export interface AppDNode {
  id: number;
  name: string;
  tierId: number;
  tierName: string;
  machineAgentPresent: boolean;
  appAgentPresent: boolean;
  agentType: string;
}

export interface AppDHealthRule {
  id: number;
  name: string;
  severity: 'WARN' | 'CRITICAL' | 'INFO';
  enabled: boolean;
  affectedEntities: string[];
}

export interface AppDEvent {
  id: number;
  eventType: string;
  severity: string;
  summary: string;
  timestamp: number;
  affectedEntity: string;
  deepLinkUrl: string;
}

import AppDynamicsApi from '../api/appDynamicsApi';

class AppDynamicsService {
  private config: AppDynamicsConfig;

  constructor(config: AppDynamicsConfig) {
    this.config = config;
  }

  // Get application information
  async getApplication(): Promise<AppDApplication> {
    const response = await AppDynamicsApi.getApplication(this.config);
    if (!response.success) {
      throw new Error(response.error || 'Failed to get application info');
    }
    return response.data;
  }

  // Get all applications
  async getApplications(): Promise<AppDApplication[]> {
    const response = await AppDynamicsApi.getApplications(this.config);
    if (!response.success) {
      throw new Error(response.error || 'Failed to get applications');
    }
    return response.data;
  }

  // Get tiers for the application
  async getTiers(): Promise<AppDTier[]> {
    const response = await AppDynamicsApi.getTiers(this.config);
    if (!response.success) {
      throw new Error(response.error || 'Failed to get tiers');
    }
    return response.data;
  }

  // Get nodes for a specific tier
  async getNodes(tierId?: number): Promise<AppDNode[]> {
    const response = await AppDynamicsApi.getNodes(this.config, tierId);
    if (!response.success) {
      throw new Error(response.error || 'Failed to get nodes');
    }
    return response.data;
  }

  // Get metric data
  async getMetricData(
    metricPath: string,
    timeRangeType: 'BEFORE_NOW' | 'BEFORE_TIME' | 'AFTER_TIME' | 'BETWEEN_TIMES' = 'BEFORE_NOW',
    durationInMins: number = 60,
    rollup: boolean = true,
    startTime?: number,
    endTime?: number
  ): Promise<AppDMetric[]> {
    const response = await AppDynamicsApi.getMetricData(
      this.config,
      metricPath,
      timeRangeType,
      durationInMins,
      rollup,
      startTime,
      endTime
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to get metric data');
    }
    return response.data;
  }

  // Get health rules
  async getHealthRules(): Promise<AppDHealthRule[]> {
    const response = await AppDynamicsApi.getHealthRules(this.config);
    if (!response.success) {
      throw new Error(response.error || 'Failed to get health rules');
    }
    return response.data;
  }

  // Get events
  async getEvents(
    timeRangeType: 'BEFORE_NOW' | 'BEFORE_TIME' | 'AFTER_TIME' | 'BETWEEN_TIMES' = 'BEFORE_NOW',
    durationInMins: number = 60,
    severity?: string,
    eventTypes?: string[]
  ): Promise<AppDEvent[]> {
    const response = await AppDynamicsApi.getEvents(
      this.config,
      timeRangeType,
      durationInMins,
      severity,
      eventTypes
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to get events');
    }
    return response.data;
  }

  // Get business transactions
  async getBusinessTransactions(): Promise<any[]> {
    const response = await AppDynamicsApi.getBusinessTransactions(this.config);
    if (!response.success) {
      throw new Error(response.error || 'Failed to get business transactions');
    }
    return response.data;
  }

  // Get database calls
  async getDatabaseCalls(): Promise<any[]> {
    const endpoint = `/applications/${this.config.applicationId}/database-calls`;
    return this.makeRequest(endpoint);
  }

  // Get external calls
  async getExternalCalls(): Promise<any[]> {
    const endpoint = `/applications/${this.config.applicationId}/external-calls`;
    return this.makeRequest(endpoint);
  }

  // Get error rates
  async getErrorRates(durationInMins: number = 60): Promise<any> {
    const metricPath = 'Overall Application Performance|Errors per Minute';
    return this.getMetricData(metricPath, 'BEFORE_NOW', durationInMins);
  }

  // Get response times
  async getResponseTimes(durationInMins: number = 60): Promise<any> {
    const metricPath = 'Overall Application Performance|Average Response Time (ms)';
    return this.getMetricData(metricPath, 'BEFORE_NOW', durationInMins);
  }

  // Get throughput
  async getThroughput(durationInMins: number = 60): Promise<any> {
    const metricPath = 'Overall Application Performance|Calls per Minute';
    return this.getMetricData(metricPath, 'BEFORE_NOW', durationInMins);
  }

  // Get CPU usage
  async getCPUUsage(durationInMins: number = 60): Promise<any> {
    const metricPath = 'Application Infrastructure Performance|*|*|Hardware Resources|CPU|%Busy';
    return this.getMetricData(metricPath, 'BEFORE_NOW', durationInMins);
  }

  // Get memory usage
  async getMemoryUsage(durationInMins: number = 60): Promise<any> {
    const metricPath = 'Application Infrastructure Performance|*|*|Hardware Resources|Memory|Used %';
    return this.getMetricData(metricPath, 'BEFORE_NOW', durationInMins);
  }

  // Get JVM metrics
  async getJVMMetrics(durationInMins: number = 60): Promise<any> {
    const metricPath = 'Application Infrastructure Performance|*|*|JVM|Memory|Heap Used %';
    return this.getMetricData(metricPath, 'BEFORE_NOW', durationInMins);
  }

  // Get database connection pool metrics
  async getDatabaseConnectionPool(durationInMins: number = 60): Promise<any> {
    const metricPath = 'Application Infrastructure Performance|*|*|Datastores|*|Connection Pool|*|Active Connections';
    return this.getMetricData(metricPath, 'BEFORE_NOW', durationInMins);
  }

  // Get custom dashboard data
  async getDashboardData(durationInMins: number = 60): Promise<any> {
    const response = await AppDynamicsApi.getDashboardData(this.config, durationInMins);
    if (!response.success) {
      throw new Error(response.error || 'Failed to get dashboard data');
    }
    return response.data;
  }
}

export default AppDynamicsService;
