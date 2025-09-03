/**
 * Performance Model
 * 
 * This module implements a self-learning TensorFlow.js model for predicting
 * JMeter performance metrics based on historical data.
 */

const tf = require('@tensorflow/tfjs-node');
const { v4: uuidv4 } = require('uuid');

class PerformanceModel {
  constructor() {
    this.modelId = uuidv4();
    this.sequenceLength = 10;
    this.featureCount = 4; // responseTime, throughput, errorRate, activeThreads
    this.model = null;
    this.isTraining = false;
    this.trainingHistory = [];
    this.modelMetadata = {
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      trainingIterations: 0,
      accuracy: 0,
      loss: 0
    };
  }

  /**
   * Initialize the model
   */
  async initialize() {
    if (this.model) {
      return this.model;
    }

    console.log('Initializing performance prediction model...');
    
    // Create a sequential model
    this.model = tf.sequential();
    
    // Add LSTM layer
    this.model.add(tf.layers.lstm({
      units: 64,
      returnSequences: true,
      inputShape: [this.sequenceLength, this.featureCount]
    }));
    
    // Add another LSTM layer
    this.model.add(tf.layers.lstm({
      units: 32,
      returnSequences: false
    }));
    
    // Add Dense layers
    this.model.add(tf.layers.dense({ units: 16, activation: 'relu' }));
    this.model.add(tf.layers.dense({ units: this.featureCount }));
    
    // Compile the model
    this.model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'meanSquaredError',
      metrics: ['mse']
    });
    
    console.log('Model initialized successfully');
    return this.model;
  }

  /**
   * Train the model with new data
   * @param {Array} sequences - Array of input sequences
   * @param {Object} options - Training options
   * @returns {Object} Training results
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
      console.log(`Training model with ${sequences.length} sequences...`);
      
      // Prepare training data
      const { xs, ys } = this._prepareTrainingData(sequences);
      
      // Set training parameters
      const epochs = options.epochs || 10;
      const batchSize = options.batchSize || 32;
      const validationSplit = options.validationSplit || 0.2;
      
      // Train the model
      const history = await this.model.fit(xs, ys, {
        epochs,
        batchSize,
        validationSplit,
        shuffle: true,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            console.log(`Epoch ${epoch + 1}/${epochs} - loss: ${logs.loss.toFixed(4)} - val_loss: ${logs.val_loss.toFixed(4)}`);
          }
        }
      });
      
      // Update model metadata
      this.modelMetadata.trainingIterations += 1;
      this.modelMetadata.updatedAt = new Date().toISOString();
      this.modelMetadata.loss = history.history.loss[history.history.loss.length - 1];
      this.modelMetadata.accuracy = 1 - this.modelMetadata.loss; // Simple accuracy estimation
      
      // Save training history
      this.trainingHistory.push({
        timestamp: new Date().toISOString(),
        sequences: sequences.length,
        epochs,
        loss: this.modelMetadata.loss,
        accuracy: this.modelMetadata.accuracy
      });
      
      console.log('Model training completed successfully');
      
      return {
        success: true,
        modelId: this.modelId,
        iterations: this.modelMetadata.trainingIterations,
        loss: this.modelMetadata.loss,
        accuracy: this.modelMetadata.accuracy,
        history: history.history
      };
    } catch (error) {
      console.error('Error training model:', error);
      return { success: false, message: error.message };
    } finally {
      this.isTraining = false;
    }
  }

  /**
   * Make predictions using the trained model
   * @param {Array} sequence - Input sequence
   * @param {number} steps - Number of steps to predict
   * @returns {Array} Predictions
   */
  async predict(sequence, steps = 1) {
    if (!this.model) {
      await this.initialize();
    }
    
    if (!sequence || sequence.length === 0) {
      return { success: false, message: 'No input sequence provided' };
    }
    
    try {
      console.log(`Making predictions for ${steps} steps ahead...`);
      
      // Prepare input sequence
      let currentSequence = this._normalizeSequence(sequence);
      
      // Ensure sequence is the right length
      if (currentSequence.length < this.sequenceLength) {
        // Pad with zeros if too short
        const padding = Array(this.sequenceLength - currentSequence.length)
          .fill()
          .map(() => Array(this.featureCount).fill(0));
        currentSequence = [...padding, ...currentSequence];
      } else if (currentSequence.length > this.sequenceLength) {
        // Truncate if too long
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
        
        // Calculate confidence based on model metadata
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
          timestamp: Date.now() + ((i + 1) * 60000) // Assuming 1-minute intervals
        });
        
        // Update sequence for next prediction (sliding window)
        currentSequence.shift();
        currentSequence.push(predictionValues);
        
        // Clean up tensors
        input.dispose();
        output.dispose();
      }
      
      return {
        success: true,
        predictionId,
        modelId: this.modelId,
        predictions,
        metadata: {
          modelVersion: this.modelMetadata.version,
          trainingIterations: this.modelMetadata.trainingIterations,
          accuracy: this.modelMetadata.accuracy,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Error making predictions:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Process feedback to improve the model
   * @param {string} predictionId - ID of the prediction
   * @param {Array} actualValues - Actual values that occurred
   * @param {number} rating - User rating of prediction quality (1-5)
   * @returns {Object} Feedback processing results
   */
  async processFeedback(predictionId, actualValues, rating = 3) {
    if (!this.model) {
      return { success: false, message: 'Model not initialized' };
    }
    
    if (!actualValues || actualValues.length === 0) {
      return { success: false, message: 'No actual values provided' };
    }
    
    try {
      console.log(`Processing feedback for prediction ${predictionId}...`);
      
      // Prepare feedback data for training
      const feedbackSequences = this._prepareFeedbackSequences(actualValues);
      
      // Adjust learning rate based on rating
      const learningRate = 0.001 * (rating / 3);
      
      // Update optimizer with new learning rate
      this.model.compile({
        optimizer: tf.train.adam(learningRate),
        loss: 'meanSquaredError',
        metrics: ['mse']
      });
      
      // Train on feedback data
      const result = await this.train(feedbackSequences, {
        epochs: Math.max(1, Math.min(5, rating)),
        batchSize: 16,
        validationSplit: 0.1
      });
      
      return {
        success: true,
        predictionId,
        feedbackProcessed: true,
        improvementMetrics: {
          previousLoss: this.modelMetadata.loss,
          newLoss: result.loss,
          improvement: this.modelMetadata.loss - result.loss
        }
      };
    } catch (error) {
      console.error('Error processing feedback:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Save the model to storage
   * @param {string} path - Path to save the model
   * @returns {Object} Save results
   */
  async saveModel(path) {
    if (!this.model) {
      return { success: false, message: 'No model to save' };
    }
    
    try {
      const savePath = path || `file://./models/performance-model-${this.modelId}`;
      await this.model.save(savePath);
      
      return {
        success: true,
        modelId: this.modelId,
        path: savePath,
        metadata: this.modelMetadata
      };
    } catch (error) {
      console.error('Error saving model:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Load a model from storage
   * @param {string} path - Path to load the model from
   * @returns {Object} Load results
   */
  async loadModel(path) {
    try {
      this.model = await tf.loadLayersModel(path);
      
      // Compile the loaded model
      this.model.compile({
        optimizer: tf.train.adam(0.001),
        loss: 'meanSquaredError',
        metrics: ['mse']
      });
      
      console.log('Model loaded successfully');
      
      return {
        success: true,
        modelId: this.modelId
      };
    } catch (error) {
      console.error('Error loading model:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Prepare training data from sequences
   * @private
   */
  _prepareTrainingData(sequences) {
    // Extract input and output sequences
    const inputs = [];
    const outputs = [];
    
    sequences.forEach(sequence => {
      if (sequence.length > this.sequenceLength) {
        // Create sliding windows
        for (let i = 0; i <= sequence.length - this.sequenceLength - 1; i++) {
          const input = sequence.slice(i, i + this.sequenceLength);
          const output = sequence[i + this.sequenceLength];
          
          // Extract features from each item in sequence
          const inputFeatures = input.map(item => [
            item.responseTime || 0,
            item.throughput || 0,
            item.errorRate || 0,
            item.activeThreads || 0
          ]);
          
          const outputFeatures = [
            output.responseTime || 0,
            output.throughput || 0,
            output.errorRate || 0,
            output.activeThreads || 0
          ];
          
          inputs.push(inputFeatures);
          outputs.push(outputFeatures);
        }
      }
    });
    
    if (inputs.length === 0 || outputs.length === 0) {
      throw new Error('Not enough data to create training sequences');
    }
    
    // Convert to tensors
    const xs = tf.tensor3d(inputs, [inputs.length, this.sequenceLength, this.featureCount]);
    const ys = tf.tensor2d(outputs, [outputs.length, this.featureCount]);
    
    return { xs, ys };
  }

  /**
   * Normalize a sequence for prediction
   * @private
   */
  _normalizeSequence(sequence) {
    return sequence.map(item => [
      item.responseTime || 0,
      item.throughput || 0,
      item.errorRate || 0,
      item.activeThreads || 0
    ]);
  }

  /**
   * Prepare feedback data for training
   * @private
   */
  _prepareFeedbackSequences(actualValues) {
    // Create sequences from actual values
    const sequences = [];
    
    if (actualValues.length >= this.sequenceLength + 1) {
      sequences.push(actualValues);
    } else {
      console.warn('Feedback data too short for sequence creation');
    }
    
    return sequences;
  }
}

module.exports = { PerformanceModel };