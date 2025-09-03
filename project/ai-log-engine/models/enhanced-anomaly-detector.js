/**
 * Enhanced Anomaly Detector
 * 
 * This module implements advanced anomaly detection with:
 * - Multiple detection algorithms
 * - Ensemble methods
 * - Advanced statistical techniques
 * - Adaptive thresholds
 */

const tf = require('@tensorflow/tfjs-node');
const { mean, standardDeviation, quantile } = require('simple-statistics');

class EnhancedAnomalyDetector {
  constructor() {
    this.threshold = 0.7;
    this.sensitivityFactor = 1.0;
    this.models = new Map();
    this.isTraining = false;
    this.baselineStats = null;
    this.ensembleWeights = {
      isolationForest: 0.3,
      autoencoder: 0.3,
      statistical: 0.2,
      clustering: 0.2
    };
    this.detectionHistory = [];
  }

  /**
   * Initialize all anomaly detection models
   */
  async initialize() {
    console.log('Initializing enhanced anomaly detection models...');
    
    // Initialize Isolation Forest model
    this.models.set('isolationForest', await this._createIsolationForest());
    
    // Initialize Autoencoder model
    this.models.set('autoencoder', await this._createAutoencoder());
    
    // Initialize Statistical model
    this.models.set('statistical', this._createStatisticalModel());
    
    // Initialize Clustering model
    this.models.set('clustering', await this._createClusteringModel());
    
    console.log('Enhanced anomaly detection models initialized successfully');
    return this.models;
  }

  /**
   * Create Isolation Forest model
   */
  async _createIsolationForest() {
    return {
      type: 'isolationForest',
      trees: [],
      maxDepth: 10,
      contamination: 0.1,
      predict: (data) => this._isolationForestPredict(data)
    };
  }

  /**
   * Create Autoencoder model
   */
  async _createAutoencoder() {
    const inputDim = 4; // responseTime, throughput, errorRate, activeThreads
    
    // Input layer
    const input = tf.input({shape: [inputDim]});
    
    // Encoder with multiple layers
    const encoded = tf.layers.dense({
      units: 2,
      activation: 'relu',
      kernelRegularizer: tf.regularizers.l1({l1: 1e-4})
    }).apply(input);
    
    // Decoder with multiple layers
    const decoded = tf.layers.dense({
      units: inputDim,
      activation: 'sigmoid'
    }).apply(encoded);
    
    // Create the model
    const model = tf.model({inputs: input, outputs: decoded});
    
    // Compile the model
    model.compile({
      optimizer: 'adam',
      loss: 'meanSquaredError'
    });
    
    return {
      type: 'autoencoder',
      model: model,
      predict: (data) => this._autoencoderPredict(data, model)
    };
  }

  /**
   * Create Statistical model
   */
  _createStatisticalModel() {
    return {
      type: 'statistical',
      thresholds: {},
      predict: (data) => this._statisticalPredict(data)
    };
  }

  /**
   * Create Clustering model
   */
  async _createClusteringModel() {
    return {
      type: 'clustering',
      clusters: [],
      centroids: [],
      predict: (data) => this._clusteringPredict(data)
    };
  }

  /**
   * Train all anomaly detection models
   */
  async train(data, options = {}) {
    if (this.isTraining) {
      return { success: false, message: 'Models are already training' };
    }
    
    if (!data || data.length === 0) {
      return { success: false, message: 'No training data provided' };
    }
    
    try {
      this.isTraining = true;
      console.log(`Training enhanced anomaly detection models with ${data.length} samples...`);
      
      // Prepare training data
      const normalizedData = this._normalizeData(data);
      
      // Train each model
      const trainingResults = {};
      
      // Train Isolation Forest
      trainingResults.isolationForest = await this._trainIsolationForest(normalizedData);
      
      // Train Autoencoder
      trainingResults.autoencoder = await this._trainAutoencoder(normalizedData, options);
      
      // Train Statistical model
      trainingResults.statistical = this._trainStatisticalModel(normalizedData);
      
      // Train Clustering model
      trainingResults.clustering = await this._trainClusteringModel(normalizedData);
      
      // Calculate baseline statistics
      this.baselineStats = await this._calculateBaseline(normalizedData);
      
      // Optimize ensemble weights
      this._optimizeEnsembleWeights(trainingResults);
      
      console.log('Enhanced anomaly detection models training completed successfully');
      
      return {
        success: true,
        trainingResults,
        baselineStats: this.baselineStats,
        ensembleWeights: this.ensembleWeights
      };
    } catch (error) {
      console.error('Error training enhanced anomaly detection models:', error);
      return { success: false, message: error.message };
    } finally {
      this.isTraining = false;
    }
  }

