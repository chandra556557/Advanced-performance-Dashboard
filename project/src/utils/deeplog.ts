import { LogEntry } from '../types';
import { LogCluster } from './drain3';

// DeepLog configuration
interface DeepLogConfig {
  sequenceLength: number;
  threshold: number;
  learningRate: number;
  epochs: number;
  hiddenSize: number;
}

// Anomaly detection result
interface AnomalyResult {
  logIndex: number;
  clusterId: number;
  anomalyScore: number;
  isAnomaly: boolean;
  predictedNext: number[];
  actualNext: number;
  timestamp: string;
  message: string;
}

// Simple LSTM-like implementation for log sequence modeling
class LogSequenceModel {
  private weights: number[][];
  private hiddenState: number[];
  private cellState: number[];
  private config: DeepLogConfig;
  private vocabularySize: number;

  constructor(vocabularySize: number, config: DeepLogConfig) {
    this.vocabularySize = vocabularySize;
    this.config = config;
    this.hiddenState = new Array(config.hiddenSize).fill(0);
    this.cellState = new Array(config.hiddenSize).fill(0);
    
    // Initialize weights randomly
    this.weights = [];
    for (let i = 0; i < 4; i++) { // forget, input, candidate, output gates
      this.weights[i] = [];
      for (let j = 0; j < config.hiddenSize * (vocabularySize + config.hiddenSize); j++) {
        this.weights[i][j] = (Math.random() - 0.5) * 0.1;
      }
    }
  }

  // Sigmoid activation function
  private sigmoid(x: number): number {
    return 1 / (1 + Math.exp(-x));
  }

  // Tanh activation function
  private tanh(x: number): number {
    return Math.tanh(x);
  }

  // Forward pass through LSTM cell
  private forwardLSTM(input: number[]): number[] {
    const inputSize = input.length;
    const hiddenSize = this.config.hiddenSize;
    
    // Concatenate input and previous hidden state
    const combined = [...input, ...this.hiddenState];
    
    // Calculate gates
    const forgetGate = new Array(hiddenSize);
    const inputGate = new Array(hiddenSize);
    const candidateGate = new Array(hiddenSize);
    const outputGate = new Array(hiddenSize);
    
    for (let i = 0; i < hiddenSize; i++) {
      let forgetSum = 0, inputSum = 0, candidateSum = 0, outputSum = 0;
      
      for (let j = 0; j < combined.length; j++) {
        forgetSum += combined[j] * this.weights[0][i * combined.length + j];
        inputSum += combined[j] * this.weights[1][i * combined.length + j];
        candidateSum += combined[j] * this.weights[2][i * combined.length + j];
        outputSum += combined[j] * this.weights[3][i * combined.length + j];
      }
      
      forgetGate[i] = this.sigmoid(forgetSum);
      inputGate[i] = this.sigmoid(inputSum);
      candidateGate[i] = this.tanh(candidateSum);
      outputGate[i] = this.sigmoid(outputSum);
    }
    
    // Update cell state and hidden state
    for (let i = 0; i < hiddenSize; i++) {
      this.cellState[i] = forgetGate[i] * this.cellState[i] + inputGate[i] * candidateGate[i];
      this.hiddenState[i] = outputGate[i] * this.tanh(this.cellState[i]);
    }
    
    return [...this.hiddenState];
  }

  // Predict next log template
  predict(sequence: number[]): number[] {
    // Reset states
    this.hiddenState.fill(0);
    this.cellState.fill(0);
    
    // Process sequence
    for (const clusterId of sequence) {
      const oneHot = new Array(this.vocabularySize).fill(0);
      if (clusterId < this.vocabularySize) {
        oneHot[clusterId] = 1;
      }
      this.forwardLSTM(oneHot);
    }
    
    // Generate output probabilities (simplified)
    const output = new Array(this.vocabularySize);
    for (let i = 0; i < this.vocabularySize; i++) {
      let sum = 0;
      for (let j = 0; j < this.config.hiddenSize; j++) {
        sum += this.hiddenState[j] * (Math.random() - 0.5) * 0.1; // Simplified output layer
      }
      output[i] = this.sigmoid(sum);
    }
    
    return output;
  }

  // Simple training (placeholder - in real implementation would use backpropagation)
  train(sequences: number[][]): void {
    // Simplified training - in practice would implement proper LSTM training
    console.log(`Training on ${sequences.length} sequences`);
  }
}

class DeepLog {
  private config: DeepLogConfig;
  private model: LogSequenceModel;
  private clusterToId: Map<number, number>;
  private idToCluster: Map<number, number>;
  private vocabularySize: number;

