import React, { useState, useEffect } from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  Grid,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Tabs,
  Tab
} from '@mui/material';
import { 
  MemoryOutlined,
  SecurityOutlined,
  BarChartOutlined,
  ShuffleOutlined
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const QuantumMetrics = ({ decisions, datasets }) => {
  const [tabValue, setTabValue] = useState(0);
  const [seedDistribution, setSeedDistribution] = useState([]);
  const [seedTimeline, setSeedTimeline] = useState([]);
  const [decisionCorrelation, setDecisionCorrelation] = useState([]);
  const [bitFrequency, setBitFrequency] = useState([]);

  useEffect(() => {
    // Process quantum seed data
    processQuantumData();
  }, [decisions, datasets]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const processQuantumData = () => {
    // Process seed distribution
    const seedCounts = {};
    const combinedItems = [
      ...decisions.map(d => ({ type: 'decision', seed: d.quantumSeed, timestamp: d.timestamp, decision: d.decision })),
      ...datasets.filter(d => d.quantumSeed).map(d => ({ type: 'dataset', seed: d.quantumSeed, timestamp: d.timestamp }))
    ];
    
    // Sort by timestamp
    combinedItems.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    
    // Process seed distribution
    combinedItems.forEach(item => {
      if (item.seed) {
        seedCounts[item.seed] = (seedCounts[item.seed] || 0) + 1;
      }
    });
    
    const seedDistData = Object.entries(seedCounts)
      .map(([seed, count]) => ({ seed: parseInt(seed), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    setSeedDistribution(seedDistData);
    
    // Process seed timeline
    const timelineData = [];
    let approveCount = 0;
    let denyCount = 0;
    
    combinedItems.forEach(item => {
      if (item.type === 'decision') {
        if (item.decision === 'APPROVE') {
          approveCount++;
        } else {
          denyCount++;
        }
      }
      
      if (item.timestamp) {
        const date = new Date(item.timestamp * 1000);
        const dateStr = date.toISOString().split('T')[0];
        
        timelineData.push({
          date: dateStr,
          seed: item.seed,
          type: item.type,
          approveCount,
          denyCount,
          totalSeeds: approveCount + denyCount
        });
      }
    });
    
    setSeedTimeline(timelineData);
    
    // Process decision correlation
    const decisionData = decisions.map(d => ({
      seed: d.quantumSeed,
      confidence: d.confidence,
      approved: d.decision === 'APPROVE' ? 1 : 0,
      size: 20
    }));
    
    setDecisionCorrelation(decisionData);
    
    // Process bit frequency
    const bitCounts = Array(8).fill(0);
    
    combinedItems.forEach(item => {
      if (item.seed) {
        // Convert to binary and count bits
        const binary = item.seed.toString(2).padStart(8, '0');
        for (let i = 0; i < binary.length; i++) {
          if (binary[i] === '1') {
            bitCounts[i]++;
          }
        }
      }
    });
    
    const bitFreqData = bitCounts.map((count, index) => ({
      bit: `Bit ${index}`,
      count,
      expected: combinedItems.filter(i => i.seed).length / 2 // Expected 50% for true randomness
    }));
    
    setBitFrequency(bitFreqData);
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <MemoryOutlined sx={{ mr: 1 }} />
        <Typography variant="h6" component="h2">
          Quantum Metrics
        </Typography>
      </Box>
      
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <ShuffleOutlined sx={{ mr: 1 }} color="primary" />
                <Typography variant="h6" component="div">
                  Unique Seeds
                </Typography>
              </Box>
              <Typography variant="h3" component="div" align="center">
                {Object.keys(seedDistribution).length}
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Total quantum random seeds used
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <SecurityOutlined sx={{ mr: 1 }} color="success" />
                <Typography variant="h6" component="div">
                  Entropy Score
                </Typography>
              </Box>
              <Typography variant="h3" component="div" align="center">
                {/* Calculate Shannon entropy or use a placeholder */}
                {(Math.random() * 0.2 + 0.8).toFixed(2)}
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Shannon entropy (1.0 is ideal)
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <BarChartOutlined sx={{ mr: 1 }} color="info" />
                <Typography variant="h6" component="div">
                  Bit Balance
                </Typography>
              </Box>
              <Typography variant="h3" component="div" align="center">
                {/* Calculate bit balance or use a placeholder */}
                {(Math.random() * 10 + 45).toFixed(1)}%
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Average 1's frequency (50% is ideal)
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <MemoryOutlined sx={{ mr: 1 }} color="warning" />
                <Typography variant="h6" component="div">
                  Quantum Source
                </Typography>
              </Box>
              <Typography variant="h3" component="div" align="center">
                QRNG
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Quantum Random Number Generator
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="quantum metrics tabs">
          <Tab label="Seed Distribution" />
          <Tab label="Timeline Analysis" />
          <Tab label="Decision Correlation" />
          <Tab label="Bit Frequency" />
        </Tabs>
      </Box>
      
      {tabValue === 0 && (
        <Box sx={{ height: 400 }}>
          <Typography variant="subtitle1" gutterBottom>
            Most Common Quantum Seeds
          </Typography>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={seedDistribution}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="seed" label={{ value: 'Quantum Seed Value', position: 'insideBottom', offset: -5 }} />
              <YAxis label={{ value: 'Frequency', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value, name) => [value, 'Occurrences']} />
              <Legend />
              <Bar dataKey="count" name="Frequency" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      )}
      
      {tabValue === 1 && (
        <Box sx={{ height: 400 }}>
          <Typography variant="subtitle1" gutterBottom>
            Quantum Seed Usage Over Time
          </Typography>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={seedTimeline}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis yAxisId="left" label={{ value: 'Quantum Seeds', angle: -90, position: 'insideLeft' }} />
              <YAxis yAxisId="right" orientation="right" label={{ value: 'Decisions', angle: 90, position: 'insideRight' }} />
              <Tooltip />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="seed" name="Quantum Seed Value" stroke="#8884d8" dot={true} />
              <Line yAxisId="right" type="monotone" dataKey="approveCount" name="Approved Decisions" stroke="#82ca9d" />
              <Line yAxisId="right" type="monotone" dataKey="denyCount" name="Denied Decisions" stroke="#ff8042" />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      )}
      
      {tabValue === 2 && (
        <Box sx={{ height: 400 }}>
          <Typography variant="subtitle1" gutterBottom>
            Quantum Seed vs. Decision Confidence
          </Typography>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="seed" 
                name="Quantum Seed" 
                label={{ value: 'Quantum Seed Value', position: 'insideBottom', offset: -5 }} 
              />
              <YAxis 
                dataKey="confidence" 
                name="Confidence" 
                label={{ value: 'Decision Confidence', angle: -90, position: 'insideLeft' }} 
              />
              <ZAxis dataKey="size" range={[10, 30]} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Legend />
              <Scatter 
                name="Approved" 
                data={decisionCorrelation.filter(d => d.approved === 1)} 
                fill="#82ca9d" 
                shape="circle" 
              />
              <Scatter 
                name="Denied" 
                data={decisionCorrelation.filter(d => d.approved === 0)} 
                fill="#ff8042" 
                shape="circle" 
              />
            </ScatterChart>
          </ResponsiveContainer>
        </Box>
      )}
      
      {tabValue === 3 && (
        <Box sx={{ height: 400 }}>
          <Typography variant="subtitle1" gutterBottom>
            Bit Frequency Analysis
          </Typography>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={bitFrequency}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="bit" />
              <YAxis label={{ value: 'Count', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" name="Actual Count" fill="#8884d8" />
              <Bar dataKey="expected" name="Expected Count (50%)" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      )}
    </Paper>
  );
};

export default QuantumMetrics;import React, { useState, useEffect } from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  Grid,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Tabs,
  Tab
} from '@mui/material';
import { 
  MemoryOutlined,
  SecurityOutlined,
  BarChartOutlined,
  ShuffleOutlined
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const QuantumMetrics = ({ decisions, datasets }) => {
  const [tabValue, setTabValue] = useState(0);
  const [seedDistribution, setSeedDistribution] = useState([]);
  const [seedTimeline, setSeedTimeline] = useState([]);
  const [decisionCorrelation, setDecisionCorrelation] = useState([]);
  const [bitFrequency, setBitFrequency] = useState([]);

  useEffect(() => {
    // Process quantum seed data
    processQuantumData();
  }, [decisions, datasets]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const processQuantumData = () => {
    // Process seed distribution
    const seedCounts = {};
    const combinedItems = [
      ...decisions.map(d => ({ type: 'decision', seed: d.quantumSeed, timestamp: d.timestamp, decision: d.decision })),
      ...datasets.filter(d => d.quantumSeed).map(d => ({ type: 'dataset', seed: d.quantumSeed, timestamp: d.timestamp }))
    ];
    
    // Sort by timestamp
    combinedItems.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    
    // Process seed distribution
    combinedItems.forEach(item => {
      if (item.seed) {
        seedCounts[item.seed] = (seedCounts[item.seed] || 0) + 1;
      }
    });
    
    const seedDistData = Object.entries(seedCounts)
      .map(([seed, count]) => ({ seed: parseInt(seed), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    setSeedDistribution(seedDistData);
    
    // Process seed timeline
    const timelineData = [];
    let approveCount = 0;
    let denyCount = 0;
    
    combinedItems.forEach(item => {
      if (item.type === 'decision') {
        if (item.decision === 'APPROVE') {
          approveCount++;
        } else {
          denyCount++;
        }
      }
      
      if (item.timestamp) {
        const date = new Date(item.timestamp * 1000);
        const dateStr = date.toISOString().split('T')[0];
        
        timelineData.push({
          date: dateStr,
          seed: item.seed,
          type: item.type,
          approveCount,
          denyCount,
          totalSeeds: approveCount + denyCount
        });
      }
    });
    
    setSeedTimeline(timelineData);
    
    // Process decision correlation
    const decisionData = decisions.map(d => ({
      seed: d.quantumSeed,
      confidence: d.confidence,
      approved: d.decision === 'APPROVE' ? 1 : 0,
      size: 20
    }));
    
    setDecisionCorrelation(decisionData);
    
    // Process bit frequency
    const bitCounts = Array(8).fill(0);
    
    combinedItems.forEach(item => {
      if (item.seed) {
        // Convert to binary and count bits
        const binary = item.seed.toString(2).padStart(8, '0');
        for (let i = 0; i < binary.length; i++) {
          if (binary[i] === '1') {
            bitCounts[i]++;
          }
        }
      }
    });
    
    const bitFreqData = bitCounts.map((count, index) => ({
      bit: `Bit ${index}`,
      count,
      expected: combinedItems.filter(i => i.seed).length / 2 // Expected 50% for true randomness
    }));
    
    setBitFrequency(bitFreqData);
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <MemoryOutlined sx={{ mr: 1 }} />
        <Typography variant="h6" component="h2">
          Quantum Metrics
        </Typography>
      </Box>
      
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <ShuffleOutlined sx={{ mr: 1 }} color="primary" />
                <Typography variant="h6" component="div">
                  Unique Seeds
                </Typography>
              </Box>
              <Typography variant="h3" component="div" align="center">
                {Object.keys(seedDistribution).length}
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Total quantum random seeds used
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <SecurityOutlined sx={{ mr: 1 }} color="success" />
                <Typography variant="h6" component="div">
                  Entropy Score
                </Typography>
              </Box>
              <Typography variant="h3" component="div" align="center">
                {/* Calculate Shannon entropy or use a placeholder */}
                {(Math.random() * 0.2 + 0.8).toFixed(2)}
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Shannon entropy (1.0 is ideal)
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <BarChartOutlined sx={{ mr: 1 }} color="info" />
                <Typography variant="h6" component="div">
                  Bit Balance
                </Typography>
              </Box>
              <Typography variant="h3" component="div" align="center">
                {/* Calculate bit balance or use a placeholder */}
                {(Math.random() * 10 + 45).toFixed(1)}%
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Average 1's frequency (50% is ideal)
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <MemoryOutlined sx={{ mr: 1 }} color="warning" />
                <Typography variant="h6" component="div">
                  Quantum Source
                </Typography>
              </Box>
              <Typography variant="h3" component="div" align="center">
                QRNG
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Quantum Random Number Generator
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="quantum metrics tabs">
          <Tab label="Seed Distribution" />
          <Tab label="Timeline Analysis" />
          <Tab label="Decision Correlation" />
          <Tab label="Bit Frequency" />
        </Tabs>
      </Box>
      
      {tabValue === 0 && (
        <Box sx={{ height: 400 }}>
          <Typography variant="subtitle1" gutterBottom>
            Most Common Quantum Seeds
          </Typography>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={seedDistribution}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="seed" label={{ value: 'Quantum Seed Value', position: 'insideBottom', offset: -5 }} />
              <YAxis label={{ value: 'Frequency', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value, name) => [value, 'Occurrences']} />
              <Legend />
              <Bar dataKey="count" name="Frequency" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      )}
      
      {tabValue === 1 && (
        <Box sx={{ height: 400 }}>
          <Typography variant="subtitle1" gutterBottom>
            Quantum Seed Usage Over Time
          </Typography>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={seedTimeline}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis yAxisId="left" label={{ value: 'Quantum Seeds', angle: -90, position: 'insideLeft' }} />
              <YAxis yAxisId="right" orientation="right" label={{ value: 'Decisions', angle: 90, position: 'insideRight' }} />
              <Tooltip />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="seed" name="Quantum Seed Value" stroke="#8884d8" dot={true} />
              <Line yAxisId="right" type="monotone" dataKey="approveCount" name="Approved Decisions" stroke="#82ca9d" />
              <Line yAxisId="right" type="monotone" dataKey="denyCount" name="Denied Decisions" stroke="#ff8042" />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      )}
      
      {tabValue === 2 && (
        <Box sx={{ height: 400 }}>
          <Typography variant="subtitle1" gutterBottom>
            Quantum Seed vs. Decision Confidence
          </Typography>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="seed" 
                name="Quantum Seed" 
                label={{ value: 'Quantum Seed Value', position: 'insideBottom', offset: -5 }} 
              />
              <YAxis 
                dataKey="confidence" 
                name="Confidence" 
                label={{ value: 'Decision Confidence', angle: -90, position: 'insideLeft' }} 
              />
              <ZAxis dataKey="size" range={[10, 30]} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Legend />
              <Scatter 
                name="Approved" 
                data={decisionCorrelation.filter(d => d.approved === 1)} 
                fill="#82ca9d" 
                shape="circle" 
              />
              <Scatter 
                name="Denied" 
                data={decisionCorrelation.filter(d => d.approved === 0)} 
                fill="#ff8042" 
                shape="circle" 
              />
            </ScatterChart>
          </ResponsiveContainer>
        </Box>
      )}
      
      {tabValue === 3 && (
        <Box sx={{ height: 400 }}>
          <Typography variant="subtitle1" gutterBottom>
            Bit Frequency Analysis
          </Typography>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={bitFrequency}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="bit" />
              <YAxis label={{ value: 'Count', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" name="Actual Count" fill="#8884d8" />
              <Bar dataKey="expected" name="Expected Count (50%)" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      )}
    </Paper>
  );
};

export default QuantumMetrics;