  /**
   * Train Isolation Forest
   */
  async _trainIsolationForest(data) {
    const nTrees = 100;
    const trees = [];
    
    for (let i = 0; i < nTrees; i++) {
      const tree = this._buildIsolationTree(data, 0, 10);
      trees.push(tree);
    }
    
    this.models.get('isolationForest').trees = trees;
    
    return {
      nTrees: nTrees,
      maxDepth: 10,
      contamination: 0.1
    };
  }

  /**
   * Build Isolation Tree
   */
  _buildIsolationTree(data, depth, maxDepth) {
    if (depth >= maxDepth || data.length <= 1) {
      return {
        type: 'leaf',
        size: data.length,
        depth: depth
      };
    }
    
    // Randomly select feature and split point
    const featureIndex = Math.floor(Math.random() * data[0].length);
    const featureValues = data.map(d => d[featureIndex]);
    const minVal = Math.min(...featureValues);
    const maxVal = Math.max(...featureValues);
    const splitPoint = minVal + Math.random() * (maxVal - minVal);
    
    // Split data
    const leftData = data.filter(d => d[featureIndex] < splitPoint);
    const rightData = data.filter(d => d[featureIndex] >= splitPoint);
    
    return {
      type: 'node',
      featureIndex: featureIndex,
      splitPoint: splitPoint,
      left: this._buildIsolationTree(leftData, depth + 1, maxDepth),
      right: this._buildIsolationTree(rightData, depth + 1, maxDepth)
    };
  }

  /**
   * Train Autoencoder
   */
  async _trainAutoencoder(data, options = {}) {
    const autoencoder = this.models.get('autoencoder');
    const tensorData = tf.tensor2d(data);
    
    const epochs = options.epochs || 20;
    const batchSize = options.batchSize || 32;
    
    const history = await autoencoder.model.fit(tensorData, tensorData, {
      epochs,
      batchSize,
      shuffle: true,
      validationSplit: 0.2,
      verbose: 0
    });
    
    tensorData.dispose();
    
    return {
      epochs: epochs,
      loss: history.history.loss[history.history.loss.length - 1],
      valLoss: history.history.val_loss[history.history.val_loss.length - 1]
    };
  }

  /**
   * Train Statistical model
   */
  _trainStatisticalModel(data) {
    const statistical = this.models.get('statistical');
    const thresholds = {};
    
    // Calculate thresholds for each feature
    for (let i = 0; i < data[0].length; i++) {
      const featureValues = data.map(d => d[i]);
      const mean = mean(featureValues);
      const std = standardDeviation(featureValues);
      const q95 = quantile(featureValues, 0.95);
      const q99 = quantile(featureValues, 0.99);
      
      thresholds[i] = {
        mean: mean,
        std: std,
        q95: q95,
        q99: q99,
        zScoreThreshold: 3.0,
        iqrThreshold: 1.5
      };
    }
    
    statistical.thresholds = thresholds;
    
    return {
      features: data[0].length,
      thresholds: Object.keys(thresholds).length
    };
  }