  constructor(config: Partial<DeepLogConfig> = {}) {
    this.config = {
      sequenceLength: 10,
      threshold: 0.1,
      learningRate: 0.001,
      epochs: 100,
      hiddenSize: 64,
      ...config
    };
    
    this.clusterToId = new Map();
    this.idToCluster = new Map();
    this.vocabularySize = 0;
  }

  // Build vocabulary from clusters
  private buildVocabulary(clusters: LogCluster[]): void {
    this.clusterToId.clear();
    this.idToCluster.clear();
    
    clusters.forEach((cluster, index) => {
      this.clusterToId.set(cluster.clusterId, index);
      this.idToCluster.set(index, cluster.clusterId);
    });
    
    this.vocabularySize = clusters.length;
    this.model = new LogSequenceModel(this.vocabularySize, this.config);
  }

  // Convert log sequence to cluster ID sequence
  private logSequenceToClusterSequence(logToCluster: Map<number, number>, startIndex: number, length: number): number[] {
    const sequence: number[] = [];
    
    for (let i = startIndex; i < startIndex + length && i < logToCluster.size; i++) {
      const clusterId = logToCluster.get(i);
      if (clusterId !== undefined) {
        const id = this.clusterToId.get(clusterId);
        if (id !== undefined) {
          sequence.push(id);
        }
      }
    }
    
    return sequence;
  }

  // Train the model on normal log sequences
  train(clusters: LogCluster[], logToCluster: Map<number, number>): void {
    this.buildVocabulary(clusters);
    
    // Generate training sequences
    const sequences: number[][] = [];
    const totalLogs = logToCluster.size;
    
    for (let i = 0; i <= totalLogs - this.config.sequenceLength - 1; i++) {
      const sequence = this.logSequenceToClusterSequence(logToCluster, i, this.config.sequenceLength);
      if (sequence.length === this.config.sequenceLength) {
        sequences.push(sequence);
      }
    }
    
    // Train the model
    this.model.train(sequences);
  }

  // Detect anomalies in log sequences
  detectAnomalies(
    logEntries: LogEntry[],
    logToCluster: Map<number, number>
  ): AnomalyResult[] {
    const anomalies: AnomalyResult[] = [];
    
    for (let i = this.config.sequenceLength; i < logEntries.length; i++) {
      // Get sequence leading up to current log
      const sequence = this.logSequenceToClusterSequence(
        logToCluster,
        i - this.config.sequenceLength,
        this.config.sequenceLength
      );
      
      if (sequence.length === this.config.sequenceLength) {
        // Predict next log template
        const predictions = this.model.predict(sequence);
        
        // Get actual next cluster ID
        const actualClusterId = logToCluster.get(i);
        if (actualClusterId !== undefined) {
          const actualId = this.clusterToId.get(actualClusterId);
          
          if (actualId !== undefined) {
            // Calculate anomaly score
            const predictedProbability = predictions[actualId] || 0;
            const anomalyScore = 1 - predictedProbability;
            
            // Get top predictions
            const topPredictions = predictions
              .map((prob, idx) => ({ id: idx, prob }))
              .sort((a, b) => b.prob - a.prob)
              .slice(0, 3)
              .map(p => this.idToCluster.get(p.id) || -1);
            
            const isAnomaly = anomalyScore > this.config.threshold;
            
            if (isAnomaly) {
              anomalies.push({
                logIndex: i,
                clusterId: actualClusterId,
                anomalyScore,
                isAnomaly,
                predictedNext: topPredictions,
                actualNext: actualClusterId,
                timestamp: logEntries[i].timestamp,
                message: logEntries[i].message
              });
            }
          }
        }
      }
    }
    
    return anomalies;
  }

  // Get anomaly statistics
  getAnomalyStats(anomalies: AnomalyResult[]): {
    totalAnomalies: number;
    avgAnomalyScore: number;
    anomalyRate: number;
    severityDistribution: { low: number; medium: number; high: number };
  } {
    const totalAnomalies = anomalies.length;
    const avgAnomalyScore = anomalies.length > 0 
      ? anomalies.reduce((sum, a) => sum + a.anomalyScore, 0) / anomalies.length 
      : 0;
    
    const severityDistribution = {
      low: anomalies.filter(a => a.anomalyScore < 0.3).length,
      medium: anomalies.filter(a => a.anomalyScore >= 0.3 && a.anomalyScore < 0.7).length,
      high: anomalies.filter(a => a.anomalyScore >= 0.7).length
    };
    
    return {
      totalAnomalies,
      avgAnomalyScore,
      anomalyRate: totalAnomalies / (totalAnomalies + 1000), // Simplified calculation
      severityDistribution
    };
  }
}

export { DeepLog, AnomalyResult, DeepLogConfig };
export type { LogSequenceModel };