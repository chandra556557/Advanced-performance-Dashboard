# Simplified JMeter AI Log Engine

## Overview

This is a simplified version of the JMeter AI Log Engine that uses statistical methods instead of TensorFlow.js deep learning models. It provides similar functionality for analyzing JMeter test results, detecting anomalies, and making predictions, but without the dependency on TensorFlow.js native bindings.

## Features

- **Statistical Performance Analysis**: Analyzes JMeter test results using statistical methods
- **Anomaly Detection**: Identifies unusual patterns in performance metrics
- **Trend Prediction**: Forecasts future performance based on historical data
- **Self-Learning**: Improves over time through feedback
- **Real-Time Analysis**: Supports WebSocket connections for live updates

## Installation

```bash
cd simplified-engine
npm install
```

This simplified version has fewer dependencies and should install without the native binding issues that can occur with TensorFlow.js.

## Usage

### Starting the Server

```bash
node index.js
```

The server will start on port 3001 by default. You can change this by setting the PORT environment variable.

### API Endpoints

#### Analyze JMeter Results

```
POST /api/analyze
```

Analyzes JMeter test results and returns insights.

**Request Body:**

```json
{
  "jmeterResults": {
    "totalSamples": 1000,
    "errorRate": 0.05,
    "avgResponseTime": 250,
    "throughput": 50,
    "timeSeriesData": {
      "timestamps": [1625097600000, 1625097660000, ...],
      "responseTime": [240, 245, ...],
      "throughput": [48, 52, ...],
      "errorCount": [2, 3, ...]
    }
  }
}
```

#### Train Model

```
POST /api/train
```

Trains the statistical models with JMeter test results.

**Request Body:**

```json
{
  "jmeterResults": { ... },
  "options": {
    "sensitivityThreshold": 2.5
  }
}
```

#### Make Predictions

```
POST /api/predict
```

Makes predictions based on JMeter test results.

**Request Body:**

```json
{
  "jmeterResults": { ... },
  "options": {
    "horizon": 10
  }
}
```

#### Process Feedback

```
POST /api/feedback
```

Processes feedback to improve the models.

**Request Body:**

```json
{
  "predictionId": "pred_1625097600000_1",
  "actualResults": {
    "responseTime": {
      "values": [245, 250, ...]
    }
  },
  "feedback": {
    "anomalies": {
      "adjustSensitivity": true,
      "falsePositives": ["throughput"],
      "falseNegatives": []
    }
  }
}
```

#### Real-Time Sessions

```
POST /api/sessions/start
```

Starts a new real-time analysis session.

**Request Body:**

```json
{
  "initialData": { ... },
  "options": {
    "predictionInterval": 30000,
    "autoTrain": true,
    "trainingThreshold": 5
  }
}
```

```
POST /api/sessions/:sessionId/update
```

Updates an existing session with new data.

**Request Body:**

```json
{
  "data": { ... }
}
```

```
POST /api/sessions/:sessionId/end
```

Ends an active session.

```
GET /api/sessions
```

Lists all active sessions.

### WebSocket Connection

Connect to the WebSocket endpoint at `ws://localhost:3001` to receive real-time updates.

**Subscribe to a session:**

```json
{
  "action": "subscribe",
  "sessionId": "session_1625097600000_abc123"
}
```

**Submit feedback:**

```json
{
  "action": "feedback",
  "sessionId": "session_1625097600000_abc123",
  "payload": {
    "actualResults": { ... },
    "options": { ... }
  }
}
```

## Differences from Full Version

This simplified version differs from the full TensorFlow.js-based version in the following ways:

1. **Statistical vs. Deep Learning**: Uses statistical methods instead of neural networks
2. **Lighter Dependencies**: No TensorFlow.js or native binding requirements
3. **Performance**: May be less accurate for complex patterns but faster to train
4. **Memory Usage**: Significantly lower memory footprint
5. **Installation**: Easier to install without native compilation issues

## Architecture

The simplified engine consists of the following components:

- **DataProcessor**: Preprocesses JMeter test results
- **StatisticalModel**: Predicts performance metrics using statistical methods
- **StatisticalAnomalyDetector**: Identifies anomalies using statistical approaches
- **PredictionEngine**: Coordinates between models and handles analysis
- **RealTimeFeedbackLoop**: Manages WebSocket connections and real-time sessions

## Self-Learning Mechanism

The simplified engine still implements self-learning through:

1. **Baseline Statistics**: Builds a statistical profile of normal behavior
2. **Trend Analysis**: Updates trend coefficients based on new data
3. **Seasonality Detection**: Identifies and refines seasonal patterns
4. **Sensitivity Adjustment**: Tunes anomaly detection thresholds based on feedback

## License

ISC