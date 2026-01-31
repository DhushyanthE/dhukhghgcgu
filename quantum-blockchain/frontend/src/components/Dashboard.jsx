import React, { useState, useEffect } from 'react';
import { Container, Grid, Typography, Paper, Box, CircularProgress, Tabs, Tab } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { io } from 'socket.io-client';
import DatasetList from './DatasetList';
import AccessRequestList from './AccessRequestList';
import AGIDecisionList from './AGIDecisionList';
import QuantumMetrics from './QuantumMetrics';
import SystemMetrics from './SystemMetrics';
import WhatIfPanel from './WhatIfPanel';
import DatasetUpload from './DatasetUpload';
import AccessRequestForm from './AccessRequestForm';
import { fetchDatasets, fetchAccessRequests, fetchAGIDecisions } from '../services/api';

const Dashboard = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [datasets, setDatasets] = useState([]);
  const [accessRequests, setAccessRequests] = useState([]);
  const [agiDecisions, setAGIDecisions] = useState([]);
  const [stats, setStats] = useState({
    datasetCount: 0,
    requestCount: 0,
    approvedRequestCount: 0,
    deniedRequestCount: 0,
    pendingRequestCount: 0,
    totalDataValue: '0',
    activeDatasetCount: 0
  });
  const [tabValue, setTabValue] = useState(0);
  const [socket, setSocket] = useState(null);

  // Connect to Event Bus via Socket.IO
  useEffect(() => {
    const socketInstance = io(process.env.REACT_APP_EVENT_BUS_URL || 'http://localhost:3010');
    
    socketInstance.on('connect', () => {
      console.log('Connected to Event Bus');
      
      // Subscribe to relevant topics
      socketInstance.emit('subscribe', [
        'data:registered',
        'access:requested',
        'agi:decision',
        'agi:summary',
        'access:granted',
        'access:denied',
        'system:metrics'
      ]);
    });
    
    socketInstance.on('disconnect', () => {
      console.log('Disconnected from Event Bus');
    });
    
    setSocket(socketInstance);
    
    return () => {
      socketInstance.disconnect();
    };
  }, []);

  // Handle events from Event Bus
  useEffect(() => {
    if (!socket) return;
    
    socket.on('event', (data) => {
      const { topic, event } = data;
      
      console.log(`Received event from ${topic}:`, event);
      
      switch (topic) {
        case 'data:registered':
          setDatasets(prev => [event, ...prev]);
          setStats(prev => ({
            ...prev,
            datasetCount: prev.datasetCount + 1,
            activeDatasetCount: prev.activeDatasetCount + 1,
            totalDataValue: (BigInt(prev.totalDataValue) + BigInt(event.price || '0')).toString()
          }));
          break;
          
        case 'access:requested':
          setAccessRequests(prev => [event, ...prev]);
          setStats(prev => ({
            ...prev,
            requestCount: prev.requestCount + 1,
            pendingRequestCount: prev.pendingRequestCount + 1
          }));
          break;
          
        case 'agi:decision':
          setAGIDecisions(prev => [event, ...prev]);
          
          // Update access request status based on AGI decision
          setAccessRequests(prev => 
            prev.map(req => 
              req.reqId === event.reqId 
                ? { ...req, agiApproved: event.decision === 'APPROVE', assessment: event.reasoning }
                : req
            )
          );
          
          // Update stats
          setStats(prev => ({
            ...prev,
            pendingRequestCount: prev.pendingRequestCount - 1,
            approvedRequestCount: event.decision === 'APPROVE' ? prev.approvedRequestCount + 1 : prev.approvedRequestCount,
            deniedRequestCount: event.decision === 'DENY' ? prev.deniedRequestCount + 1 : prev.deniedRequestCount
          }));
          break;
          
        case 'agi:summary':
          // Update dataset with summary
          setDatasets(prev => 
            prev.map(dataset => 
              dataset.dataId === event.dataId 
                ? { ...dataset, summary: event.summary, quantumSeed: event.quantumSeed }
                : dataset
            )
          );
          break;
          
        case 'access:granted':
          // Update access request status
          setAccessRequests(prev => 
            prev.map(req => 
              req.reqId === event.reqId 
                ? { ...req, granted: true }
                : req
            )
          );
          break;
          
        case 'access:denied':
          // Update access request status
          setAccessRequests(prev => 
            prev.map(req => 
              req.reqId === event.reqId 
                ? { ...req, granted: false, assessment: event.reason }
                : req
            )
          );
          break;
          
        case 'system:metrics':
          // Update system metrics
          // This would be handled by the SystemMetrics component
          break;
          
        default:
          break;
      }
    });
    
    return () => {
      socket.off('event');
    };
  }, [socket]);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Fetch datasets
        const datasetsData = await fetchDatasets();
        setDatasets(datasetsData);
        
        // Fetch access requests
        const requestsData = await fetchAccessRequests();
        setAccessRequests(requestsData);
        
        // Fetch AGI decisions
        const decisionsData = await fetchAGIDecisions();
        setAGIDecisions(decisionsData);
        
        // Calculate stats
        const approvedRequests = requestsData.filter(req => req.granted).length;
        const deniedRequests = requestsData.filter(req => req.agiApproved === false).length;
        const pendingRequests = requestsData.filter(req => !req.granted && req.agiApproved === null).length;
        const totalValue = datasetsData.reduce((sum, dataset) => sum + BigInt(dataset.price || '0'), BigInt(0)).toString();
        const activeDatasets = datasetsData.filter(dataset => dataset.active).length;
        
        setStats({
          datasetCount: datasetsData.length,
          requestCount: requestsData.length,
          approvedRequestCount: approvedRequests,
          deniedRequestCount: deniedRequests,
          pendingRequestCount: pendingRequests,
          totalDataValue: totalValue,
          activeDatasetCount: activeDatasets
        });
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl">
      <Box my={4}>
        <Typography variant="h4" component="h1" gutterBottom>
          Genomics + Blockchain + Quantum + AGI Dashboard
        </Typography>
        
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Typography variant="h6">Total Datasets</Typography>
              <Typography variant="h3">{stats.datasetCount}</Typography>
              <Typography variant="body2" color="text.secondary">
                {stats.activeDatasetCount} active
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6">Access Requests</Typography>
              <Typography variant="h3">{stats.requestCount}</Typography>
              <Typography variant="body2" color="text.secondary">
                {stats.approvedRequestCount} approved, {stats.deniedRequestCount} denied, {stats.pendingRequestCount} pending
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6">Total Data Value</Typography>
              <Typography variant="h3">{parseFloat(stats.totalDataValue) / 1e18} ETH</Typography>
            </Grid>
          </Grid>
        </Paper>
        
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="dashboard tabs">
            <Tab label="Datasets" />
            <Tab label="Access Requests" />
            <Tab label="AGI Decisions" />
            <Tab label="Quantum Metrics" />
            <Tab label="System Health" />
            <Tab label="What-If Analysis" />
          </Tabs>
        </Box>
        
        {tabValue === 0 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <DatasetList datasets={datasets} />
            </Grid>
            <Grid item xs={12} md={4}>
              <DatasetUpload socket={socket} />
            </Grid>
          </Grid>
        )}
        
        {tabValue === 1 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <AccessRequestList accessRequests={accessRequests} datasets={datasets} />
            </Grid>
            <Grid item xs={12} md={4}>
              <AccessRequestForm datasets={datasets} socket={socket} />
            </Grid>
          </Grid>
        )}
        
        {tabValue === 2 && (
          <AGIDecisionList decisions={agiDecisions} datasets={datasets} />
        )}
        
        {tabValue === 3 && (
          <QuantumMetrics decisions={agiDecisions} datasets={datasets} />
        )}
        
        {tabValue === 4 && (
          <SystemMetrics socket={socket} />
        )}
        
        {tabValue === 5 && (
          <WhatIfPanel datasets={datasets} />
        )}
      </Box>
    </Container>
  );
};

