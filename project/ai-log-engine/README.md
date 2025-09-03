# JMeter Self-Learning AI Engine

A powerful AI engine that analyzes JMeter test results, learns from historical data, and provides predictions and insights to improve performance testing.

## Features

- **Self-learning AI models**: Continuously improve predictions based on feedback
- **Anomaly detection**: Identify unusual patterns in JMeter test results
- **Performance prediction**: Forecast future performance metrics
- **Real-time analysis**: Process JMeter data in real-time with WebSocket support
- **Comprehensive insights**: Generate actionable insights from test results
- **Feedback loop**: Incorporate user feedback to enhance model accuracy

## Architecture

The AI engine consists of several key components:

1. **Data Processor**: Preprocesses JMeter test results for AI model consumption
2. **Performance Model**: LSTM-based model for predicting performance metrics
3. **Anomaly Detector**: Autoencoder-based model for identifying anomalies
4. **Prediction Engine**: Coordinates between models and implements the feedback loop
5. **Real-time Feedback Loop**: Enables real-time analysis and continuous learning
6. **API Routes**: RESTful endpoints for interacting with the AI engine

## Installation

```bash
# Install dependencies
npm install

# Start the server
node index.js
```

### Installation Troubleshooting

If you encounter `ERR_DLOPEN_FAILED` errors related to TensorFlow.js native bindings, you have two options:

1. See the `INSTALLATION_GUIDE.md` file for detailed troubleshooting steps to fix TensorFlow.js installation issues.

2. Use the simplified version of the AI engine that doesn't require TensorFlow.js:

```bash
# On Windows
run-simplified-engine.bat

# On Linux/Mac
cd simplified-engine
npm install
node index.js
```

The simplified version uses statistical methods instead of deep learning but provides similar functionality.

## API Endpoints

### Analysis and Prediction

- `POST /api/analyze`: Analyze JMeter test results
- `POST /api/train`: Train the AI models with new data
- `POST /api/predict`: Make predictions based on current data
- `POST /api/feedback`: Process feedback to improve the models
- `GET /api/status`: Get the current status of the AI models
- `POST /api/reset`: Reset the AI models to their initial state

### Real-time Analysis

- `POST /api/realtime/start`: Start a real-time analysis session
- `POST /api/realtime/update`: Update a session with new data
- `POST /api/realtime/end`: End a real-time analysis session
- `GET /api/realtime/sessions`: Get active sessions information
- WebSocket connection: `ws://server:port?sessionId=<sessionId>`

## Usage Examples

### Analyzing JMeter Test Results

```javascript
fetch('http://localhost:3005/api/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    testResults: jmeterResults
  })
})
.then(response => response.json())
.then(data => console.log(data));
```

### Training the Model

```javascript
fetch('http://localhost:3005/api/train', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    testResults: jmeterResults,
    feedback: {
      rating: 4,  // 1-5 rating
      comments: 'Good predictions but missed some spikes'
    }
  })
})
.then(response => response.json())
.then(data => console.log(data));
```

### Real-time Analysis with WebSockets

```javascript
// Start a real-time session
fetch('http://localhost:3005/api/realtime/start', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    sessionId: 'test-session-123',
    initialData: initialJMeterData
  })
})
.then(response => response.json())
.then(data => {
  // Connect to WebSocket for real-time updates
  const ws = new WebSocket(`ws://localhost:3005?sessionId=${data.sessionId}`);
  
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    console.log('Received:', message);
    
    // Handle different message types
    if (message.type === 'new_prediction') {
      // Update UI with new prediction
    } else if (message.type === 'model_trained') {
      // Model was auto-trained
    }
  };
});

// Update the session with new data
function updateSession(newData) {
  fetch('http://localhost:3005/api/realtime/update', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: 'test-session-123',
      data: newData
    })
  });
}
```

## Input Data Format

The AI engine expects JMeter test results in the following format:

```javascript
{
  "summary": {
    "totalSamples": 1000,
    "errorCount": 5,
    "errorRate": 0.5,
    "meanResponseTime": 250,
    "medianResponseTime": 220,
    "minResponseTime": 50,
    "maxResponseTime": 1200,
    "throughput": 50.5,  // requests per second
    "receivedKBytesPerSec": 256.3,
    "sentKBytesPerSec": 32.1
  },
  "timeSeriesData": [
    {
      "timestamp": 1623456789000,
      "responseTime": 230,
      "throughput": 48.2,
      "errorCount": 0,
      "activeThreads": 50
    },
    // More time series data points...
  ],
  "endpoints": [
    {
      "label": "/api/users",
      "samples": 200,
      "average": 180,
      "median": 175,
      "90percentile": 230,
      "95percentile": 280,
      "99percentile": 350,
      "min": 40,
      "max": 500,
      "errorCount": 2,
      "errorRate": 1.0
    },
    // More endpoints...
  ]
}
```

## Model Training and Feedback

The AI engine uses a self-learning approach that continuously improves its predictions based on feedback. The feedback loop works as follows:

1. The engine makes predictions based on current data
2. Users provide feedback on prediction accuracy (rating 1-5)
3. The engine adjusts its models based on the feedback
4. Future predictions incorporate the learned improvements

This approach allows the engine to adapt to specific application patterns and improve over time.

## Dependencies

### Full Version
- Node.js (v14+)
- Express.js
- TensorFlow.js
- Redis (optional, for model persistence)
- WebSocket

### Simplified Version
- Node.js (v14+)
- Express.js
- simple-statistics
- natural (NLP library)
- WebSocket

## License

MIT