import React, { useState, useEffect } from 'react';
import { Card, Tabs, Tab, Alert, Spinner, Button, Badge, Row, Col } from 'react-bootstrap';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { RefreshCw, Activity, TrendingUp, Users, Zap, BarChart3, Target } from 'lucide-react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement,
  BarElement
} from 'chart.js';
import useMLDashboard from '../hooks/useMLDashboard';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
);

const MLDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('models');
  const [predictions, setPredictions] = useState<any>(null);
  const [forecasts, setForecasts] = useState<any>(null);
  const [loadingPredictions, setLoadingPredictions] = useState(false);
  const { metrics, isLoading, error, isConnected, refresh } = useMLDashboard();

  // Fetch predictive analytics data
  const fetchPredictiveData = async () => {
    setLoadingPredictions(true);
    try {
      // Fetch performance predictions
      const predictionsResponse = await fetch('/api/ml/predictions/performance');
      if (predictionsResponse.ok) {
        const predictionsData = await predictionsResponse.json();
        setPredictions(predictionsData);
      }

      // Fetch forecasts
      const forecastResponse = await fetch('/api/ml/forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: [100, 105, 98, 110, 95, 102, 108, 96],
          horizon: 12,
          forecastType: 'performance'
        })
      });
      if (forecastResponse.ok) {
        const forecastData = await forecastResponse.json();
        setForecasts(forecastData);
      }
    } catch (error) {
      console.error('Error fetching predictive data:', error);
    } finally {
      setLoadingPredictions(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'predictions') {
      fetchPredictiveData();
    }
  }, [activeTab]);

  // Prepare chart data from real metrics
  const modelAccuracyData = {
    labels: ['6h ago', '5h ago', '4h ago', '3h ago', '2h ago', '1h ago'],
    datasets: [
      {
        label: 'Model Accuracy (%)',
        data: metrics?.modelAccuracy || [0, 0, 0, 0, 0, 0],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.1)',
        tension: 0.1,
        fill: true,
      },
    ],
  };

  const performanceData = {
    labels: ['Precision', 'Recall', 'F1-Score'],
    datasets: [
      {
        data: metrics ? [
          (metrics.modelPerformance.precision * 100).toFixed(1),
          (metrics.modelPerformance.recall * 100).toFixed(1),
          (metrics.modelPerformance.f1Score * 100).toFixed(1)
        ] : [0, 0, 0],
        backgroundColor: [
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 99, 132, 0.8)',
          'rgba(255, 205, 86, 0.8)'
        ],
        borderColor: [
          'rgba(54, 162, 235, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(255, 205, 86, 1)'
        ],
        borderWidth: 2
      }
    ]
  };

  const realTimeMetricsData = {
    labels: ['Response Time (ms)', 'Throughput (req/s)', 'Error Rate (%)', 'Active Connections'],
    datasets: [
      {
        label: 'Real-time Metrics',
        data: metrics ? [
          metrics.realTimeMetrics.responseTime,
          metrics.realTimeMetrics.throughput / 10, // Scale down for better visualization
          metrics.realTimeMetrics.errorRate,
          metrics.realTimeMetrics.activeConnections
        ] : [0, 0, 0, 0],
        backgroundColor: 'rgba(153, 102, 255, 0.6)',
        borderColor: 'rgba(153, 102, 255, 1)',
        borderWidth: 1
      }
    ]
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Error Loading ML Dashboard</Alert.Heading>
        <p>{error}</p>
      </Alert>
    );
  }

  return (
    <Card className="shadow-sm">
      <Card.Header className="d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <h5 className="mb-0 me-3">Machine Learning Dashboard</h5>
          <Badge bg={isConnected ? 'success' : 'danger'} className="me-2">
            {isConnected ? 'Connected' : 'Disconnected'}
          </Badge>
          {metrics && (
            <small className="text-muted">
              Last updated: {metrics.lastUpdated.toLocaleTimeString()}
            </small>
          )}
        </div>
        <Button 
          variant="outline-primary" 
          size="sm" 
          onClick={refresh}
          disabled={isLoading}
        >
          <RefreshCw size={16} className={isLoading ? 'spin' : ''} />
          {isLoading ? ' Refreshing...' : ' Refresh'}
        </Button>
      </Card.Header>
      <Card.Body>
        {/* Real-time Metrics Summary */}
        {metrics && (
          <Row className="mb-4">
            <Col md={3}>
              <Card className="text-center border-0 bg-light">
                <Card.Body className="py-2">
                  <Activity className="text-primary mb-1" size={20} />
                  <div className="fw-bold">{metrics.realTimeMetrics.responseTime.toFixed(0)}ms</div>
                  <small className="text-muted">Response Time</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center border-0 bg-light">
                <Card.Body className="py-2">
                  <TrendingUp className="text-success mb-1" size={20} />
                  <div className="fw-bold">{metrics.realTimeMetrics.throughput.toFixed(0)}</div>
                  <small className="text-muted">Throughput (req/s)</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center border-0 bg-light">
                <Card.Body className="py-2">
                  <Zap className="text-warning mb-1" size={20} />
                  <div className="fw-bold">{metrics.realTimeMetrics.errorRate.toFixed(2)}%</div>
                  <small className="text-muted">Error Rate</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center border-0 bg-light">
                <Card.Body className="py-2">
                  <Users className="text-info mb-1" size={20} />
                  <div className="fw-bold">{metrics.realTimeMetrics.activeConnections}</div>
                  <small className="text-muted">Active Connections</small>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k || 'models')}
          className="mb-3"
        >
          <Tab eventKey="models" title="Model Performance">
            <div className="mt-3">
              <Row>
                <Col md={8}>
                  <h6>Model Accuracy Over Time</h6>
                  <div style={{ height: '300px' }}>
                    <Line 
                      data={modelAccuracyData} 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                          y: {
                            beginAtZero: false,
                            min: 60,
                            max: 100
                          }
                        }
                      }}
                    />
                  </div>
                </Col>
                <Col md={4}>
                  <h6>Performance Metrics</h6>
                  <div style={{ height: '300px' }}>
                    <Doughnut 
                      data={performanceData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'bottom'
                          }
                        }
                      }}
                    />
                  </div>
                </Col>
              </Row>
              {metrics && (
                <div className="mt-3">
                  <Row>
                    <Col md={4}>
                      <div className="text-center p-3 bg-light rounded">
                        <div className="h4 text-primary">{metrics.trainingProgress.toFixed(1)}%</div>
                        <small>Training Progress</small>
                      </div>
                    </Col>
                    <Col md={4}>
                      <div className="text-center p-3 bg-light rounded">
                        <div className="h4 text-success">{metrics.predictionConfidence.toFixed(1)}%</div>
                        <small>Prediction Confidence</small>
                      </div>
                    </Col>
                    <Col md={4}>
                      <div className="text-center p-3 bg-light rounded">
                        <div className="h4 text-info">{(metrics.modelPerformance.f1Score * 100).toFixed(1)}%</div>
                        <small>Overall F1-Score</small>
                      </div>
                    </Col>
                  </Row>
                </div>
              )}
            </div>
          </Tab>
          <Tab eventKey="realtime" title="Real-time Metrics">
            <div className="mt-3">
              <h6>Live System Metrics</h6>
              <div style={{ height: '400px' }}>
                <Bar 
                  data={realTimeMetricsData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: false
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true
                      }
                    }
                  }}
                />
              </div>
              {metrics && (
                <div className="mt-3">
                  <Alert variant="info">
                    <strong>System Status:</strong> {metrics.realTimeMetrics.errorRate < 1 ? 'Healthy' : 
                      metrics.realTimeMetrics.errorRate < 5 ? 'Warning' : 'Critical'}
                    <br />
                    <strong>Load Level:</strong> {metrics.realTimeMetrics.activeConnections < 100 ? 'Low' : 
                      metrics.realTimeMetrics.activeConnections < 200 ? 'Medium' : 'High'}
                  </Alert>
                </div>
              )}
            </div>
          </Tab>
          <Tab eventKey="clustering" title="Clustering Analysis">
            <div className="mt-3">
              {metrics ? (
                <>
                  <Row>
                    <Col md={6}>
                      <Card className="border-0 bg-light">
                        <Card.Body>
                          <h6>Clustering Results</h6>
                          <div className="d-flex justify-content-between align-items-center">
                            <span>Number of Clusters:</span>
                            <Badge bg="primary">{metrics.clusteringResults.clusters}</Badge>
                          </div>
                          <div className="d-flex justify-content-between align-items-center mt-2">
                            <span>Silhouette Score:</span>
                            <Badge bg="success">{metrics.clusteringResults.silhouetteScore.toFixed(3)}</Badge>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                    <Col md={6}>
                      <Card className="border-0 bg-light">
                        <Card.Body>
                          <h6>Cluster Quality</h6>
                          <div className="progress mb-2">
                            <div 
                              className="progress-bar bg-success" 
                              style={{ width: `${metrics.clusteringResults.silhouetteScore * 100}%` }}
                            ></div>
                          </div>
                          <small className="text-muted">
                            Quality Score: {(metrics.clusteringResults.silhouetteScore * 100).toFixed(1)}%
                          </small>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                  <div className="mt-3">
                    <Alert variant="success">
                      <strong>Analysis Complete:</strong> Successfully identified {metrics.clusteringResults.clusters} distinct patterns 
                      in the data with a silhouette score of {metrics.clusteringResults.silhouetteScore.toFixed(3)}, 
                      indicating {metrics.clusteringResults.silhouetteScore > 0.7 ? 'excellent' : 
                        metrics.clusteringResults.silhouetteScore > 0.5 ? 'good' : 'fair'} cluster separation.
                    </Alert>
                  </div>
                </>
              ) : (
                <Alert variant="info">
                  Loading clustering analysis...
                </Alert>
              )}  
            </div>
          </Tab>
          
          <Tab eventKey="predictions" title="Predictive Analytics">
            <div className="mt-3">
              {loadingPredictions ? (
                <div className="text-center py-4">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-2">Loading predictive analytics...</p>
                </div>
              ) : (
                <>
                  {/* Performance Predictions */}
                  {predictions && (
                    <Row className="mb-4">
                      <Col md={12}>
                        <h6><Target className="me-2" size={20} />Performance Predictions (Next 24 Hours)</h6>
                        <Row>
                          <Col md={6}>
                            <Card className="border-0 bg-light mb-3">
                              <Card.Body>
                                <h6>Response Time Forecast</h6>
                                <div style={{ height: '200px' }}>
                                  <Line 
                                    data={{
                                      labels: predictions.predictions.responseTime.slice(0, 12).map((_, i) => `${i + 1}h`),
                                      datasets: [{
                                        label: 'Predicted Response Time (ms)',
                                        data: predictions.predictions.responseTime.slice(0, 12).map((p: any) => p.predicted),
                                        borderColor: 'rgb(255, 99, 132)',
                                        backgroundColor: 'rgba(255, 99, 132, 0.1)',
                                        tension: 0.1,
                                        fill: true
                                      }]
                                    }}
                                    options={{
                                      responsive: true,
                                      maintainAspectRatio: false,
                                      scales: { y: { beginAtZero: false } }
                                    }}
                                  />
                                </div>
                              </Card.Body>
                            </Card>
                          </Col>
                          <Col md={6}>
                            <Card className="border-0 bg-light mb-3">
                              <Card.Body>
                                <h6>Throughput Forecast</h6>
                                <div style={{ height: '200px' }}>
                                  <Line 
                                    data={{
                                      labels: predictions.predictions.throughput.slice(0, 12).map((_, i) => `${i + 1}h`),
                                      datasets: [{
                                        label: 'Predicted Throughput (req/s)',
                                        data: predictions.predictions.throughput.slice(0, 12).map((p: any) => p.predicted),
                                        borderColor: 'rgb(54, 162, 235)',
                                        backgroundColor: 'rgba(54, 162, 235, 0.1)',
                                        tension: 0.1,
                                        fill: true
                                      }]
                                    }}
                                    options={{
                                      responsive: true,
                                      maintainAspectRatio: false,
                                      scales: { y: { beginAtZero: false } }
                                    }}
                                  />
                                </div>
                              </Card.Body>
                            </Card>
                          </Col>
                        </Row>
                      </Col>
                    </Row>
                  )}

                  {/* Forecasting Results */}
                  {forecasts && (
                    <Row className="mb-4">
                      <Col md={12}>
                        <h6><BarChart3 className="me-2" size={20} />Performance Forecasting</h6>
                        <Card className="border-0 bg-light">
                          <Card.Body>
                            <Row>
                              <Col md={8}>
                                <h6>12-Hour Performance Forecast</h6>
                                <div style={{ height: '250px' }}>
                                  <Line 
                                    data={{
                                      labels: forecasts.forecasts.map((_, i: number) => `${i + 1}h`),
                                      datasets: [{
                                        label: 'Predicted Value',
                                        data: forecasts.forecasts.map((f: any) => f.predictedValue),
                                        borderColor: 'rgb(75, 192, 192)',
                                        backgroundColor: 'rgba(75, 192, 192, 0.1)',
                                        tension: 0.1,
                                        fill: true
                                      }, {
                                        label: 'Upper Bound',
                                        data: forecasts.forecasts.map((f: any) => f.upperBound),
                                        borderColor: 'rgba(255, 99, 132, 0.5)',
                                        borderDash: [5, 5],
                                        fill: false
                                      }, {
                                        label: 'Lower Bound',
                                        data: forecasts.forecasts.map((f: any) => f.lowerBound),
                                        borderColor: 'rgba(255, 99, 132, 0.5)',
                                        borderDash: [5, 5],
                                        fill: false
                                      }]
                                    }}
                                    options={{
                                      responsive: true,
                                      maintainAspectRatio: false,
                                      scales: { y: { beginAtZero: false } }
                                    }}
                                  />
                                </div>
                              </Col>
                              <Col md={4}>
                                <h6>Forecast Accuracy</h6>
                                <div className="text-center mb-3">
                                  <div className="display-6 text-success">
                                    {(forecasts.accuracy * 100).toFixed(1)}%
                                  </div>
                                  <small className="text-muted">Model Accuracy</small>
                                </div>
                                <div className="progress mb-3">
                                  <div 
                                    className="progress-bar bg-success" 
                                    style={{ width: `${forecasts.accuracy * 100}%` }}
                                  ></div>
                                </div>
                                <Badge bg="info" className="mb-2">Forecast Type: {forecasts.forecastType}</Badge>
                                <br />
                                <Badge bg="secondary">Horizon: {forecasts.horizon} hours</Badge>
                              </Col>
                            </Row>
                          </Card.Body>
                        </Card>
                      </Col>
                    </Row>
                  )}

                  {/* AI Insights */}
                  {predictions && predictions.insights && (
                    <Row>
                      <Col md={12}>
                        <h6>AI-Generated Insights</h6>
                        <div className="row">
                          {predictions.insights.map((insight: string, index: number) => (
                            <div key={index} className="col-md-6 mb-2">
                              <Alert variant="info" className="mb-2">
                                <small>{insight}</small>
                              </Alert>
                            </div>
                          ))}
                        </div>
                      </Col>
                    </Row>
                  )}

                  {/* Refresh Button */}
                  <div className="text-center mt-4">
                    <Button 
                      variant="outline-primary" 
                      onClick={fetchPredictiveData}
                      disabled={loadingPredictions}
                    >
                      <RefreshCw className="me-2" size={16} />
                      Refresh Predictions
                    </Button>
                  </div>
                </>
              )}
            </div>
          </Tab>
        </Tabs>
      </Card.Body>
    </Card>
  );
};

export default MLDashboard;