export default Dashboard;import React, { useState, useEffect } from 'react';
import { Container, Grid, Typography, Paper, Box, CircularProgress, Tabs, Tab } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { io } from 'socket.io-client';
import DatasetList from './DatasetList';
import AccessRequestList from './AccessRequestList';
import AGIDecisionList from './AGIDecisionList';
import QuantumMetrics from './QuantumMetrics';
import SystemMetrics from './SystemMetrics';
import WhatIfPanel from './WhatIfPanel';
import DatasetUpload from './DatasetUpload';
import AccessRequestForm from './AccessRequestForm';
import { fetchDatasets, fetchAccessRequests, fetchAGIDecisions } from '../services/api';

const Dashboard = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [datasets, setDatasets] = useState([]);
  const [accessRequests, setAccessRequests] = useState([]);
  const [agiDecisions, setAGIDecisions] = useState([]);
  const [stats, setStats] = useState({
    datasetCount: 0,
    requestCount: 0,
    approvedRequestCount: 0,
    deniedRequestCount: 0,
    pendingRequestCount: 0,
    totalDataValue: '0',
    activeDatasetCount: 0
  });
  const [tabValue, setTabValue] = useState(0);
  const [socket, setSocket] = useState(null);

  // Connect to Event Bus via Socket.IO
  useEffect(() => {
    const socketInstance = io(process.env.REACT_APP_EVENT_BUS_URL || 'http://localhost:3010');
    
    socketInstance.on('connect', () => {
      console.log('Connected to Event Bus');
      
      // Subscribe to relevant topics
      socketInstance.emit('subscribe', [
        'data:registered',
        'access:requested',
        'agi:decision',
        'agi:summary',
        'access:granted',
        'access:denied',
        'system:metrics'
      ]);
    });
    
    socketInstance.on('disconnect', () => {
      console.log('Disconnected from Event Bus');
    });
    
    setSocket(socketInstance);
    
    return () => {
      socketInstance.disconnect();
    };
  }, []);

  // Handle events from Event Bus
  useEffect(() => {
    if (!socket) return;
    
    socket.on('event', (data) => {
      const { topic, event } = data;
      
      console.log(`Received event from ${topic}:`, event);
      
      switch (topic) {
        case 'data:registered':
          setDatasets(prev => [event, ...prev]);
          setStats(prev => ({
            ...prev,
            datasetCount: prev.datasetCount + 1,
            activeDatasetCount: prev.activeDatasetCount + 1,
            totalDataValue: (BigInt(prev.totalDataValue) + BigInt(event.price || '0')).toString()
          }));
          break;
          
        case 'access:requested':
          setAccessRequests(prev => [event, ...prev]);
          setStats(prev => ({
            ...prev,
            requestCount: prev.requestCount + 1,
            pendingRequestCount: prev.pendingRequestCount + 1
          }));
          break;
          
        case 'agi:decision':
          setAGIDecisions(prev => [event, ...prev]);
          
          // Update access request status based on AGI decision
          setAccessRequests(prev => 
            prev.map(req => 
              req.reqId === event.reqId 
                ? { ...req, agiApproved: event.decision === 'APPROVE', assessment: event.reasoning }
                : req
            )
          );
          
          // Update stats
          setStats(prev => ({
            ...prev,
            pendingRequestCount: prev.pendingRequestCount - 1,
            approvedRequestCount: event.decision === 'APPROVE' ? prev.approvedRequestCount + 1 : prev.approvedRequestCount,
            deniedRequestCount: event.decision === 'DENY' ? prev.deniedRequestCount + 1 : prev.deniedRequestCount
          }));
          break;
          
        case 'agi:summary':
          // Update dataset with summary
          setDatasets(prev => 
            prev.map(dataset => 
              dataset.dataId === event.dataId 
                ? { ...dataset, summary: event.summary, quantumSeed: event.quantumSeed }
                : dataset
            )
          );
          break;
          
        case 'access:granted':
          // Update access request status
          setAccessRequests(prev => 
            prev.map(req => 
              req.reqId === event.reqId 
                ? { ...req, granted: true }
                : req
            )
          );
          break;
          
        case 'access:denied':
          // Update access request status
          setAccessRequests(prev => 
            prev.map(req => 
              req.reqId === event.reqId 
                ? { ...req, granted: false, assessment: event.reason }
                : req
            )
          );
          break;
          
        case 'system:metrics':
          // Update system metrics
          // This would be handled by the SystemMetrics component
          break;
          
        default:
          break;
      }
    });
    
    return () => {
      socket.off('event');
    };
  }, [socket]);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Fetch datasets
        const datasetsData = await fetchDatasets();
        setDatasets(datasetsData);
        
        // Fetch access requests
        const requestsData = await fetchAccessRequests();
        setAccessRequests(requestsData);
        
        // Fetch AGI decisions
        const decisionsData = await fetchAGIDecisions();
        setAGIDecisions(decisionsData);
        
        // Calculate stats
        const approvedRequests = requestsData.filter(req => req.granted).length;
        const deniedRequests = requestsData.filter(req => req.agiApproved === false).length;
        const pendingRequests = requestsData.filter(req => !req.granted && req.agiApproved === null).length;
        const totalValue = datasetsData.reduce((sum, dataset) => sum + BigInt(dataset.price || '0'), BigInt(0)).toString();
        const activeDatasets = datasetsData.filter(dataset => dataset.active).length;
        
        setStats({
          datasetCount: datasetsData.length,
          requestCount: requestsData.length,
          approvedRequestCount: approvedRequests,
          deniedRequestCount: deniedRequests,
          pendingRequestCount: pendingRequests,
          totalDataValue: totalValue,
          activeDatasetCount: activeDatasets
        });
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl">
      <Box my={4}>
        <Typography variant="h4" component="h1" gutterBottom>
          Genomics + Blockchain + Quantum + AGI Dashboard
        </Typography>
        
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Typography variant="h6">Total Datasets</Typography>
              <Typography variant="h3">{stats.datasetCount}</Typography>
              <Typography variant="body2" color="text.secondary">
                {stats.activeDatasetCount} active
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6">Access Requests</Typography>
              <Typography variant="h3">{stats.requestCount}</Typography>
              <Typography variant="body2" color="text.secondary">
                {stats.approvedRequestCount} approved, {stats.deniedRequestCount} denied, {stats.pendingRequestCount} pending
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6">Total Data Value</Typography>
              <Typography variant="h3">{parseFloat(stats.totalDataValue) / 1e18} ETH</Typography>
            </Grid>
          </Grid>
        </Paper>
        
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="dashboard tabs">
            <Tab label="Datasets" />
            <Tab label="Access Requests" />
            <Tab label="AGI Decisions" />
            <Tab label="Quantum Metrics" />
            <Tab label="System Health" />
            <Tab label="What-If Analysis" />
          </Tabs>
        </Box>
        
        {tabValue === 0 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <DatasetList datasets={datasets} />
            </Grid>
            <Grid item xs={12} md={4}>
              <DatasetUpload socket={socket} />
            </Grid>
          </Grid>
        )}
        
        {tabValue === 1 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <AccessRequestList accessRequests={accessRequests} datasets={datasets} />
            </Grid>
            <Grid item xs={12} md={4}>
              <AccessRequestForm datasets={datasets} socket={socket} />
            </Grid>
          </Grid>
        )}
        
        {tabValue === 2 && (
          <AGIDecisionList decisions={agiDecisions} datasets={datasets} />
        )}
        
        {tabValue === 3 && (
          <QuantumMetrics decisions={agiDecisions} datasets={datasets} />
        )}
        
        {tabValue === 4 && (
          <SystemMetrics socket={socket} />
        )}
        
        {tabValue === 5 && (
          <WhatIfPanel datasets={datasets} />
        )}
      </Box>
    </Container>
  );
};

