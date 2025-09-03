export interface AIAnalysisResult {
  id: string;
  timestamp: number;
  confidence: number;
  analysisType: 'pattern_recognition' | 'predictive' | 'root_cause' | 'optimization' | 'anomaly_detection';
  
  // Pattern Recognition
  patterns?: {
    trafficPatterns: TrafficPattern[];
    performancePatterns: PerformancePattern[];
    errorPatterns: ErrorPattern[];
    userBehaviorPatterns: UserBehaviorPattern[];
  };
  
  // Predictive Analytics
  predictions?: {
    performanceForecasting: PerformanceForecast[];
    capacityPlanning: CapacityPrediction[];
    failurePredictions: FailurePrediction[];
    scalingRecommendations: ScalingRecommendation[];
  };
  
  // Root Cause Analysis
  rootCauseAnalysis?: {
    primaryCauses: RootCause[];
    contributingFactors: ContributingFactor[];
    impactAssessment: ImpactAssessment;
    resolutionSteps: ResolutionStep[];
  };
  
  // Optimization Recommendations
  optimizations?: {
    performanceOptimizations: PerformanceOptimization[];
    infrastructureOptimizations: InfrastructureOptimization[];
    applicationOptimizations: ApplicationOptimization[];
    costOptimizations: CostOptimization[];
  };
  
  // Anomaly Detection
  anomalies?: {
    performanceAnomalies: PerformanceAnomaly[];
    trafficAnomalies: TrafficAnomaly[];
    errorAnomalies: ErrorAnomaly[];
    securityAnomalies: SecurityAnomaly[];
  };
  
  // Intelligence Insights
  insights?: {
    naturalLanguageSummary: string;
    keyFindings: KeyFinding[];
    actionableInsights: ActionableInsight[];
    riskAssessment: RiskAssessment;
  };
  
  // Benchmarking
  benchmarking?: {
    industryComparison: IndustryBenchmark[];
    historicalComparison: HistoricalBenchmark[];
    peerComparison: PeerBenchmark[];
    bestPracticeAlignment: BestPracticeAlignment[];
  };
}

export interface TrafficPattern {
  id: string;
  type: 'peak_hours' | 'seasonal' | 'weekly_cycle' | 'unusual_spike' | 'gradual_increase';
  description: string;
  confidence: number;
  timeframe: {
    start: number;
    end: number;
    recurring?: boolean;
  };
  metrics: {
    averageRPS: number;
    peakRPS: number;
    variability: number;
  };
  implications: string[];
  recommendations: string[];
}

export interface PerformancePattern {
  id: string;
  type: 'degradation' | 'improvement' | 'oscillation' | 'threshold_breach' | 'latency_creep';
  description: string;
  confidence: number;
  affectedEndpoints: string[];
  metrics: {
    responseTimeChange: number;
    throughputChange: number;
    errorRateChange: number;
  };
  correlations: Correlation[];
  recommendations: string[];
}

export interface ErrorPattern {
  id: string;
  type: 'cascading_failure' | 'intermittent' | 'systematic' | 'resource_exhaustion' | 'dependency_failure';
  description: string;
  confidence: number;
  errorCodes: number[];
  affectedEndpoints: string[];
  frequency: {
    occurrences: number;
    timespan: number;
    pattern: 'random' | 'periodic' | 'increasing' | 'decreasing';
  };
  impact: {
    userAffected: number;
    revenueImpact: number;
    severityLevel: 'low' | 'medium' | 'high' | 'critical';
  };
  rootCauses: string[];
  solutions: string[];
}

export interface UserBehaviorPattern {
  id: string;
  type: 'navigation_flow' | 'session_duration' | 'drop_off_points' | 'feature_usage' | 'device_preference';
  description: string;
  confidence: number;
  metrics: {
    userSegment: string;
    behaviorScore: number;
    engagementLevel: number;
  };
  insights: string[];
  optimizationOpportunities: string[];
}

export interface PerformanceForecast {
  id: string;
  metric: 'response_time' | 'throughput' | 'error_rate' | 'cpu_usage' | 'memory_usage';
  timeHorizon: '1h' | '24h' | '7d' | '30d' | '90d';
  predictions: {
    timestamp: number;
    predictedValue: number;
    confidenceInterval: {
      lower: number;
      upper: number;
    };
    probability: number;
  }[];
  trends: {
    direction: 'increasing' | 'decreasing' | 'stable' | 'volatile';
    magnitude: number;
    acceleration: number;
  };
  alerts: {
    breachProbability: number;
    expectedBreachTime?: number;
    severity: 'low' | 'medium' | 'high' | 'critical';
  };
  recommendations: string[];
}

export interface CapacityPrediction {
  id: string;
  resource: 'cpu' | 'memory' | 'network' | 'storage' | 'database_connections';
  currentUtilization: number;
  predictedUtilization: {
    timeframe: string;
    utilization: number;
    confidence: number;
  }[];
  scalingRecommendations: {
    timeframe: string;
    action: 'scale_up' | 'scale_out' | 'optimize' | 'no_action';
    details: string;
    cost_impact: number;
  }[];
  bottleneckAnalysis: {
    isBottleneck: boolean;
    severity: number;
    impact: string;
  };
}

export interface RootCause {
  id: string;
  category: 'infrastructure' | 'application' | 'network' | 'database' | 'external_dependency';
  cause: string;
  confidence: number;
  evidence: Evidence[];
  impact: {
    scope: string;
    severity: number;
    affectedUsers: number;
  };
  resolution: {
    immediateActions: string[];
    longTermSolutions: string[];
    preventiveMeasures: string[];
    estimatedResolutionTime: number;
  };
}