  /**
   * Train Clustering model
   */
  async _trainClusteringModel(data) {
    const clustering = this.models.get('clustering');
    const nClusters = Math.min(5, Math.max(2, Math.floor(data.length / 20)));
    
    // K-means clustering
    const centroids = this._kMeansClustering(data, nClusters);
    const clusters = this._assignClusters(data, centroids);
    
    clustering.centroids = centroids;
    clustering.clusters = clusters;
    
    return {
      nClusters: nClusters,
      centroids: centroids.length
    };
  }

  /**
   * K-means clustering
   */
  _kMeansClustering(data, k) {
    // Initialize centroids randomly
    let centroids = [];
    for (let i = 0; i < k; i++) {
      const randomIndex = Math.floor(Math.random() * data.length);
      centroids.push([...data[randomIndex]]);
    }
    
    // Iterate until convergence
    for (let iteration = 0; iteration < 100; iteration++) {
      const clusters = this._assignClusters(data, centroids);
      const newCentroids = this._calculateCentroids(data, clusters, k);
      
      // Check convergence
      const converged = centroids.every((centroid, i) => 
        centroid.every((val, j) => Math.abs(val - newCentroids[i][j]) < 0.001)
      );
      
      if (converged) break;
      centroids = newCentroids;
    }
    
    return centroids;
  }

  /**
   * Assign data points to clusters
   */
  _assignClusters(data, centroids) {
    return data.map(point => {
      let minDistance = Infinity;
      let bestCluster = 0;
      
      centroids.forEach((centroid, i) => {
        const distance = this._euclideanDistance(point, centroid);
        if (distance < minDistance) {
          minDistance = distance;
          bestCluster = i;
        }
      });
      
      return bestCluster;
    });
  }

  /**
   * Calculate centroids
   */
  _calculateCentroids(data, clusters, k) {
    const centroids = Array(k).fill().map(() => Array(data[0].length).fill(0));
    const counts = Array(k).fill(0);
    
    data.forEach((point, i) => {
      const cluster = clusters[i];
      counts[cluster]++;
      point.forEach((val, j) => {
        centroids[cluster][j] += val;
      });
    });
    
    return centroids.map((centroid, i) => 
      centroid.map(val => counts[i] > 0 ? val / counts[i] : 0)
    );
  }

  /**
   * Euclidean distance
   */
  _euclideanDistance(a, b) {
    return Math.sqrt(a.reduce((sum, val, i) => sum + Math.pow(val - b[i], 2), 0));
  }

