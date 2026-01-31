import React, { useState, useEffect } from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  Grid,
  Card,
  CardContent,
  Divider,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  LinearProgress
} from '@mui/material';
import { 
  MemoryOutlined,
  StorageOutlined,
  CloudOutlined,
  SpeedOutlined,
  CheckCircleOutline,
  ErrorOutline,
  WarningOutlined,
  NetworkCheckOutlined,
  EventOutlined,
  DataObjectOutlined
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { getSystemMetrics } from '../services/api';

const SystemMetrics = ({ socket }) => {
  const [metrics, setMetrics] = useState({
    services: [
      { name: 'Event Bus', status: 'healthy', uptime: '99.9%', lastRestart: '3d ago' },
      { name: 'AGI Orchestrator', status: 'healthy', uptime: '99.7%', lastRestart: '1d ago' },
      { name: 'Ingestion Service', status: 'healthy', uptime: '99.8%', lastRestart: '2d ago' },
      { name: 'Access Manager', status: 'healthy', uptime: '100%', lastRestart: '5d ago' },
      { name: 'Indexing & Cache', status: 'healthy', uptime: '99.5%', lastRestart: '12h ago' },
      { name: 'Quantum Utilities', status: 'healthy', uptime: '98.2%', lastRestart: '6h ago' }
    ],
    eventCounts: {
      'data:registered': 0,
      'access:requested': 0,
      'agi:decision': 0,
      'agi:summary': 0,
      'access:granted': 0,
      'access:denied': 0,
      'system:error': 0
    },
    performance: {
      avgResponseTime: 250, // ms
      p95ResponseTime: 450, // ms
      p99ResponseTime: 750, // ms
      throughput: 12.5 // req/s
    },
    resources: {
      cpuUsage: 35, // percent
      memoryUsage: 42, // percent
      diskUsage: 28, // percent
      networkUsage: 15 // percent
    },
    timeSeriesData: []
  });

  // Load initial metrics
  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const metricsData = await getSystemMetrics();
        setMetrics(prevMetrics => ({
          ...prevMetrics,
          ...metricsData
        }));
      } catch (error) {
        console.error('Error loading system metrics:', error);
      }
    };
    
    loadMetrics();
    
    // Set up interval to refresh metrics
    const interval = setInterval(loadMetrics, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Listen for system metrics events
  useEffect(() => {
    if (!socket) return;
    
    const handleMetricsEvent = (data) => {
      if (data.topic === 'system:metrics') {
        setMetrics(prevMetrics => ({
          ...prevMetrics,
          ...data.event
        }));
      }
    };
    
    socket.on('event', handleMetricsEvent);
    
    return () => {
      socket.off('event', handleMetricsEvent);
    };
  }, [socket]);

  // Generate mock time series data if none exists
  useEffect(() => {
    if (!metrics.timeSeriesData || metrics.timeSeriesData.length === 0) {
      const mockData = [];
      const now = Date.now();
      
      for (let i = 0; i < 24; i++) {
        mockData.push({
          time: new Date(now - (23 - i) * 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          cpu: Math.floor(Math.random() * 30) + 20,
          memory: Math.floor(Math.random() * 30) + 30,
          events: Math.floor(Math.random() * 20) + 5,
          responseTime: Math.floor(Math.random() * 300) + 200
        });
      }
      
      setMetrics(prevMetrics => ({
        ...prevMetrics,
        timeSeriesData: mockData
      }));
    }
  }, [metrics.timeSeriesData]);

  // Get status chip for service
  const getStatusChip = (status) => {
    switch (status) {
      case 'healthy':
        return <Chip icon={<CheckCircleOutline />} label="Healthy" color="success" size="small" />;
      case 'degraded':
        return <Chip icon={<WarningOutlined />} label="Degraded" color="warning" size="small" />;
      case 'down':
        return <Chip icon={<ErrorOutline />} label="Down" color="error" size="small" />;
      default:
        return <Chip label={status} size="small" />;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <SpeedOutlined sx={{ mr: 1 }} />
        <Typography variant="h6" component="h2">
          System Health & Metrics
        </Typography>
      </Box>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Service Status
              </Typography>
              <List dense>
                {metrics.services.map((service, index) => (
                  <ListItem key={service.name} divider={index < metrics.services.length - 1}>
                    <ListItemIcon>
                      {service.name.includes('Event') ? <EventOutlined /> :
                       service.name.includes('AGI') ? <MemoryOutlined /> :
                       service.name.includes('Ingestion') ? <DataObjectOutlined /> :
                       service.name.includes('Access') ? <NetworkCheckOutlined /> :
                       service.name.includes('Indexing') ? <StorageOutlined /> :
                       service.name.includes('Quantum') ? <CloudOutlined /> : <StorageOutlined />}
                    </ListItemIcon>
                    <ListItemText 
                      primary={service.name} 
                      secondary={`Uptime: ${service.uptime} | Last restart: ${service.lastRestart}`} 
                    />
                    {getStatusChip(service.status)}
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Resource Utilization
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">CPU Usage</Typography>
                  <Typography variant="body2">{metrics.resources.cpuUsage}%</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.resources.cpuUsage} 
                  color={metrics.resources.cpuUsage > 80 ? "error" : metrics.resources.cpuUsage > 60 ? "warning" : "success"} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Memory Usage</Typography>
                  <Typography variant="body2">{metrics.resources.memoryUsage}%</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.resources.memoryUsage} 
                  color={metrics.resources.memoryUsage > 80 ? "error" : metrics.resources.memoryUsage > 60 ? "warning" : "success"} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Disk Usage</Typography>
                  <Typography variant="body2">{metrics.resources.diskUsage}%</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.resources.diskUsage} 
                  color={metrics.resources.diskUsage > 80 ? "error" : metrics.resources.diskUsage > 60 ? "warning" : "success"} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Network Usage</Typography>
                  <Typography variant="body2">{metrics.resources.networkUsage}%</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.resources.networkUsage} 
                  color={metrics.resources.networkUsage > 80 ? "error" : metrics.resources.networkUsage > 60 ? "warning" : "success"} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Event Processing
              </Typography>
              
              <Box sx={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={Object.entries(metrics.eventCounts).map(([key, value]) => ({ name: key, count: value }))}
                    margin={{ top: 10, right: 30, left: 0, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45} 
                      textAnchor="end" 
                      height={70} 
                      tick={{ fontSize: 12 }} 
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" name="Event Count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Performance Metrics
              </Typography>
              
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">Avg Response Time</Typography>
                    <Typography variant="h6">{metrics.performance.avgResponseTime} ms</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">Throughput</Typography>
                    <Typography variant="h6">{metrics.performance.throughput} req/s</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">P95 Response Time</Typography>
                    <Typography variant="h6">{metrics.performance.p95ResponseTime} ms</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">P99 Response Time</Typography>
                    <Typography variant="h6">{metrics.performance.p99ResponseTime} ms</Typography>
                  </Paper>
                </Grid>
              </Grid>
              
              <Typography variant="subtitle2" gutterBottom>
                24-Hour Trend
              </Typography>
              
              <Box sx={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={metrics.timeSeriesData}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="responseTime" name="Response Time (ms)" stroke="#8884d8" fill="#8884d8" />
                    <Area type="monotone" dataKey="events" name="Events/min" stroke="#82ca9d" fill="#82ca9d" />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default SystemMetrics;import React, { useState, useEffect } from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  Grid,
  Card,
  CardContent,
  Divider,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  LinearProgress
} from '@mui/material';
import { 
  MemoryOutlined,
  StorageOutlined,
  CloudOutlined,
  SpeedOutlined,
  CheckCircleOutline,
  ErrorOutline,
  WarningOutlined,
  NetworkCheckOutlined,
  EventOutlined,
  DataObjectOutlined
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { getSystemMetrics } from '../services/api';

const SystemMetrics = ({ socket }) => {
  const [metrics, setMetrics] = useState({
    services: [
      { name: 'Event Bus', status: 'healthy', uptime: '99.9%', lastRestart: '3d ago' },
      { name: 'AGI Orchestrator', status: 'healthy', uptime: '99.7%', lastRestart: '1d ago' },
      { name: 'Ingestion Service', status: 'healthy', uptime: '99.8%', lastRestart: '2d ago' },
      { name: 'Access Manager', status: 'healthy', uptime: '100%', lastRestart: '5d ago' },
      { name: 'Indexing & Cache', status: 'healthy', uptime: '99.5%', lastRestart: '12h ago' },
      { name: 'Quantum Utilities', status: 'healthy', uptime: '98.2%', lastRestart: '6h ago' }
    ],
    eventCounts: {
      'data:registered': 0,
      'access:requested': 0,
      'agi:decision': 0,
      'agi:summary': 0,
      'access:granted': 0,
      'access:denied': 0,
      'system:error': 0
    },
    performance: {
      avgResponseTime: 250, // ms
      p95ResponseTime: 450, // ms
      p99ResponseTime: 750, // ms
      throughput: 12.5 // req/s
    },
    resources: {
      cpuUsage: 35, // percent
      memoryUsage: 42, // percent
      diskUsage: 28, // percent
      networkUsage: 15 // percent
    },
    timeSeriesData: []
  });

  // Load initial metrics
  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const metricsData = await getSystemMetrics();
        setMetrics(prevMetrics => ({
          ...prevMetrics,
          ...metricsData
        }));
      } catch (error) {
        console.error('Error loading system metrics:', error);
      }
    };
    
    loadMetrics();
    
    // Set up interval to refresh metrics
    const interval = setInterval(loadMetrics, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Listen for system metrics events
  useEffect(() => {
    if (!socket) return;
    
    const handleMetricsEvent = (data) => {
      if (data.topic === 'system:metrics') {
        setMetrics(prevMetrics => ({
          ...prevMetrics,
          ...data.event
        }));
      }
    };
    
    socket.on('event', handleMetricsEvent);
    
    return () => {
      socket.off('event', handleMetricsEvent);
    };
  }, [socket]);

  // Generate mock time series data if none exists
  useEffect(() => {
    if (!metrics.timeSeriesData || metrics.timeSeriesData.length === 0) {
      const mockData = [];
      const now = Date.now();
      
      for (let i = 0; i < 24; i++) {
        mockData.push({
          time: new Date(now - (23 - i) * 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          cpu: Math.floor(Math.random() * 30) + 20,
          memory: Math.floor(Math.random() * 30) + 30,
          events: Math.floor(Math.random() * 20) + 5,
          responseTime: Math.floor(Math.random() * 300) + 200
        });
      }
      
      setMetrics(prevMetrics => ({
        ...prevMetrics,
        timeSeriesData: mockData
      }));
    }
  }, [metrics.timeSeriesData]);

  // Get status chip for service
  const getStatusChip = (status) => {
    switch (status) {
      case 'healthy':
        return <Chip icon={<CheckCircleOutline />} label="Healthy" color="success" size="small" />;
      case 'degraded':
        return <Chip icon={<WarningOutlined />} label="Degraded" color="warning" size="small" />;
      case 'down':
        return <Chip icon={<ErrorOutline />} label="Down" color="error" size="small" />;
      default:
        return <Chip label={status} size="small" />;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <SpeedOutlined sx={{ mr: 1 }} />
        <Typography variant="h6" component="h2">
          System Health & Metrics
        </Typography>
      </Box>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Service Status
              </Typography>
              <List dense>
                {metrics.services.map((service, index) => (
                  <ListItem key={service.name} divider={index < metrics.services.length - 1}>
                    <ListItemIcon>
                      {service.name.includes('Event') ? <EventOutlined /> :
                       service.name.includes('AGI') ? <MemoryOutlined /> :
                       service.name.includes('Ingestion') ? <DataObjectOutlined /> :
                       service.name.includes('Access') ? <NetworkCheckOutlined /> :
                       service.name.includes('Indexing') ? <StorageOutlined /> :
                       service.name.includes('Quantum') ? <CloudOutlined /> : <StorageOutlined />}
                    </ListItemIcon>
                    <ListItemText 
                      primary={service.name} 
                      secondary={`Uptime: ${service.uptime} | Last restart: ${service.lastRestart}`} 
                    />
                    {getStatusChip(service.status)}
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Resource Utilization
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">CPU Usage</Typography>
                  <Typography variant="body2">{metrics.resources.cpuUsage}%</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.resources.cpuUsage} 
                  color={metrics.resources.cpuUsage > 80 ? "error" : metrics.resources.cpuUsage > 60 ? "warning" : "success"} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Memory Usage</Typography>
                  <Typography variant="body2">{metrics.resources.memoryUsage}%</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.resources.memoryUsage} 
                  color={metrics.resources.memoryUsage > 80 ? "error" : metrics.resources.memoryUsage > 60 ? "warning" : "success"} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Disk Usage</Typography>
                  <Typography variant="body2">{metrics.resources.diskUsage}%</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.resources.diskUsage} 
                  color={metrics.resources.diskUsage > 80 ? "error" : metrics.resources.diskUsage > 60 ? "warning" : "success"} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Network Usage</Typography>
                  <Typography variant="body2">{metrics.resources.networkUsage}%</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.resources.networkUsage} 
                  color={metrics.resources.networkUsage > 80 ? "error" : metrics.resources.networkUsage > 60 ? "warning" : "success"} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Event Processing
              </Typography>
              
              <Box sx={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={Object.entries(metrics.eventCounts).map(([key, value]) => ({ name: key, count: value }))}
                    margin={{ top: 10, right: 30, left: 0, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45} 
                      textAnchor="end" 
                      height={70} 
                      tick={{ fontSize: 12 }} 
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" name="Event Count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Performance Metrics
              </Typography>
              
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">Avg Response Time</Typography>
                    <Typography variant="h6">{metrics.performance.avgResponseTime} ms</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">Throughput</Typography>
                    <Typography variant="h6">{metrics.performance.throughput} req/s</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">P95 Response Time</Typography>
                    <Typography variant="h6">{metrics.performance.p95ResponseTime} ms</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">P99 Response Time</Typography>
                    <Typography variant="h6">{metrics.performance.p99ResponseTime} ms</Typography>
                  </Paper>
                </Grid>
              </Grid>
              
              <Typography variant="subtitle2" gutterBottom>
                24-Hour Trend
              </Typography>
              
              <Box sx={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={metrics.timeSeriesData}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="responseTime" name="Response Time (ms)" stroke="#8884d8" fill="#8884d8" />
                    <Area type="monotone" dataKey="events" name="Events/min" stroke="#82ca9d" fill="#82ca9d" />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default SystemMetrics;