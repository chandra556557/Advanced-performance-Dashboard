import { JMeterAnalysis } from '../types';
import { aiEngineService } from './aiEngineService';

export interface CapacityForecast {
  timeframe: '1h' | '24h' | '7d' | '30d' | '90d';
  predictedLoad: number;
  currentCapacity: number;
  capacityGap: number;
  confidence: number;
  recommendations: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  cost?: number;
  unit?: string;
  scalingFactor?: number;
}

export interface ResourceRequirement {
  type: 'cpu' | 'memory' | 'storage' | 'network' | 'database';
  current: number;
  predicted: number;
  unit: string;
  cost: number;
  scalingFactor: number;
  recommendations: string[];
  utilization: {
    current: number;
    peak: number;
    average: number;
  };
  scalingRecommendation?: 'scale-up' | 'scale-down' | 'maintain';
  confidence?: number;
}

export interface CostAnalysis {
  currentMonthly: number;
  predictedMonthly: number;
  savings: number;
  breakdown: {
    compute: number;
    storage: number;
    network: number;
    database: number;
    monitoring: number;
  };
  optimizationOpportunities: Array<{
    action: string;
    impact: 'high' | 'medium' | 'low';
    savings: number;
    effort: 'low' | 'medium' | 'high';
  }>;
  lastUpdated: string;
}

export interface ScalingPlan {
  phase: 'immediate' | 'short-term' | 'long-term';
  timeline: string;
  actions: string[];
  cost: number;
  impact: 'low' | 'medium' | 'high';
  priority: number;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
}

export interface CapacityPlan {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'active' | 'archived';
  totalEstimatedCost: number;
  resources: ResourceRequirement[];
  forecasts: CapacityForecast[];
  recommendations: string[];
  scalingPlans: ScalingPlan[];
}

// Cache for storing API responses
const cache: Record<string, any> = {};
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Helper function to check if cache is still valid
const isCacheValid = (key: string): boolean => {
  const cached = cache[key];
  if (!cached) return false;
  return Date.now() - cached.timestamp < CACHE_TTL;
};

// Helper function to get or generate data
const getOrGenerateData = async <T>(
  key: string,
  generator: () => Promise<T>
): Promise<T> => {
  if (isCacheValid(key)) {
    return cache[key].data;
  }
  
  const data = await generator();
  cache[key] = {
    data,
    timestamp: Date.now()
  };
  
  return data;
};