export interface Evidence {
  type: 'metric_correlation' | 'error_log' | 'performance_degradation' | 'resource_constraint';
  description: string;
  data: any;
  relevanceScore: number;
}

export interface PerformanceOptimization {
  id: string;
  category: 'caching' | 'database' | 'api' | 'frontend' | 'infrastructure';
  recommendation: string;
  impact: {
    responseTimeImprovement: number;
    throughputImprovement: number;
    costSaving: number;
    implementationEffort: 'low' | 'medium' | 'high';
    riskLevel: 'low' | 'medium' | 'high';
  };
  implementation: {
    steps: string[];
    prerequisites: string[];
    estimatedTime: number;
    resources: string[];
  };
  successMetrics: string[];
  alternatives: string[];
}

export interface PerformanceAnomaly {
  id: string;
  type: 'response_time_spike' | 'throughput_drop' | 'error_burst' | 'resource_exhaustion';
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  detectionTime: number;
  duration?: number;
  affectedMetrics: {
    metric: string;
    baseline: number;
    anomalousValue: number;
    deviationScore: number;
  }[];
  possibleCauses: string[];
  recommendedActions: string[];
  similarIncidents: SimilarIncident[];
}

export interface KeyFinding {
  id: string;
  title: string;
  description: string;
  category: 'performance' | 'reliability' | 'scalability' | 'security' | 'cost';
  importance: 'low' | 'medium' | 'high' | 'critical';
  metrics: {
    name: string;
    value: number;
    unit: string;
    trend: 'improving' | 'degrading' | 'stable';
  }[];
  implications: string[];
  recommendations: string[];
}

export interface ActionableInsight {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  effort: 'quick_win' | 'medium_effort' | 'major_initiative';
  impact: {
    performanceGain: number;
    costSaving: number;
    riskReduction: number;
  };
  actions: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  metrics: string[];
  successCriteria: string[];
}

export interface RiskAssessment {
  overallRisk: 'low' | 'medium' | 'high' | 'critical';
  riskFactors: RiskFactor[];
  mitigation: {
    immediate: string[];
    planned: string[];
    monitoring: string[];
  };
  businessImpact: {
    availability: number;
    performance: number;
    revenue: number;
    reputation: number;
  };
}

export interface RiskFactor {
  id: string;
  category: 'performance' | 'reliability' | 'security' | 'capacity' | 'dependency';
  description: string;
  probability: number;
  impact: number;
  riskScore: number;
  mitigation: string[];
  monitoring: string[];
}

export interface IndustryBenchmark {
  id: string;
  industry: string;
  metric: string;
  benchmarkValue: number;
  currentValue: number;
  percentile: number;
  comparison: 'above_average' | 'average' | 'below_average' | 'excellent' | 'poor';
  recommendations: string[];
}

// Supporting interfaces
export interface Correlation {
  metric1: string;
  metric2: string;
  correlation: number;
  significance: number;
  description: string;
}

export interface ContributingFactor {
  factor: string;
  contribution: number;
  description: string;
}

export interface ImpactAssessment {
  userImpact: number;
  businessImpact: number;
  technicalImpact: number;
  timeline: string;
}

export interface ResolutionStep {
  step: number;
  action: string;
  priority: 'immediate' | 'high' | 'medium' | 'low';
  estimatedTime: number;
  dependencies: string[];
}

export interface FailurePrediction {
  component: string;
  failureProbability: number;
  timeToFailure: number;
  confidence: number;
  preventiveMeasures: string[];
}

export interface ScalingRecommendation {
  resource: string;
  currentCapacity: number;
  recommendedCapacity: number;
  scalingType: 'horizontal' | 'vertical';
  urgency: 'immediate' | 'planned' | 'monitor';
  cost_impact: number;
}

export interface InfrastructureOptimization {
  component: string;
  currentState: string;
  recommendedState: string;
  benefit: string;
  implementation: string[];
}

export interface ApplicationOptimization {
  area: string;
  issue: string;
  solution: string;
  complexity: 'low' | 'medium' | 'high';
  impact: string;
}

export interface CostOptimization {
  area: string;
  currentCost: number;
  optimizedCost: number;
  savings: number;
  implementation: string[];
}

export interface TrafficAnomaly {
  type: string;
  description: string;
  impact: string;
  investigation: string[];
}

export interface ErrorAnomaly {
  errorType: string;
  anomalyDescription: string;
  potentialCauses: string[];
  mitigation: string[];
}

export interface SecurityAnomaly {
  threatType: string;
  description: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  response: string[];
}

export interface SimilarIncident {
  id: string;
  date: number;
  similarity: number;
  resolution: string;
  timeToResolve: number;
}

export interface HistoricalBenchmark {
  date: number;
  metric: string;
  value: number;
  trend: 'improving' | 'degrading' | 'stable';
}

export interface PeerBenchmark {
  peer: string;
  metric: string;
  peerValue: number;
  currentValue: number;
  comparison: string;
}

export interface BestPracticeAlignment {
  practice: string;
  compliance: number;
  gap: string;
  implementation: string[];
}

export interface AIConfiguration {
  enabledFeatures: {
    patternRecognition: boolean;
    predictiveAnalytics: boolean;
    rootCauseAnalysis: boolean;
    optimizationRecommendations: boolean;
    anomalyDetection: boolean;
    benchmarking: boolean;
  };
  sensitivity: {
    anomalyDetection: 'low' | 'medium' | 'high';
    patternRecognition: 'low' | 'medium' | 'high';
  };
  thresholds: {
    confidenceThreshold: number;
    alertThreshold: number;
    anomalyThreshold: number;
  };
  learningMode: boolean;
  historicalDataPeriod: number; // days
}