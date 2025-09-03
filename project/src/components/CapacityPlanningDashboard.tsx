import React, { useState, useEffect, useCallback } from 'react';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Grid, 
  Tabs, 
  Tab, 
  CircularProgress, 
  Button,
  Alert,
  Snackbar,
  AlertColor,
  Divider,
  Paper
} from '@mui/material';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  LabelList
} from 'recharts';
import { 
  Timeline, 
  TimelineItem, 
  TimelineSeparator, 
  TimelineConnector, 
  TimelineContent, 
  TimelineDot,
  TimelineOppositeContent
} from '@mui/lab';
import { 
  Memory as MemoryIcon, 
  Storage as StorageIcon, 
  Speed as CpuIcon, 
  Dns as DatabaseIcon, 
  CloudQueue as NetworkIcon,
  Refresh as RefreshIcon,
  ErrorOutline as ErrorIcon,
  WarningAmber as WarningIcon,
  CheckCircleOutline as SuccessIcon,
  InfoOutlined as InfoIcon
} from '@mui/icons-material';
import { JMeterAnalysis } from '../types';
import { capacityPlanningService, 
  CapacityForecast, 
  ResourceRequirement, 
  CostAnalysis, 
  ScalingPlan 
} from '../services/capacityPlanningService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
};

const a11yProps = (index: number) => ({
  id: `tab-${index}`,
  'aria-controls': `tabpanel-${index}`,
});

const getIconForResource = (type: string) => {
  switch (type.toLowerCase()) {
    case 'cpu':
      return <CpuIcon color="primary" />;
    case 'memory':
      return <MemoryIcon color="secondary" />;
    case 'storage':
      return <StorageIcon color="success" />;
    case 'database':
      return <DatabaseIcon color="warning" />;
    case 'network':
      return <NetworkIcon color="info" />;
    default:
      return <CpuIcon />;
  }
};

const getColorForRiskLevel = (level: string) => {
  switch (level.toLowerCase()) {
    case 'critical':
      return 'error';
    case 'high':
      return 'warning';
    case 'medium':
      return 'info';
    default:
      return 'success';
  }
};

interface CapacityPlanningDashboardProps {
  jmeterAnalysis: JMeterAnalysis;
}

