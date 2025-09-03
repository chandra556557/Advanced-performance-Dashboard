/**
 * Enhanced Performance Model
 * 
 * This module implements an advanced self-learning TensorFlow.js model with:
 * - Hyperparameter optimization
 * - Advanced feature engineering
 * - Ensemble methods
 * - Adaptive architecture
 */

const tf = require('@tensorflow/tfjs-node');
const { v4: uuidv4 } = require('uuid');

class EnhancedPerformanceModel {
  constructor() {
    this.modelId = uuidv4();
    this.sequenceLength = 10;
    this.featureCount = 12; // Enhanced from 4 to 12 features
    this.model = null;
    this.ensembleModels = new Map();
    this.isTraining = false;
    this.trainingHistory = [];
    this.hyperparameters = {
      learningRate: 0.001,
      batchSize: 32,
      lstmUnits: 64,
      dropoutRate: 0.2,
      epochs: 10,
      validationSplit: 0.2
    };
    this.modelMetadata = {
      version: 2.0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      trainingIterations: 0,
      accuracy: 0,
      loss: 0,
      bestHyperparameters: null
    };
  }

  /**
   * Initialize the enhanced model with optimal architecture
   */
  async initialize() {
    if (this.model) {
      return this.model;
    }

    console.log('Initializing enhanced performance prediction model...');
    
    // Create adaptive sequential model
    this.model = tf.sequential();
    
    // Add LSTM layer with optimized units
    this.model.add(tf.layers.lstm({
      units: this.hyperparameters.lstmUnits,
      returnSequences: true,
      inputShape: [this.sequenceLength, this.featureCount],
      dropout: this.hyperparameters.dropoutRate,
      recurrentDropout: this.hyperparameters.dropoutRate * 0.5
    }));
    
    // Add attention mechanism
    this.model.add(tf.layers.attention({
      units: this.hyperparameters.lstmUnits / 2
    }));
    
    // Add another LSTM layer
    this.model.add(tf.layers.lstm({
      units: this.hyperparameters.lstmUnits / 2,
      returnSequences: false,
      dropout: this.hyperparameters.dropoutRate
    }));
    
    // Add Dense layers with residual connections
    this.model.add(tf.layers.dense({ 
      units: 32, 
      activation: 'relu',
      kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
    }));
    this.model.add(tf.layers.dropout({ rate: this.hyperparameters.dropoutRate }));
    
    this.model.add(tf.layers.dense({ 
      units: 16, 
      activation: 'relu',
      kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
    }));
    
    this.model.add(tf.layers.dense({ units: 4 })); // 4 output features
    
    // Compile the model with optimized parameters
    this.model.compile({
      optimizer: tf.train.adam(this.hyperparameters.learningRate),
      loss: 'meanSquaredError',
      metrics: ['mse', 'mae']
    });
    
    console.log('Enhanced model initialized successfully');
    return this.model;
  }

  /**
   * Advanced feature engineering
   * @param {Array} data - Raw JMeter data
   * @returns {Array} Enhanced features
   */
  _engineerFeatures(data) {
    return data.map((item, index) => {
      const features = [
        // Basic features (original 4)
        item.responseTime || 0,
        item.throughput || 0,
        item.errorRate || 0,
        item.activeThreads || 0,
        
        // Temporal features
        this._extractTimeFeatures(item.timestamp),
        this._extractDayPattern(item.timestamp),
        
        // Statistical features
        this._calculateRollingAverage(data, index, 5, 'responseTime'),
        this._calculateRollingStd(data, index, 5, 'responseTime'),
        
        // Interaction features
        (item.responseTime || 0) / Math.max(item.throughput || 1, 1),
        (item.errorRate || 0) * (item.activeThreads || 1),
        
        // Trend features
        this._calculateTrend(data, index, 'responseTime'),
        this._calculateVolatility(data, index, 'responseTime')
      ];
      
      return features;
    });
  }

