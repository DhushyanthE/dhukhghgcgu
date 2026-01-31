import React, { useState, useEffect, useRef } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Tabs,
  Tab,
  LinearProgress,
  Chip,
  Alert,
  IconButton,
  Tooltip,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import {
  Timeline,
  TrendingUp,
  Memory,
  Speed,
  Security,
  Analytics,
  Science,
  Psychology,
  Biotech,
  CloudQueue,
  DeviceHub,
  Refresh,
  Settings,
  PlayArrow,
  Stop,
  Visibility,
  VisibilityOff
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { io, Socket } from 'socket.io-client';

// Types
interface SystemMetrics {
  blockchain: {
    network_hash_rate: number;
    block_time: number;
    transaction_throughput: number;
    consensus_accuracy: number;
  };
  quantum: {
    qubit_coherence_time: number;
    gate_fidelity: number;
    quantum_volume: number;
    error_rate: number;
  };
  ai_ml: {
    model_accuracy: number;
    training_efficiency: number;
    inference_latency: number;
    gpu_utilization: number;
  };
  iot: {
    device_count: number;
    data_ingestion_rate: number;
    sensor_accuracy: number;
    network_latency: number;
  };
  big_data: {
    data_volume: number;
    processing_speed: number;
    storage_efficiency: number;
    query_performance: number;
  };
  genomics: {
    sequence_accuracy: number;
    analysis_throughput: number;
    variant_detection_rate: number;
    annotation_quality: number;
  };
  neural_networks: {
    network_depth: number;
    convergence_rate: number;
    gradient_stability: number;
    activation_efficiency: number;
  };
  deep_learning: {
    layer_optimization: number;
    feature_extraction: number;
    pattern_recognition: number;
    transfer_learning: number;
  };
}

interface WorkflowExecution {
  id: string;
  name: string;
  type: string;
  status: 'running' | 'completed' | 'failed' | 'pending';
  progress: number;
  accuracy: number;
  start_time: number;
  end_time?: number;
  steps: WorkflowStep[];
}

interface WorkflowStep {
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  accuracy?: number;
  duration?: number;
}

interface NetworkStatus {
  blockchain_health: number;
  quantum_stability: number;
  ai_performance: number;
  iot_connectivity: number;
  data_pipeline_health: number;
  overall_status: 'healthy' | 'warning' | 'critical';
}

interface AccuracyMetrics {
  model_accuracy: number;
  quantum_fidelity: number;
  blockchain_consensus: number;
  data_quality: number;
  prediction_accuracy: number;
  system_reliability: number;
}

const EnhancedRealtimeDashboard: React.FC = () => {
  // State management
  const [activeTab, setActiveTab] = useState(0);
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>(null);
  const [workflowExecutions, setWorkflowExecutions] = useState<WorkflowExecution[]>([]);
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus | null>(null);
  const [accuracyMetrics, setAccuracyMetrics] = useState<AccuracyMetrics | null>(null);
  const [isRealTimeEnabled, setIsRealTimeEnabled] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(5000);
  const [selectedWorkflowType, setSelectedWorkflowType] = useState('all');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [historicalData, setHistoricalData] = useState<any[]>([]);
  
  // Refs
  const socketRef = useRef<Socket | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // WebSocket connection
  useEffect(() => {
    if (isRealTimeEnabled) {
      socketRef.current = io('ws://localhost:8030');
      
      socketRef.current.on('connect', () => {
        console.log('Connected to real-time service');
      });

      socketRef.current.on('system_metrics', (data: SystemMetrics) => {
        setSystemMetrics(data);
        updateHistoricalData(data);
      });

      socketRef.current.on('workflow_update', (data: WorkflowExecution) => {
        setWorkflowExecutions(prev => {
          const index = prev.findIndex(w => w.id === data.id);
          if (index >= 0) {
            const updated = [...prev];
            updated[index] = data;
            return updated;
          } else {
            return [...prev, data];
          }
        });
      });

      socketRef.current.on('network_status', (data: NetworkStatus) => {
        setNetworkStatus(data);
      });

      socketRef.current.on('accuracy_metrics', (data: AccuracyMetrics) => {
        setAccuracyMetrics(data);
      });

      return () => {
        socketRef.current?.disconnect();
      };
    }
  }, [isRealTimeEnabled]);

  // Polling fallback
  useEffect(() => {
    if (!isRealTimeEnabled && refreshInterval > 0) {
      intervalRef.current = setInterval(() => {
        fetchSystemMetrics();
        fetchWorkflowExecutions();
        fetchNetworkStatus();
        fetchAccuracyMetrics();
      }, refreshInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [isRealTimeEnabled, refreshInterval]);

  // Data fetching functions
  const fetchSystemMetrics = async () => {
    try {
      const response = await fetch('/api/enhanced-workflow/metrics');
      const data = await response.json();
      setSystemMetrics(data);
      updateHistoricalData(data);
    } catch (error) {
      console.error('Error fetching system metrics:', error);
    }
  };

  const fetchWorkflowExecutions = async () => {
    try {
      const response = await fetch('/api/enhanced-workflow/executions');
      const data = await response.json();
      setWorkflowExecutions(data);
    } catch (error) {
      console.error('Error fetching workflow executions:', error);
    }
  };

  const fetchNetworkStatus = async () => {
    try {
      const response = await fetch('/api/enhanced-workflow/network-status');
      const data = await response.json();
      setNetworkStatus(data);
    } catch (error) {
      console.error('Error fetching network status:', error);
    }
  };

  const fetchAccuracyMetrics = async () => {
    try {
      const response = await fetch('/api/enhanced-workflow/accuracy-metrics');
      const data = await response.json();
      setAccuracyMetrics(data);
    } catch (error) {
      console.error('Error fetching accuracy metrics:', error);
    }
  };

  const updateHistoricalData = (metrics: SystemMetrics) => {
    const timestamp = Date.now();
    const dataPoint = {
      timestamp,
      blockchain_accuracy: metrics.blockchain.consensus_accuracy,
      quantum_fidelity: metrics.quantum.gate_fidelity,
      ai_accuracy: metrics.ai_ml.model_accuracy,
      iot_accuracy: metrics.iot.sensor_accuracy,
      genomics_accuracy: metrics.genomics.sequence_accuracy,
      neural_convergence: metrics.neural_networks.convergence_rate,
      deep_learning_optimization: metrics.deep_learning.layer_optimization
    };

    setHistoricalData(prev => {
      const updated = [...prev, dataPoint];
      // Keep only last 100 data points
      return updated.slice(-100);
    });
  };

  // Event handlers
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleRefreshIntervalChange = (event: any) => {
    setRefreshInterval(event.target.value);
  };

  const handleWorkflowTypeChange = (event: any) => {
    setSelectedWorkflowType(event.target.value);
  };

  const executeWorkflow = async (workflowType: string) => {
    try {
      const response = await fetch('/api/enhanced-workflow/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: workflowType,
          config: {
            real_time_monitoring: true,
            accuracy_tracking: true
          }
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('Workflow executed:', result);
      }
    } catch (error) {
      console.error('Error executing workflow:', error);
    }
  };

  // Utility functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return '#4caf50';
      case 'warning': return '#ff9800';
      case 'critical': return '#f44336';
      case 'completed': return '#4caf50';
      case 'running': return '#2196f3';
      case 'failed': return '#f44336';
      case 'pending': return '#9e9e9e';
      default: return '#9e9e9e';
    }
  };

  const formatAccuracy = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return value.toLocaleString(undefined, { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    });
  };

  // Render system overview cards
  const renderSystemOverview = () => {
    if (!systemMetrics || !networkStatus || !accuracyMetrics) {
      return <LinearProgress />;
    }

    return (
      <Grid container spacing={3}>
        {/* Network Status Card */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <DeviceHub color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Network Status</Typography>
              </Box>
              <Box display="flex" alignItems="center" mb={1}>
                <Box
                  width={12}
                  height={12}
                  borderRadius="50%"
                  bgcolor={getStatusColor(networkStatus.overall_status)}
                  mr={1}
                />
                <Typography variant="body2" textTransform="capitalize">
                  {networkStatus.overall_status}
                </Typography>
              </Box>
              <Typography variant="h4" color="primary">
                {formatNumber(networkStatus.blockchain_health * 100, 1)}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Overall Health
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Accuracy Metrics Card */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Analytics color="secondary" sx={{ mr: 1 }} />
                <Typography variant="h6">Accuracy Metrics</Typography>
              </Box>
              <Typography variant="h4" color="secondary">
                {formatAccuracy(accuracyMetrics.system_reliability)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                System Reliability
              </Typography>
              <Box mt={1}>
                <LinearProgress 
                  variant="determinate" 
                  value={accuracyMetrics.system_reliability * 100}
                  color="secondary"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  // Render workflow monitoring
  const renderWorkflowMonitoring = () => {
    const filteredWorkflows = selectedWorkflowType === 'all'
      ? workflowExecutions
      : workflowExecutions.filter(w => w.type === selectedWorkflowType);

    return (
      <Grid container spacing={3}>
        {/* Workflow Controls */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Workflow Execution Center</Typography>
                <Box display="flex" gap={2}>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Filter Type</InputLabel>
                    <Select
                      value={selectedWorkflowType}
                      onChange={handleWorkflowTypeChange}
                      label="Filter Type"
                    >
                      <MenuItem value="all">All Types</MenuItem>
                      <MenuItem value="quantum_lab">Quantum Lab</MenuItem>
                      <MenuItem value="ai_lab">AI Lab</MenuItem>
                      <MenuItem value="network_mining">Network Mining</MenuItem>
                      <MenuItem value="data_processing">Data Processing</MenuItem>
                      <MenuItem value="genomics">Genomics</MenuItem>
                    </Select>
                  </FormControl>
                  <Button
                    variant="contained"
                    startIcon={<PlayArrow />}
                    onClick={() => executeWorkflow('comprehensive_analysis')}
                  >
                    Execute Workflow
                  </Button>
                </Box>
              </Box>

              {/* Quick Action Buttons */}
              <Box display="flex" gap={1} flexWrap="wrap">
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => executeWorkflow('quantum_lab')}
                >
                  Quantum Experiment
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => executeWorkflow('ai_lab')}
                >
                  AI Training
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => executeWorkflow('network_mining')}
                >
                  Network Mining
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => executeWorkflow('data_processing')}
                >
                  Data Analysis
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Active Workflows */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>Active Workflows</Typography>
              {filteredWorkflows.length === 0 ? (
                <Alert severity="info">No active workflows found</Alert>
              ) : (
                filteredWorkflows.map((workflow) => (
                  <Box key={workflow.id} mb={2} p={2} border={1} borderColor="divider" borderRadius={1}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle1">{workflow.name}</Typography>
                      <Chip
                        label={workflow.status}
                        color={workflow.status === 'completed' ? 'success' :
                               workflow.status === 'running' ? 'primary' :
                               workflow.status === 'failed' ? 'error' : 'default'}
                        size="small"
                      />
                    </Box>
                    <Box display="flex" alignItems="center" gap={2} mb={1}>
                      <Typography variant="body2" color="text.secondary">
                        Progress: {workflow.progress}%
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Accuracy: {formatAccuracy(workflow.accuracy)}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={workflow.progress}
                      sx={{ mb: 1 }}
                    />
                    <Box display="flex" gap={1} flexWrap="wrap">
                      {workflow.steps.map((step, index) => (
                        <Chip
                          key={index}
                          label={step.name}
                          size="small"
                          color={step.status === 'completed' ? 'success' :
                                 step.status === 'running' ? 'primary' : 'default'}
                          variant={step.status === 'pending' ? 'outlined' : 'filled'}
                        />
                      ))}
                    </Box>
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  // Render network status
  const renderNetworkStatus = () => {
    if (!networkStatus || !systemMetrics) {
      return <LinearProgress />;
    }

    const networkData = [
      { name: 'Blockchain', health: networkStatus.blockchain_health * 100, color: '#1976d2' },
      { name: 'Quantum', health: networkStatus.quantum_stability * 100, color: '#9c27b0' },
      { name: 'AI/ML', health: networkStatus.ai_performance * 100, color: '#2e7d32' },
      { name: 'IoT', health: networkStatus.iot_connectivity * 100, color: '#ed6c02' },
      { name: 'Data Pipeline', health: networkStatus.data_pipeline_health * 100, color: '#d32f2f' }
    ];

    return (
      <Grid container spacing={3}>
        {/* Network Health Overview */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>Network Health Status</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={networkData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <RechartsTooltip formatter={(value) => [`${value}%`, 'Health']} />
                  <Bar dataKey="health" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Real-time Metrics */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>Real-time Performance</Typography>
              {historicalData.length > 0 && (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={historicalData.slice(-20)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="timestamp"
                      tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                    />
                    <YAxis domain={[0, 1]} tickFormatter={(value) => `${(value * 100).toFixed(0)}%`} />
                    <RechartsTooltip
                      labelFormatter={(value) => new Date(value).toLocaleString()}
                      formatter={(value: any) => [`${(value * 100).toFixed(2)}%`, '']}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="blockchain_accuracy" stroke="#1976d2" name="Blockchain" />
                    <Line type="monotone" dataKey="quantum_fidelity" stroke="#9c27b0" name="Quantum" />
                    <Line type="monotone" dataKey="ai_accuracy" stroke="#2e7d32" name="AI/ML" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  // Render accuracy functions
  const renderAccuracyFunctions = () => {
    if (!accuracyMetrics) {
      return <LinearProgress />;
    }

    const accuracyData = [
      { name: 'Model Accuracy', value: accuracyMetrics.model_accuracy * 100, color: '#1976d2' },
      { name: 'Quantum Fidelity', value: accuracyMetrics.quantum_fidelity * 100, color: '#9c27b0' },
      { name: 'Blockchain Consensus', value: accuracyMetrics.blockchain_consensus * 100, color: '#2e7d32' },
      { name: 'Data Quality', value: accuracyMetrics.data_quality * 100, color: '#ed6c02' },
      { name: 'Prediction Accuracy', value: accuracyMetrics.prediction_accuracy * 100, color: '#d32f2f' },
      { name: 'System Reliability', value: accuracyMetrics.system_reliability * 100, color: '#7b1fa2' }
    ];

    return (
      <Grid container spacing={3}>
        {/* Accuracy Overview */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>Accuracy Functions Dashboard</Typography>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={accuracyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis domain={[0, 100]} />
                  <RechartsTooltip formatter={(value) => [`${value}%`, 'Accuracy']} />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Accuracy Metrics Cards */}
        <Grid item xs={12} md={4}>
          <Grid container spacing={2}>
            {accuracyData.map((metric, index) => (
              <Grid item xs={12} key={index}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle2" color="text.secondary">
                      {metric.name}
                    </Typography>
                    <Typography variant="h4" color="primary">
                      {metric.value.toFixed(1)}%
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={metric.value}
                      sx={{ mt: 1 }}
                    />
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>
    );
  };

  // Render quantum lab
  const renderQuantumLab = () => {
    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>Quantum Lab Experiments</Typography>
              <Box display="flex" gap={2} mb={3}>
                <Button
                  variant="contained"
                  onClick={() => executeWorkflow('quantum_supremacy')}
                >
                  Quantum Supremacy
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => executeWorkflow('quantum_error_correction')}
                >
                  Error Correction
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => executeWorkflow('quantum_ml')}
                >
                  Quantum ML
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => executeWorkflow('quantum_cryptography')}
                >
                  Quantum Crypto
                </Button>
              </Box>
              <Alert severity="info">
                Quantum lab experiments provide advanced quantum computing capabilities
                including quantum supremacy demonstrations, error correction, and quantum machine learning.
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  // Render AI lab
  const renderAILab = () => {
    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>AI Lab Training Center</Typography>
              <Box display="flex" gap={2} mb={3}>
                <Button
                  variant="contained"
                  onClick={() => executeWorkflow('neural_network')}
                >
                  Neural Network
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => executeWorkflow('deep_learning')}
                >
                  Deep Learning
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => executeWorkflow('machine_learning')}
                >
                  Machine Learning
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => executeWorkflow('quantum_ml')}
                >
                  Quantum ML
                </Button>
              </Box>
              <Alert severity="info">
                AI lab provides comprehensive machine learning and deep learning capabilities
                with real-time training monitoring and accuracy tracking.
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  // Render data analytics
  const renderDataAnalytics = () => {
    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>Silicon Valley Data Analytics</Typography>
              <Box display="flex" gap={2} mb={3}>
                <Button
                  variant="contained"
                  onClick={() => executeWorkflow('big_data_processing')}
                >
                  Big Data Processing
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => executeWorkflow('genomics_analysis')}
                >
                  Genomics Analysis
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => executeWorkflow('iot_analytics')}
                >
                  IoT Analytics
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => executeWorkflow('predictive_modeling')}
                >
                  Predictive Modeling
                </Button>
              </Box>
              <Alert severity="info">
                Advanced data analytics with Silicon Valley-level data science patterns,
                including real-time processing, predictive modeling, and comprehensive insights.
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  return (
    <Box sx={{ width: '100%', p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          💎 Kontour Coin Enhanced Real-time Dashboard
        </Typography>
        <Box display="flex" alignItems="center" gap={2}>
          <FormControlLabel
            control={
              <Switch
                checked={isRealTimeEnabled}
                onChange={(e) => setIsRealTimeEnabled(e.target.checked)}
              />
            }
            label="Real-time"
          />
          <IconButton onClick={() => setIsSettingsOpen(true)}>
            <Settings />
          </IconButton>
          <IconButton onClick={fetchSystemMetrics}>
            <Refresh />
          </IconButton>
        </Box>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="System Overview" icon={<Analytics />} />
          <Tab label="Workflow Monitoring" icon={<Timeline />} />
          <Tab label="Network Status" icon={<DeviceHub />} />
          <Tab label="Accuracy Functions" icon={<TrendingUp />} />
          <Tab label="Quantum Lab" icon={<Science />} />
          <Tab label="AI Lab" icon={<Psychology />} />
          <Tab label="Data Analytics" icon={<Biotech />} />
        </Tabs>
      </Box>

      {/* Tab Content */}
      {activeTab === 0 && renderSystemOverview()}
      {activeTab === 1 && renderWorkflowMonitoring()}
      {activeTab === 2 && renderNetworkStatus()}
      {activeTab === 3 && renderAccuracyFunctions()}
      {activeTab === 4 && renderQuantumLab()}
      {activeTab === 5 && renderAILab()}
      {activeTab === 6 && renderDataAnalytics()}

      {/* Settings Dialog */}
      <Dialog open={isSettingsOpen} onClose={() => setIsSettingsOpen(false)}>
        <DialogTitle>Dashboard Settings</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="normal">
            <InputLabel>Refresh Interval</InputLabel>
            <Select
              value={refreshInterval}
              onChange={handleRefreshIntervalChange}
              label="Refresh Interval"
            >
              <MenuItem value={1000}>1 second</MenuItem>
              <MenuItem value={5000}>5 seconds</MenuItem>
              <MenuItem value={10000}>10 seconds</MenuItem>
              <MenuItem value={30000}>30 seconds</MenuItem>
              <MenuItem value={60000}>1 minute</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsSettingsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EnhancedRealtimeDashboard;