const CapacityPlanningDashboard: React.FC<CapacityPlanningDashboardProps> = ({ jmeterAnalysis }) => {
  const [tabValue, setTabValue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{open: boolean, message: string, severity: AlertColor}>({
    open: false,
    message: '',
    severity: 'info'
  });
  
  // State for capacity planning data
  const [forecasts, setForecasts] = useState<CapacityForecast[]>([]);
  const [resources, setResources] = useState<ResourceRequirement[]>([]);
  const [costs, setCosts] = useState<CostAnalysis | null>(null);
  const [plans, setPlans] = useState<ScalingPlan[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const fetchCapacityData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await capacityPlanningService.fetchAllData(jmeterAnalysis);
      setForecasts(data.forecasts);
      setResources(data.resources);
      setCosts(data.costs);
      setPlans(data.plans);
      setLastUpdated(data.timestamp);
      
      setSnackbar({
        open: true,
        message: 'Capacity planning data refreshed successfully',
        severity: 'success'
      });
    } catch (err) {
      console.error('Error fetching capacity planning data:', err);
      setError('Failed to load capacity planning data. Please try again.');
      setSnackbar({
        open: true,
        message: 'Failed to load capacity planning data',
        severity: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  }, [jmeterAnalysis]);

  useEffect(() => {
    fetchCapacityData();
  }, [fetchCapacityData]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleRefresh = () => {
    fetchCapacityData();
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const renderOverviewTab = () => (
    <Grid container spacing={3}>
      {/* Summary Cards */}
      <Grid item xs={12} md={4}>
        <Card elevation={3}>
          <CardContent>
            <Typography color="textSecondary" gutterBottom>Current Capacity</Typography>
            <Typography variant="h4">
              {jmeterAnalysis.throughput?.toLocaleString() || 'N/A'}
              <Typography component="span" color="textSecondary"> req/s</Typography>
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {forecasts[0]?.currentCapacity?.toLocaleString()} current capacity
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={12} md={4}>
        <Card elevation={3}>
          <CardContent>
            <Typography color="textSecondary" gutterBottom>Predicted Load (30d)</Typography>
            <Typography variant="h4">
              {forecasts[0]?.predictedLoad?.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              <Typography component="span" color="textSecondary"> req/s</Typography>
            </Typography>
            <Typography 
              variant="body2" 
              color={forecasts[0]?.capacityGap > 0 ? 'error' : 'success'}
            >
              {forecasts[0]?.capacityGap > 0 ? '▲' : '▼'} 
              {Math.abs(forecasts[0]?.capacityGap || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })} 
              {forecasts[0]?.capacityGap > 0 ? ' over capacity' : ' under capacity'}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={12} md={4}>
        <Card elevation={3}>
          <CardContent>
            <Typography color="textSecondary" gutterBottom>Monthly Cost</Typography>
            <Typography variant="h4">
              ${costs?.predictedMonthly?.toLocaleString('en-US', { maximumFractionDigits: 0 }) || 'N/A'}
            </Typography>
            <Typography 
              variant="body2" 
              color={costs?.savings ? 'success.main' : 'text.secondary'}
            >
              {costs?.savings ? `Potential savings: $${costs.savings.toLocaleString()}` : 'No significant savings identified'}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Resource Utilization */}
      <Grid item xs={12} md={8}>
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Resource Utilization</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={resources}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="utilization.current" name="Current" fill="#8884d8" />
                <Bar dataKey="utilization.predicted" name="Predicted" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Risk Assessment */}
      <Grid item xs={12} md={4}>
        <Card elevation={3} sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Risk Assessment</Typography>
            {forecasts[0]?.riskLevel ? (
              <Box>
                <Box display="flex" alignItems="center" mb={2}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      bgcolor: `${getColorForRiskLevel(forecasts[0].riskLevel)}.main`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      mr: 2
                    }}
                  >
                    {forecasts[0].riskLevel.charAt(0).toUpperCase()}
                  </Box>
                  <Box>
                    <Typography variant="h5" textTransform="capitalize">
                      {forecasts[0].riskLevel}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {forecasts[0].confidence * 100}% confidence
                    </Typography>
                  </Box>
                </Box>
                
                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                  Recommendations:
                </Typography>
                <ul style={{ paddingLeft: 20, margin: 0 }}>
                  {forecasts[0].recommendations?.slice(0, 3).map((rec, i) => (
                    <li key={i}>
                      <Typography variant="body2">{rec}</Typography>
                    </li>
                  ))}
                </ul>
              </Box>
            ) : (
              <Typography color="textSecondary">No risk assessment available</Typography>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Scaling Timeline */}
      <Grid item xs={12}>
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Scaling Timeline</Typography>
            <Timeline position="alternate">
              {plans.map((plan, index) => (
                <TimelineItem key={index}>
                  <TimelineOppositeContent color="textSecondary">
                    {plan.timeline}
                  </TimelineOppositeContent>
                  <TimelineSeparator>
                    <TimelineDot color={
                      plan.impact === 'high' ? 'error' : 
                      plan.impact === 'medium' ? 'warning' : 'success'
                    } />
                    {index < plans.length - 1 && <TimelineConnector />}
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography variant="subtitle1" component="span">
                      {plan.phase}
                    </Typography>
                    <Typography variant="body2">
                      {plan.actions[0]}
                    </Typography>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderForecastingTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Load Forecasting</Typography>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart
                data={[
                  { name: 'Now', load: jmeterAnalysis.throughput || 0 },
                  { name: '1h', load: forecasts.find(f => f.timeframe === '1h')?.predictedLoad },
                  { name: '24h', load: forecasts.find(f => f.timeframe === '24h')?.predictedLoad },
                  { name: '7d', load: forecasts.find(f => f.timeframe === '7d')?.predictedLoad },
                  { name: '30d', load: forecasts.find(f => f.timeframe === '30d')?.predictedLoad },
                  { name: '90d', load: forecasts.find(f => f.timeframe === '90d')?.predictedLoad },
                ].filter(Boolean)}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis label={{ value: 'Requests per second', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="load" 
                  name="Predicted Load" 
                  stroke="#8884d8" 
                  activeDot={{ r: 8 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="current" 
                  name="Current Capacity" 
                  stroke="#82ca9d" 
                  strokeDasharray="5 5"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Confidence Levels</Typography>
            <Box display="flex" justifyContent="center" mt={4}>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'High Confidence', value: 70, color: '#4caf50' },
                      { name: 'Medium Confidence', value: 20, color: '#ff9800' },
                      { name: 'Low Confidence', value: 10, color: '#f44336' },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {["#4caf50", "#ff9800", "#f44336"].map((color, i) => (
                      <Cell key={`cell-${i}`} fill={color} />
                    ))}
                    <LabelList dataKey="name" position="inside" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card elevation={3} sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Key Metrics</Typography>
            <Grid container spacing={2}>
              {[
                { label: 'Current Load', value: jmeterAnalysis.throughput?.toLocaleString() || 'N/A', unit: 'req/s' },
                { label: 'Peak Load (30d)', value: forecasts[0]?.predictedLoad?.toLocaleString('en-US', { maximumFractionDigits: 0 }) || 'N/A', unit: 'req/s' },
                { label: 'Growth Rate', value: `${((forecasts[0]?.scalingFactor || 1) * 100 - 100).toFixed(1)}%`, unit: 'monthly' },
                { label: 'Capacity Headroom', value: `${Math.max(0, ((forecasts[0]?.currentCapacity || 0) - (forecasts[0]?.predictedLoad || 0)).toLocaleString('en-US', { maximumFractionDigits: 0 }))}`, unit: 'req/s' },
              ].map((metric, i) => (
                <Grid item xs={6} key={i}>
                  <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
                    <Typography variant="subtitle2" color="textSecondary">{metric.label}</Typography>
                    <Box display="flex" alignItems="baseline">
                      <Typography variant="h5" component="div">
                        {metric.value}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ ml: 1 }}>
                        {metric.unit}
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderResourcesTab = () => (
    <Grid container spacing={3}>
      {resources.map((resource, index) => (
        <Grid item xs={12} md={6} lg={4} key={index}>
          <Card elevation={3}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                {getIconForResource(resource.type)}
                <Typography variant="h6" sx={{ ml: 1 }}>
                  {resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}
                </Typography>
              </Box>
              
              <Box mb={2}>
                <Typography variant="body2" color="textSecondary">Current Allocation</Typography>
                <Typography variant="h6">
                  {resource.current} {resource.unit}
                </Typography>
              </Box>
              
              <Box mb={2}>
                <Typography variant="body2" color="textSecondary">Recommended Allocation</Typography>
                <Typography 
                  variant="h6"
                  color={
                    resource.scalingRecommendation === 'scale-up' ? 'error' :
                    resource.scalingRecommendation === 'scale-down' ? 'success' : 'text.primary'
                  }
                >
                  {resource.predicted?.toFixed(1)} {resource.unit}
                  <Typography component="span" variant="body2" color="textSecondary" sx={{ ml: 1 }}>
                    ({resource.scalingRecommendation === 'scale-up' ? '+' : ''}{((resource.scalingFactor || 1) * 100 - 100).toFixed(0)}%)
                  </Typography>
                </Typography>
              </Box>
              
              <Box mb={2}>
                <Box display="flex" justifyContent="space-between" mb={0.5}>
                  <Typography variant="body2" color="textSecondary">Utilization</Typography>
                  <Typography variant="body2">
                    {resource.utilization.current.toFixed(1)}% → {resource.utilization.predicted.toFixed(1)}%
                  </Typography>
                </Box>
                <Box width="100%" bgcolor="#e0e0e0" borderRadius={4} overflow="hidden">
                  <Box 
                    width={`${Math.min(100, resource.utilization.current)}%`} 
                    bgcolor={
                      resource.utilization.current > 80 ? '#f44336' :
                      resource.utilization.current > 60 ? '#ff9800' : '#4caf50'
                    }
                    height={8}
                  />
                </Box>
              </Box>
              
              <Box>
                <Typography variant="body2" color="textSecondary" gutterBottom>Recommendations</Typography>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {resource.recommendations?.slice(0, 2).map((rec, i) => (
                    <li key={i}>
                      <Typography variant="body2">{rec}</Typography>
                    </li>
                  ))}
                </ul>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  const renderCostTab = () => (
    costs ? (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Cost Breakdown</Typography>
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { name: 'Compute', value: costs.breakdown.compute, color: '#4e79a7' },
                      { name: 'Storage', value: costs.breakdown.storage, color: '#f28e2b' },
                      { name: 'Network', value: costs.breakdown.network, color: '#e15759' },
                      { name: 'Database', value: costs.breakdown.database, color: '#76b7b2' },
                      { name: 'Monitoring', value: costs.breakdown.monitoring, color: '#59a14f' },
                    ]}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${value}`, 'Cost']} />
                    <Bar dataKey="value" name="Cost">
                      {["#4e79a7", "#f28e2b", "#e15759", "#76b7b2", "#59a14f"].map((color, i) => (
                        <Cell key={`cell-${i}`} fill={color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Cost Projection</Typography>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography>Current Monthly Cost</Typography>
                <Typography variant="h6">${costs.currentMonthly.toLocaleString()}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography>Predicted Monthly Cost</Typography>
                <Typography 
                  variant="h6"
                  color={costs.predictedMonthly > costs.currentMonthly ? 'error' : 'success'}
                >
                  ${costs.predictedMonthly.toLocaleString()}
                  {costs.predictedMonthly !== costs.currentMonthly && (
                    <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                      ({costs.predictedMonthly > costs.currentMonthly ? '+' : ''}
                      {((costs.predictedMonthly / costs.currentMonthly - 1) * 100).toFixed(1)}%)
                    </Typography>
                  )}
                </Typography>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography>Potential Monthly Savings</Typography>
                <Typography variant="h6" color="success.main">
                  ${costs.savings.toLocaleString()}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={3} sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Optimization Opportunities</Typography>
              {costs.optimizationOpportunities.length > 0 ? (
                <Box>
                  {costs.optimizationOpportunities.map((opp, i) => (
                    <Box 
                      key={i} 
                      sx={{ 
                        p: 2, 
                        mb: 1, 
                        bgcolor: 'action.hover',
                        borderRadius: 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2">{opp.action}</Typography>
                        <Box display="flex" alignItems="center" mt={0.5}>
                          <Box 
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              bgcolor: 
                                opp.impact === 'high' ? 'error.main' :
                                opp.impact === 'medium' ? 'warning.main' : 'success.main',
                              mr: 1
                            }}
                          />
                          <Typography variant="caption" color="textSecondary">
                            {opp.impact} impact • {opp.effort} effort
                          </Typography>
                        </Box>
                      </Box>
                      <Typography variant="subtitle1" color="success.main">
                        Save ${opp.savings.toLocaleString()}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography color="textSecondary">No significant optimization opportunities found</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    ) : (
      <Typography>No cost data available</Typography>
    )
  );

  const renderTabContent = () => {
    if (isLoading) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
          <Box textAlign="center">
            <CircularProgress />
            <Typography variant="body1" sx={{ mt: 2 }}>Loading capacity planning data...</Typography>
          </Box>
        </Box>
      );
    }

    if (error) {
      return (
        <Box textAlign="center" p={4}>
          <ErrorIcon color="error" sx={{ fontSize: 48, mb: 2 }} />
          <Typography variant="h6" color="error" gutterBottom>
            Failed to load capacity planning data
          </Typography>
          <Typography color="textSecondary" paragraph>
            {error}
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
          >
            Retry
          </Button>
        </Box>
      );
    }

    return (
      <>
        <TabPanel value={tabValue} index={0}>
          {renderOverviewTab()}
        </TabPanel>
        <TabPanel value={tabValue} index={1}>
          {renderForecastingTab()}
        </TabPanel>
        <TabPanel value={tabValue} index={2}>
          {renderResourcesTab()}
        </TabPanel>
        <TabPanel value={tabValue} index={3}>
          {renderCostTab()}
        </TabPanel>
      </>
    );
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Tabs 
            value={tabValue} 
            onChange={handleTabChange}
            aria-label="Capacity planning tabs"
            sx={{ minHeight: 'auto' }}
          >
            <Tab label="Overview" {...a11yProps(0)} sx={{ py: 1.5, minHeight: 'auto' }} />
            <Tab label="Forecasting" {...a11yProps(1)} sx={{ py: 1.5, minHeight: 'auto' }} />
            <Tab label="Resources" {...a11yProps(2)} sx={{ py: 1.5, minHeight: 'auto' }} />
            <Tab label="Cost Analysis" {...a11yProps(3)} sx={{ py: 1.5, minHeight: 'auto' }} />
          </Tabs>
          
          <Box>
            {lastUpdated && (
              <Typography 
                variant="caption" 
                color="textSecondary"
                sx={{ mr: 2 }}
              >
                Updated: {new Date(lastUpdated).toLocaleString()}
              </Typography>
            )}
            <Button 
              variant="outlined" 
              size="small" 
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={isLoading}
            >
              Refresh
            </Button>
          </Box>
        </Box>
      </Box>
      
      {renderTabContent()}
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CapacityPlanningDashboard;
