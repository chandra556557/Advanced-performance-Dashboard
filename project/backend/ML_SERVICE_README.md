# ML Service for Performance Analysis

This service provides machine learning capabilities for analyzing performance metrics, logs, and test results. It's designed to be integrated with the existing backend infrastructure.

## Features

- **Classification Models**: Train and use various classification models for performance issue detection
- **Clustering**: Automatically group similar data points to identify patterns
- **Dimensionality Reduction**: PCA for reducing feature space
- **Model Management**: Versioning and persistence of trained models
- **RESTful API**: Easy integration with other services

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables in `.env`:
   ```
   PORT=3001
   NODE_ENV=development
   MODEL_DIR=./models
   ```

3. Start the service:
   ```bash
   npm start
   ```

## API Endpoints

### Train a Model

```http
POST /api/ml/train
Content-Type: application/json

{
  "features": [
    [1.2, 3.4, 5.6],
    [2.3, 4.5, 6.7],
    ...
  ],
  "labels": [0, 1, 0, ...],
  "options": {
    "modelType": "random-forest",
    "testSize": 0.2,
    "randomState": 42
  }
}
```

### Perform Clustering

```http
POST /api/ml/cluster
Content-Type: application/json

{
  "data": [
    [1.2, 3.4, 5.6],
    [2.3, 4.5, 6.7],
    ...
  ],
  "options": {
    "k": 3,
    "maxIterations": 300
  }
}
```

### List Available Models

```http
GET /api/ml/models
```

## Model Types

1. **Random Forest**
   - Good for classification tasks
   - Handles non-linear relationships well
   - Robust to outliers

2. **K-Means Clustering**
   - Unsupervised learning for pattern discovery
   - Useful for anomaly detection
   - Can be combined with PCA for better results

## Performance Considerations

- For large datasets, consider using batch processing
- Enable caching for frequently accessed models
- Monitor memory usage when training large models
- Use PCA for high-dimensional data to improve performance

## Error Handling

All endpoints return appropriate HTTP status codes and error messages in the following format:

```json
{
  "error": "Error message",
  "details": "Additional error details if available"
}
```

## Logging

Logs are stored in `logs/ml-service.log` with the following format:
```
{"level":"info","message":"Model training started","timestamp":"2023-11-01T12:00:00.000Z"}
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