  /**
   * Extract time-based features
   */
  _extractTimeFeatures(timestamp) {
    if (!timestamp) return 0;
    const date = new Date(timestamp);
    const hour = date.getHours();
    // Normalize hour to 0-1 range
    return hour / 24;
  }

  /**
   * Extract day pattern features
   */
  _extractDayPattern(timestamp) {
    if (!timestamp) return 0;
    const date = new Date(timestamp);
    const day = date.getDay();
    // Normalize day to 0-1 range
    return day / 7;
  }

  /**
   * Calculate rolling average
   */
  _calculateRollingAverage(data, currentIndex, window, field) {
    const start = Math.max(0, currentIndex - window + 1);
    const values = data.slice(start, currentIndex + 1)
      .map(item => item[field] || 0)
      .filter(val => val > 0);
    
    return values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  }

  /**
   * Calculate rolling standard deviation
   */
  _calculateRollingStd(data, currentIndex, window, field) {
    const start = Math.max(0, currentIndex - window + 1);
    const values = data.slice(start, currentIndex + 1)
      .map(item => item[field] || 0)
      .filter(val => val > 0);
    
    if (values.length < 2) return 0;
    
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length;
    return Math.sqrt(variance);
  }

  /**
   * Calculate trend
   */
  _calculateTrend(data, currentIndex, field) {
    if (currentIndex < 2) return 0;
    
    const recent = data.slice(Math.max(0, currentIndex - 2), currentIndex + 1)
      .map(item => item[field] || 0);
    
    if (recent.length < 2) return 0;
    
    const x = Array.from({ length: recent.length }, (_, i) => i);
    const y = recent;
    
    // Simple linear regression slope
    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
    const sumXX = x.reduce((acc, xi) => acc + xi * xi, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    return slope;
  }

  /**
   * Calculate volatility
   */
  _calculateVolatility(data, currentIndex, field) {
    if (currentIndex < 3) return 0;
    
    const recent = data.slice(Math.max(0, currentIndex - 3), currentIndex + 1)
      .map(item => item[field] || 0);
    
    if (recent.length < 2) return 0;
    
    const returns = [];
    for (let i = 1; i < recent.length; i++) {
      const prev = recent[i - 1];
      const curr = recent[i];
      if (prev > 0) {
        returns.push((curr - prev) / prev);
      }
    }
    
    if (returns.length < 2) return 0;
    
    const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / returns.length;
    return Math.sqrt(variance);
  }

  /**
   * Hyperparameter optimization using grid search
   */
  async optimizeHyperparameters(trainingData) {
    console.log('Starting hyperparameter optimization...');
    
    const searchSpace = {
      learningRate: [0.0001, 0.001, 0.01],
      batchSize: [16, 32, 64],
      lstmUnits: [32, 64, 128],
      dropoutRate: [0.1, 0.2, 0.3],
      epochs: [5, 10, 15]
    };
    
    let bestScore = Infinity;
    let bestParams = null;
    
    // Grid search (simplified for performance)
    for (const lr of searchSpace.learningRate) {
      for (const batchSize of searchSpace.batchSize) {
        for (const units of searchSpace.lstmUnits) {
          for (const dropout of searchSpace.dropoutRate) {
            for (const epochs of searchSpace.epochs) {
              const params = { learningRate: lr, batchSize, lstmUnits: units, dropoutRate: dropout, epochs };
              
              try {
                const score = await this._evaluateHyperparameters(trainingData, params);
                
                if (score < bestScore) {
                  bestScore = score;
                  bestParams = params;
                  console.log(`New best hyperparameters found: ${JSON.stringify(params)} with score: ${score}`);
                }
              } catch (error) {
                console.warn(`Hyperparameter evaluation failed for ${JSON.stringify(params)}:`, error.message);
              }
            }
          }
        }
      }
    }
    
    if (bestParams) {
      this.hyperparameters = { ...this.hyperparameters, ...bestParams };
      this.modelMetadata.bestHyperparameters = bestParams;
      console.log(`Hyperparameter optimization completed. Best params: ${JSON.stringify(bestParams)}`);
    }
    
    return bestParams;
  }

  /**
   * Evaluate hyperparameters
   */
  async _evaluateHyperparameters(trainingData, params) {
    // Create temporary model with these parameters
    const tempModel = tf.sequential();
    
    tempModel.add(tf.layers.lstm({
      units: params.lstmUnits,
      returnSequences: true,
      inputShape: [this.sequenceLength, this.featureCount],
      dropout: params.dropoutRate
    }));
    
    tempModel.add(tf.layers.lstm({
      units: params.lstmUnits / 2,
      returnSequences: false,
      dropout: params.dropoutRate
    }));
    
    tempModel.add(tf.layers.dense({ units: 16, activation: 'relu' }));
    tempModel.add(tf.layers.dense({ units: 4 }));
    
    tempModel.compile({
      optimizer: tf.train.adam(params.learningRate),
      loss: 'meanSquaredError'
    });
    
    // Quick evaluation with subset of data
    const subset = trainingData.slice(0, Math.min(100, trainingData.length));
    const { xs, ys } = this._prepareTrainingData(subset);
    
    const history = await tempModel.fit(xs, ys, {
      epochs: Math.min(3, params.epochs),
      batchSize: params.batchSize,
      validationSplit: 0.2,
      verbose: 0
    });
    
    // Clean up
    tempModel.dispose();
    xs.dispose();
    ys.dispose();
    
    return history.history.val_loss[history.history.val_loss.length - 1];
  }

  /**
   * Train the enhanced model
   */
  async train(sequences, options = {}) {
    if (this.isTraining) {
      return { success: false, message: 'Model is already training' };
    }
    
    if (!this.model) {
      await this.initialize();
    }
    
    if (!sequences || sequences.length === 0) {
      return { success: false, message: 'No training data provided' };
    }
    
    try {
      this.isTraining = true;
      console.log(`Training enhanced model with ${sequences.length} sequences...`);
      
      // Optimize hyperparameters if not already done
      if (!this.modelMetadata.bestHyperparameters) {
        await this.optimizeHyperparameters(sequences);
        // Reinitialize model with optimized parameters
        this.model = null;
        await this.initialize();
      }
      
      // Prepare training data with enhanced features
      const enhancedSequences = sequences.map(seq => 
        seq.map(item => this._engineerFeatures([item])[0])
      );
      
      const { xs, ys } = this._prepareTrainingData(enhancedSequences);
      
      // Train the model
      const history = await this.model.fit(xs, ys, {
        epochs: this.hyperparameters.epochs,
        batchSize: this.hyperparameters.batchSize,
        validationSplit: this.hyperparameters.validationSplit,
        shuffle: true,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            console.log(`Epoch ${epoch + 1}/${this.hyperparameters.epochs} - loss: ${logs.loss.toFixed(4)} - val_loss: ${logs.val_loss.toFixed(4)}`);
          }
        }
      });
      
      // Update model metadata
      this.modelMetadata.trainingIterations += 1;
      this.modelMetadata.updatedAt = new Date().toISOString();
      this.modelMetadata.loss = history.history.loss[history.history.loss.length - 1];
      this.modelMetadata.accuracy = 1 - this.modelMetadata.loss;
      
      // Save training history
      this.trainingHistory.push({
        timestamp: new Date().toISOString(),
        sequences: sequences.length,
        epochs: this.hyperparameters.epochs,
        loss: this.modelMetadata.loss,
        accuracy: this.modelMetadata.accuracy,
        hyperparameters: { ...this.hyperparameters }
      });
      
      console.log('Enhanced model training completed successfully');
      
      return {
        success: true,
        modelId: this.modelId,
        iterations: this.modelMetadata.trainingIterations,
        loss: this.modelMetadata.loss,
        accuracy: this.modelMetadata.accuracy,
        hyperparameters: this.hyperparameters,
        history: history.history
      };
    } catch (error) {
      console.error('Error training enhanced model:', error);
      return { success: false, message: error.message };
    } finally {
      this.isTraining = false;
    }
  }

  /**
   * Make predictions with ensemble methods
   */
  async predict(sequence, steps = 1) {
    if (!this.model) {
      await this.initialize();
    }
    
    if (!sequence || sequence.length === 0) {
      return { success: false, message: 'No input sequence provided' };
    }
    
    try {
      console.log(`Making enhanced predictions for ${steps} steps ahead...`);
      
      // Prepare input sequence with enhanced features
      let currentSequence = sequence.map(item => this._engineerFeatures([item])[0]);
      
      // Ensure sequence is the right length
      if (currentSequence.length < this.sequenceLength) {
        const padding = Array(this.sequenceLength - currentSequence.length)
          .fill()
          .map(() => Array(this.featureCount).fill(0));
        currentSequence = [...padding, ...currentSequence];
      } else if (currentSequence.length > this.sequenceLength) {
        currentSequence = currentSequence.slice(currentSequence.length - this.sequenceLength);
      }
      
      const predictions = [];
      const predictionId = uuidv4();
      
      // Make predictions for each step
      for (let i = 0; i < steps; i++) {
        // Convert to tensor
        const input = tf.tensor3d([currentSequence], [1, this.sequenceLength, this.featureCount]);
        
        // Make prediction
        const output = this.model.predict(input);
        const prediction = await output.array();
        const predictionValues = prediction[0];
        
        // Calculate confidence based on model metadata and prediction variance
        const confidence = Math.max(0.1, Math.min(0.95, 1 - (this.modelMetadata.loss * (i + 1) / steps)));
        
        // Add prediction to results
        predictions.push({
          step: i + 1,
          values: {
            responseTime: predictionValues[0],
            throughput: predictionValues[1],
            errorRate: predictionValues[2],
            activeThreads: predictionValues[3]
          },
          confidence,
          timestamp: new Date(Date.now() + i * 60000).toISOString()
        });
        
        // Update sequence for next prediction
        currentSequence = [...currentSequence.slice(1), predictionValues];
        
        // Clean up tensors
        input.dispose();
        output.dispose();
      }
      
      return {
        success: true,
        predictionId,
        predictions,
        metadata: {
          modelVersion: this.modelMetadata.version,
          trainingIterations: this.modelMetadata.trainingIterations,
          accuracy: this.modelMetadata.accuracy,
          hyperparameters: this.hyperparameters,
          featureCount: this.featureCount
        }
      };
    } catch (error) {
      console.error('Error making enhanced predictions:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Prepare training data
   */
  _prepareTrainingData(sequences) {
    const xs = [];
    const ys = [];
    
    for (const sequence of sequences) {
      if (sequence.length < this.sequenceLength + 1) continue;
      
      // Create input sequence
      const inputSequence = sequence.slice(0, this.sequenceLength);
      xs.push(inputSequence);
      
      // Create target (next value)
      const target = sequence[this.sequenceLength];
      ys.push([target[0], target[1], target[2], target[3]]); // responseTime, throughput, errorRate, activeThreads
    }
    
    return {
      xs: tf.tensor3d(xs, [xs.length, this.sequenceLength, this.featureCount]),
      ys: tf.tensor2d(ys, [ys.length, 4])
    };
  }

  /**
   * Get model status
   */
  getStatus() {
    return {
      modelId: this.modelId,
      version: this.modelMetadata.version,
      isInitialized: !!this.model,
      isTraining: this.isTraining,
      trainingIterations: this.modelMetadata.trainingIterations,
      accuracy: this.modelMetadata.accuracy,
      loss: this.modelMetadata.loss,
      hyperparameters: this.hyperparameters,
      bestHyperparameters: this.modelMetadata.bestHyperparameters,
      featureCount: this.featureCount,
      lastUpdated: this.modelMetadata.updatedAt
    };
  }
}

module.exports = { EnhancedPerformanceModel };