export const capacityPlanningService = {
  async fetchAllData(analysis: JMeterAnalysis) {
    const cacheKey = `allData_${analysis.testId || 'default'}`;
    
    return getOrGenerateData(cacheKey, async () => {
      try {
        // Generate AI-powered capacity plan
        const aiPlan = await aiEngineService.generateCapacityPlan(analysis, '30d');
        
        // Transform AI plan to match our interface
        const forecasts: CapacityForecast[] = [
          {
            timeframe: '30d',
            predictedLoad: aiPlan.loadPrediction.predictedLoad,
            currentCapacity: analysis.throughput || 0,
            capacityGap: aiPlan.loadPrediction.predictedLoad - (analysis.throughput || 0),
            confidence: aiPlan.loadPrediction.confidence,
            recommendations: aiPlan.loadPrediction.riskFactors.length > 0 
              ? aiPlan.loadPrediction.riskFactors
              : ['No critical issues detected'],
            riskLevel: aiPlan.loadPrediction.riskFactors.length > 2 ? 'high' : 
                      aiPlan.loadPrediction.riskFactors.length > 0 ? 'medium' : 'low',
            timestamp: aiPlan.timestamp,
            cost: aiPlan.costOptimization.predictedCost,
            unit: 'USD',
            scalingFactor: aiPlan.loadPrediction.growthRate + 1
          }
        ];
        
        // Transform resource allocations
        const resources: ResourceRequirement[] = aiPlan.resourceAllocations.map(alloc => ({
          type: alloc.resourceType as any,
          current: alloc.current,
          predicted: alloc.predicted,
          unit: alloc.unit,
          cost: 0, // Will be calculated below
          scalingFactor: alloc.predicted / (alloc.current || 1),
          recommendations: [
            `Recommended to ${alloc.scalingRecommendation}`,
            `Current utilization: ${alloc.utilization.current.toFixed(1)}%`,
            `Predicted utilization: ${alloc.utilization.predicted.toFixed(1)}%`
          ],
          utilization: {
            current: alloc.utilization.current,
            peak: alloc.utilization.predicted * 1.1, // Add 10% buffer
            average: (alloc.utilization.current + alloc.utilization.predicted) / 2
          },
          scalingRecommendation: alloc.scalingRecommendation,
          confidence: alloc.confidence
        }));
        
        // Calculate costs based on resource types
        const costPerUnit: Record<string, number> = {
          'cpu': 20,
          'memory': 5,
          'storage': 0.1,
          'network': 0.05,
          'database': 10
        };
        
        // Update resource costs
        resources.forEach(resource => {
          resource.cost = costPerUnit[resource.type] || 0;
        });
        
        // Transform cost optimization
        const costs: CostAnalysis = {
          currentMonthly: aiPlan.costOptimization.currentCost,
          predictedMonthly: aiPlan.costOptimization.predictedCost,
          savings: aiPlan.costOptimization.potentialSavings,
          breakdown: {
            compute: resources.find(r => r.type === 'cpu')?.predicted * (costPerUnit.cpu || 0) || 0,
            storage: resources.find(r => r.type === 'storage')?.predicted * (costPerUnit.storage || 0) || 0,
            network: resources.find(r => r.type === 'network')?.predicted * (costPerUnit.network || 0) || 0,
            database: resources.find(r => r.type === 'database')?.predicted * (costPerUnit.database || 0) || 0,
            monitoring: aiPlan.costOptimization.currentCost * 0.1 // 10% for monitoring
          },
          optimizationOpportunities: aiPlan.costOptimization.recommendations,
          lastUpdated: aiPlan.timestamp
        };
        
        // Transform scaling plans
        const plans: ScalingPlan[] = aiPlan.scalingPlans.map(plan => ({
          phase: plan.phase as any,
          timeline: plan.timeline,
          actions: plan.actions,
          cost: plan.cost,
          impact: plan.impact,
          priority: plan.priority,
          status: 'pending' as const
        }));
        
        return {
          forecasts,
          resources,
          costs,
          plans,
          timestamp: aiPlan.timestamp
        };
      } catch (error) {
        console.error('Error generating capacity plan:', error);
        throw new Error('Failed to generate capacity plan. Please try again later.');
      }
    });
  },
  
  async refreshData(analysis: JMeterAnalysis) {
    // Invalidate cache and fetch fresh data
    const cacheKey = `allData_${analysis.testId || 'default'}`;
    delete cache[cacheKey];
    return this.fetchAllData(analysis);
  },
  
  async getCostOptimizationRecommendations(analysis: JMeterAnalysis) {
    const data = await this.fetchAllData(analysis);
    return data.costs.optimizationOpportunities;
  },
  
  async getResourceRecommendations(analysis: JMeterAnalysis) {
    const data = await this.fetchAllData(analysis);
    return data.resources.map(resource => ({
      type: resource.type,
      current: resource.current,
      recommended: resource.predicted,
      unit: resource.unit,
      scaling: resource.scalingRecommendation,
      confidence: resource.confidence || 0,
      recommendations: resource.recommendations
    }));
  },
  
  async getScalingPlans(analysis: JMeterAnalysis) {
    const data = await this.fetchAllData(analysis);
    return data.plans;
  },
  
  async getCapacityForecast(analysis: JMeterAnalysis, timeframe: '1h' | '24h' | '7d' | '30d' | '90d' = '30d') {
    const data = await this.fetchAllData(analysis);
    return data.forecasts.find(f => f.timeframe === timeframe) || data.forecasts[0];
  }
};

export default capacityPlanningService;

export class CapacityPlanningService {
  async createCapacityPlan(
    analysis: JMeterAnalysis,
    name: string,
    description: string,
    scenarios: any[]
  ): Promise<CapacityPlan> {
    try {
      // Get the data from the capacityPlanningService
      const data = await capacityPlanningService.fetchAllData(analysis);
      
      // Create a capacity plan based on the data
      const plan: CapacityPlan = {
        id: `plan-${Date.now()}`,
        name,
        description,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'draft',
        totalEstimatedCost: data.costs.predictedMonthly,
        resources: data.resources,
        forecasts: data.forecasts,
        recommendations: data.forecasts[0]?.recommendations || [],
        scalingPlans: data.plans
      };
      
      return plan;
    } catch (error) {
      console.error('Error creating capacity plan:', error);
      throw new Error('Failed to create capacity plan');
    }
  }
}