  /**
   * Detect anomalies using ensemble methods
   */
  async detectAnomalies(data) {
    if (!this.models.size) {
      await this.initialize();
    }
    
    if (!data || data.length === 0) {
      return { success: false, message: 'No data provided for anomaly detection' };
    }
    
    try {
      console.log(`Detecting anomalies in ${data.length} data points...`);
      
      const normalizedData = this._normalizeData(data);
      const anomalies = [];
      
      // Get predictions from each model
      const predictions = {};
      
      // Isolation Forest predictions
      predictions.isolationForest = await this._isolationForestPredict(normalizedData);
      
      // Autoencoder predictions
      predictions.autoencoder = await this._autoencoderPredict(normalizedData);
      
      // Statistical predictions
      predictions.statistical = this._statisticalPredict(normalizedData);
      
      // Clustering predictions
      predictions.clustering = await this._clusteringPredict(normalizedData);
      
      // Ensemble prediction
      for (let i = 0; i < data.length; i++) {
        const ensembleScore = this._calculateEnsembleScore(predictions, i);
        const isAnomaly = ensembleScore > this.threshold;
        
        if (isAnomaly) {
          anomalies.push({
            index: i,
            score: ensembleScore,
            originalData: data[i],
            modelPredictions: {
              isolationForest: predictions.isolationForest[i],
              autoencoder: predictions.autoencoder[i],
              statistical: predictions.statistical[i],
              clustering: predictions.clustering[i]
            },
            severity: this._calculateSeverity(ensembleScore),
            timestamp: data[i].timestamp || new Date().toISOString()
          });
        }
      }
      
      // Update detection history
      this.detectionHistory.push({
        timestamp: new Date().toISOString(),
        dataPoints: data.length,
        anomalies: anomalies.length,
        anomalyRate: (anomalies.length / data.length) * 100
      });
      
      return {
        success: true,
        anomalies,
        anomalyCount: anomalies.length,
        anomalyRate: (anomalies.length / data.length) * 100,
        threshold: this.threshold,
        ensembleWeights: this.ensembleWeights,
        baselineStats: this.baselineStats
      };
    } catch (error) {
      console.error('Error detecting anomalies:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Isolation Forest prediction
   */
  async _isolationForestPredict(data) {
    const isolationForest = this.models.get('isolationForest');
    const scores = [];
    
    for (const point of data) {
      const pathLengths = isolationForest.trees.map(tree => 
        this._calculatePathLength(point, tree, 0)
      );
      
      const avgPathLength = pathLengths.reduce((a, b) => a + b, 0) / pathLengths.length;
      const anomalyScore = Math.pow(2, -avgPathLength / this._expectedPathLength(data.length));
      scores.push(anomalyScore);
    }
    
    return scores;
  }

  /**
   * Calculate path length in isolation tree
   */
  _calculatePathLength(point, tree, depth) {
    if (tree.type === 'leaf') {
      return depth + this._c(tree.size);
    }
    
    const featureValue = point[tree.featureIndex];
    const nextTree = featureValue < tree.splitPoint ? tree.left : tree.right;
    return this._calculatePathLength(point, nextTree, depth + 1);
  }

  /**
   * Expected path length
   */
  _expectedPathLength(n) {
    if (n <= 1) return 0;
    if (n === 2) return 1;
    return 2 * (Math.log(n - 1) + 0.5772156649) - 2 * (n - 1) / n;
  }

  /**
   * C function for isolation forest
   */
  _c(n) {
    if (n <= 1) return 0;
    return 2 * (Math.log(n - 1) + 0.5772156649) - 2 * (n - 1) / n;
  }

  /**
   * Autoencoder prediction
   */
  async _autoencoderPredict(data) {
    const autoencoder = this.models.get('autoencoder');
    const tensorData = tf.tensor2d(data);
    
    const predictions = autoencoder.model.predict(tensorData);
    const reconstructions = await predictions.array();
    
    const scores = data.map((actual, i) => {
      const predicted = reconstructions[i];
      return this._calculateReconstructionError(actual, predicted);
    });
    
    tensorData.dispose();
    predictions.dispose();
    
    return scores;
  }

  /**
   * Statistical prediction
   */
  _statisticalPredict(data) {
    const statistical = this.models.get('statistical');
    const scores = [];
    
    for (const point of data) {
      let maxScore = 0;
      
      point.forEach((value, i) => {
        const threshold = statistical.thresholds[i];
        if (!threshold) return;
        
        // Z-score
        const zScore = Math.abs((value - threshold.mean) / threshold.std);
        const zScoreAnomaly = zScore > threshold.zScoreThreshold ? zScore / threshold.zScoreThreshold : 0;
        
        // IQR method
        const q1 = threshold.q95 - 1.5 * threshold.std;
        const q3 = threshold.q95 + 1.5 * threshold.std;
        const iqrAnomaly = (value < q1 || value > q3) ? 1 : 0;
        
        maxScore = Math.max(maxScore, zScoreAnomaly, iqrAnomaly);
      });
      
      scores.push(maxScore);
    }
    
    return scores;
  }

  /**
   * Clustering prediction
   */
  async _clusteringPredict(data) {
    const clustering = this.models.get('clustering');
    const scores = [];
    
    for (const point of data) {
      let minDistance = Infinity;
      
      clustering.centroids.forEach(centroid => {
        const distance = this._euclideanDistance(point, centroid);
        minDistance = Math.min(minDistance, distance);
      });
      
      // Normalize distance to 0-1 range
      const normalizedDistance = Math.min(1, minDistance / 2);
      scores.push(normalizedDistance);
    }
    
    return scores;
  }

  /**
   * Calculate ensemble score
   */
  _calculateEnsembleScore(predictions, index) {
    let weightedSum = 0;
    let totalWeight = 0;
    
    Object.entries(this.ensembleWeights).forEach(([model, weight]) => {
      if (predictions[model] && predictions[model][index] !== undefined) {
        weightedSum += predictions[model][index] * weight;
        totalWeight += weight;
      }
    });
    
    return totalWeight > 0 ? weightedSum / totalWeight : 0;
  }

  /**
   * Optimize ensemble weights
   */
  _optimizeEnsembleWeights(trainingResults) {
    // Simple optimization based on model performance
    const weights = {
      isolationForest: 0.3,
      autoencoder: 0.3,
      statistical: 0.2,
      clustering: 0.2
    };
    
    // Adjust weights based on training results
    if (trainingResults.autoencoder && trainingResults.autoencoder.loss < 0.1) {
      weights.autoencoder += 0.1;
      weights.statistical -= 0.05;
      weights.clustering -= 0.05;
    }
    
    // Normalize weights
    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
    Object.keys(weights).forEach(key => {
      weights[key] /= totalWeight;
    });
    
    this.ensembleWeights = weights;
  }

  /**
   * Calculate reconstruction error
   */
  _calculateReconstructionError(actual, predicted) {
    let sumSquaredError = 0;
    for (let i = 0; i < actual.length; i++) {
      sumSquaredError += Math.pow(actual[i] - predicted[i], 2);
    }
    return Math.sqrt(sumSquaredError / actual.length);
  }

  /**
   * Calculate severity
   */
  _calculateSeverity(score) {
    if (score > 0.8) return 'high';
    if (score > 0.6) return 'medium';
    return 'low';
  }

  /**
   * Normalize data
   */
  _normalizeData(data) {
    return data.map(item => [
      this._normalizeValue(item.responseTime, 0, 5000),
      this._normalizeValue(item.throughput, 0, 1000),
      this._normalizeValue(item.errorRate, 0, 100),
      this._normalizeValue(item.activeThreads, 0, 1000)
    ]);
  }

  /**
   * Normalize a single value
   */
  _normalizeValue(value, min, max) {
    if (value === undefined || value === null) {
      return 0;
    }
    return Math.max(0, Math.min(1, (value - min) / (max - min)));
  }

  /**
   * Calculate baseline statistics
   */
  async _calculateBaseline(normalizedData) {
    const predictions = await this._autoencoderPredict(normalizedData);
    const errors = normalizedData.map((actual, i) => {
      const predicted = predictions[i];
      return this._calculateReconstructionError(actual, [predicted, predicted, predicted, predicted]);
    });
    
    return {
      meanError: mean(errors),
      stdDevError: standardDeviation(errors),
      percentile95: quantile(errors, 0.95),
      percentile99: quantile(errors, 0.99),
      maxError: Math.max(...errors),
      minError: Math.min(...errors)
    };
  }

  /**
   * Update model sensitivity
   */
  updateSensitivity(factor) {
    this.sensitivityFactor = Math.max(0.5, Math.min(2.0, factor));
    this.threshold = 0.7 / this.sensitivityFactor;
    console.log(`Anomaly detection sensitivity updated to ${this.sensitivityFactor}`);
    return { success: true, sensitivityFactor: this.sensitivityFactor, threshold: this.threshold };
  }

  /**
   * Get model status
   */
  getStatus() {
    return {
      isInitialized: this.models.size > 0,
      isTraining: this.isTraining,
      models: Array.from(this.models.keys()),
      ensembleWeights: this.ensembleWeights,
      threshold: this.threshold,
      sensitivityFactor: this.sensitivityFactor,
      baselineStats: this.baselineStats,
      detectionHistory: this.detectionHistory.slice(-10) // Last 10 detections
    };
  }
}

module.exports = { EnhancedAnomalyDetector };