export default Dashboard;import React, { useState, useEffect } from 'react';
import { Container, Grid, Typography, Paper, Box, CircularProgress, Tabs, Tab } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { io } from 'socket.io-client';
import DatasetList from './DatasetList';
import AccessRequestList from './AccessRequestList';
import AGIDecisionList from './AGIDecisionList';
import QuantumMetrics from './QuantumMetrics';
import SystemMetrics from './SystemMetrics';
import WhatIfPanel from './WhatIfPanel';
import DatasetUpload from './DatasetUpload';
import AccessRequestForm from './AccessRequestForm';
import { fetchDatasets, fetchAccessRequests, fetchAGIDecisions } from '../services/api';

const Dashboard = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [datasets, setDatasets] = useState([]);
  const [accessRequests, setAccessRequests] = useState([]);
  const [agiDecisions, setAGIDecisions] = useState([]);
  const [stats, setStats] = useState({
    datasetCount: 0,
    requestCount: 0,
    approvedRequestCount: 0,
    deniedRequestCount: 0,
    pendingRequestCount: 0,
    totalDataValue: '0',
    activeDatasetCount: 0
  });
  const [tabValue, setTabValue] = useState(0);
  const [socket, setSocket] = useState(null);

  // Connect to Event Bus via Socket.IO
  useEffect(() => {
    const socketInstance = io(process.env.REACT_APP_EVENT_BUS_URL || 'http://localhost:3010');
    
    socketInstance.on('connect', () => {
      console.log('Connected to Event Bus');
      
      // Subscribe to relevant topics
      socketInstance.emit('subscribe', [
        'data:registered',
        'access:requested',
        'agi:decision',
        'agi:summary',
        'access:granted',
        'access:denied',
        'system:metrics'
      ]);
    });
    
    socketInstance.on('disconnect', () => {
      console.log('Disconnected from Event Bus');
    });
    
    setSocket(socketInstance);
    
    return () => {
      socketInstance.disconnect();
    };
  }, []);

  // Handle events from Event Bus
  useEffect(() => {
    if (!socket) return;
    
    socket.on('event', (data) => {
      const { topic, event } = data;
      
      console.log(`Received event from ${topic}:`, event);
      
      switch (topic) {
        case 'data:registered':
          setDatasets(prev => [event, ...prev]);
          setStats(prev => ({
            ...prev,
            datasetCount: prev.datasetCount + 1,
            activeDatasetCount: prev.activeDatasetCount + 1,
            totalDataValue: (BigInt(prev.totalDataValue) + BigInt(event.price || '0')).toString()
          }));
          break;
          
        case 'access:requested':
          setAccessRequests(prev => [event, ...prev]);
          setStats(prev => ({
            ...prev,
            requestCount: prev.requestCount + 1,
            pendingRequestCount: prev.pendingRequestCount + 1
          }));
          break;
          
        case 'agi:decision':
          setAGIDecisions(prev => [event, ...prev]);
          
          // Update access request status based on AGI decision
          setAccessRequests(prev => 
            prev.map(req => 
              req.reqId === event.reqId 
                ? { ...req, agiApproved: event.decision === 'APPROVE', assessment: event.reasoning }
                : req
            )
          );
          
          // Update stats
          setStats(prev => ({
            ...prev,
            pendingRequestCount: prev.pendingRequestCount - 1,
            approvedRequestCount: event.decision === 'APPROVE' ? prev.approvedRequestCount + 1 : prev.approvedRequestCount,
            deniedRequestCount: event.decision === 'DENY' ? prev.deniedRequestCount + 1 : prev.deniedRequestCount
          }));
          break;
          
        case 'agi:summary':
          // Update dataset with summary
          setDatasets(prev => 
            prev.map(dataset => 
              dataset.dataId === event.dataId 
                ? { ...dataset, summary: event.summary, quantumSeed: event.quantumSeed }
                : dataset
            )
          );
          break;
          
        case 'access:granted':
          // Update access request status
          setAccessRequests(prev => 
            prev.map(req => 
              req.reqId === event.reqId 
                ? { ...req, granted: true }
                : req
            )
          );
          break;
          
        case 'access:denied':
          // Update access request status
          setAccessRequests(prev => 
            prev.map(req => 
              req.reqId === event.reqId 
                ? { ...req, granted: false, assessment: event.reason }
                : req
            )
          );
          break;
          
        case 'system:metrics':
          // Update system metrics
          // This would be handled by the SystemMetrics component
          break;
          
        default:
          break;
      }
    });
    
    return () => {
      socket.off('event');
    };
  }, [socket]);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Fetch datasets
        const datasetsData = await fetchDatasets();
        setDatasets(datasetsData);
        
        // Fetch access requests
        const requestsData = await fetchAccessRequests();
        setAccessRequests(requestsData);
        
        // Fetch AGI decisions
        const decisionsData = await fetchAGIDecisions();
        setAGIDecisions(decisionsData);
        
        // Calculate stats
        const approvedRequests = requestsData.filter(req => req.granted).length;
        const deniedRequests = requestsData.filter(req => req.agiApproved === false).length;
        const pendingRequests = requestsData.filter(req => !req.granted && req.agiApproved === null).length;
        const totalValue = datasetsData.reduce((sum, dataset) => sum + BigInt(dataset.price || '0'), BigInt(0)).toString();
        const activeDatasets = datasetsData.filter(dataset => dataset.active).length;
        
        setStats({
          datasetCount: datasetsData.length,
          requestCount: requestsData.length,
          approvedRequestCount: approvedRequests,
          deniedRequestCount: deniedRequests,
          pendingRequestCount: pendingRequests,
          totalDataValue: totalValue,
          activeDatasetCount: activeDatasets
        });
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl">
      <Box my={4}>
        <Typography variant="h4" component="h1" gutterBottom>
          Genomics + Blockchain + Quantum + AGI Dashboard
        </Typography>
        
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Typography variant="h6">Total Datasets</Typography>
              <Typography variant="h3">{stats.datasetCount}</Typography>
              <Typography variant="body2" color="text.secondary">
                {stats.activeDatasetCount} active
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6">Access Requests</Typography>
              <Typography variant="h3">{stats.requestCount}</Typography>
              <Typography variant="body2" color="text.secondary">
                {stats.approvedRequestCount} approved, {stats.deniedRequestCount} denied, {stats.pendingRequestCount} pending
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6">Total Data Value</Typography>
              <Typography variant="h3">{parseFloat(stats.totalDataValue) / 1e18} ETH</Typography>
            </Grid>
          </Grid>
        </Paper>
        
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="dashboard tabs">
            <Tab label="Datasets" />
            <Tab label="Access Requests" />
            <Tab label="AGI Decisions" />
            <Tab label="Quantum Metrics" />
            <Tab label="System Health" />
            <Tab label="What-If Analysis" />
          </Tabs>
        </Box>
        
        {tabValue === 0 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <DatasetList datasets={datasets} />
            </Grid>
            <Grid item xs={12} md={4}>
              <DatasetUpload socket={socket} />
            </Grid>
          </Grid>
        )}
        
        {tabValue === 1 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <AccessRequestList accessRequests={accessRequests} datasets={datasets} />
            </Grid>
            <Grid item xs={12} md={4}>
              <AccessRequestForm datasets={datasets} socket={socket} />
            </Grid>
          </Grid>
        )}
        
        {tabValue === 2 && (
          <AGIDecisionList decisions={agiDecisions} datasets={datasets} />
        )}
        
        {tabValue === 3 && (
          <QuantumMetrics decisions={agiDecisions} datasets={datasets} />
        )}
        
        {tabValue === 4 && (
          <SystemMetrics socket={socket} />
        )}
        
        {tabValue === 5 && (
          <WhatIfPanel datasets={datasets} />
        )}
      </Box>
    </Container>
  );
};

export default Dashboard;