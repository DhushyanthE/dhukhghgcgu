import React, { useState } from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Card,
  CardContent,
  Divider,
  Alert,
  Chip
} from '@mui/material';
import { 
  PsychologyOutlined,
  MemoryOutlined,
  CheckCircleOutline,
  CancelOutlined,
  ScienceOutlined
} from '@mui/icons-material';
import { simulateAGIDecision, getPromptTemplates } from '../services/api';

const WhatIfPanel = ({ datasets }) => {
  const [selectedDataset, setSelectedDataset] = useState('');
  const [requesterAddress, setRequesterAddress] = useState('');
  const [purpose, setPurpose] = useState('research');
  const [promptType, setPromptType] = useState('RISK_ASSESSMENT');
  const [customPrompt, setCustomPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [templates, setTemplates] = useState({
    RISK_ASSESSMENT: '',
    SUMMARIZATION: '',
    PIPELINE_SUGGESTION: ''
  });
  const [useCustomPrompt, setUseCustomPrompt] = useState(false);

  // Load prompt templates
  React.useEffect(() => {
    const loadTemplates = async () => {
      try {
        const templatesData = await getPromptTemplates();
        setTemplates(templatesData);
        
        // Set default prompt
        if (templatesData.RISK_ASSESSMENT) {
          setCustomPrompt(templatesData.RISK_ASSESSMENT.template);
        }
      } catch (error) {
        console.error('Error loading templates:', error);
      }
    };
    
    loadTemplates();
  }, []);

  const handleDatasetChange = (event) => {
    setSelectedDataset(event.target.value);
  };

  const handlePromptTypeChange = (event) => {
    const type = event.target.value;
    setPromptType(type);
    
    // Update custom prompt with template
    if (templates[type]) {
      setCustomPrompt(templates[type].template);
    }
  };

  const handleSubmit = async () => {
    if (!selectedDataset) {
      setError('Please select a dataset');
      return;
    }
    
    if (!requesterAddress) {
      setError('Please enter a requester address');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const dataset = datasets.find(d => d.id === selectedDataset);
      
      const promptToUse = useCustomPrompt 
        ? customPrompt 
        : templates[promptType]?.template || '';
      
      const response = await simulateAGIDecision({
        dataId: selectedDataset,
        requester: requesterAddress,
        purpose,
        promptType,
        customPrompt: useCustomPrompt ? promptToUse : null,
        metadata: dataset.metadata
      });
      
      setResult(response);
    } catch (error) {
      console.error('Error simulating AGI decision:', error);
      setError('Failed to simulate AGI decision. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDecisionChip = (decision) => {
    if (!decision) return null;
    
    if (decision.toLowerCase().includes('approve')) {
      return <Chip icon={<CheckCircleOutline />} label="Approve" color="success" />;
    } else {
      return <Chip icon={<CancelOutlined />} label="Deny" color="error" />;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <PsychologyOutlined sx={{ mr: 1 }} />
        <Typography variant="h6" component="h2">
          What-If AGI Analysis
        </Typography>
      </Box>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Simulation Parameters
            </Typography>
            
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel id="dataset-select-label">Dataset</InputLabel>
              <Select
                labelId="dataset-select-label"
                value={selectedDataset}
                label="Dataset"
                onChange={handleDatasetChange}
              >
                {datasets.map(dataset => {
                  const metadata = typeof dataset.metadata === 'string' 
                    ? JSON.parse(dataset.metadata) 
                    : dataset.metadata;
                  
                  const name = metadata.name || metadata.title || `Dataset #${dataset.id}`;
                  
                  return (
                    <MenuItem key={dataset.id} value={dataset.id}>
                      {name}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
            
            <TextField
              label="Requester Address"
              variant="outlined"
              fullWidth
              value={requesterAddress}
              onChange={(e) => setRequesterAddress(e.target.value)}
              sx={{ mb: 2 }}
              placeholder="0x..."
            />
            
            <TextField
              label="Purpose"
              variant="outlined"
              fullWidth
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              sx={{ mb: 2 }}
            />
            
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel id="prompt-type-select-label">Prompt Type</InputLabel>
              <Select
                labelId="prompt-type-select-label"
                value={promptType}
                label="Prompt Type"
                onChange={handlePromptTypeChange}
              >
                <MenuItem value="RISK_ASSESSMENT">Risk Assessment</MenuItem>
                <MenuItem value="SUMMARIZATION">Summarization</MenuItem>
                <MenuItem value="PIPELINE_SUGGESTION">Pipeline Suggestion</MenuItem>
              </Select>
            </FormControl>
            
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Button
                variant={useCustomPrompt ? "contained" : "outlined"}
                color="primary"
                onClick={() => setUseCustomPrompt(true)}
                sx={{ mr: 1 }}
              >
                Custom Prompt
              </Button>
              <Button
                variant={!useCustomPrompt ? "contained" : "outlined"}
                color="primary"
                onClick={() => setUseCustomPrompt(false)}
              >
                Use Template
              </Button>
            </Box>
            
            <TextField
              label="Prompt Template"
              variant="outlined"
              fullWidth
              multiline
              rows={6}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              disabled={!useCustomPrompt}
              sx={{ mb: 2 }}
            />
            
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleSubmit}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <ScienceOutlined />}
            >
              {loading ? 'Simulating...' : 'Simulate AGI Decision'}
            </Button>
          </Box>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle1" gutterBottom>
            Simulation Results
          </Typography>
          
          {result ? (
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" component="div">
                    AGI Decision
                  </Typography>
                  {getDecisionChip(result.decision)}
                </Box>
                
                <Divider sx={{ mb: 2 }} />
                
                <Typography variant="subtitle2" gutterBottom>
                  Reasoning:
                </Typography>
                <Paper variant="outlined" sx={{ p: 2, mb: 2, bgcolor: 'background.paper', maxHeight: 300, overflow: 'auto' }}>
                  <Typography variant="body2" style={{ whiteSpace: 'pre-line' }}>
                    {result.reasoning}
                  </Typography>
                </Paper>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <MemoryOutlined sx={{ mr: 1 }} color="primary" />
                  <Typography variant="body2">
                    Quantum Seed: {result.quantumSeed}
                  </Typography>
                </Box>
                
                <Typography variant="body2" color="text.secondary">
                  Confidence: {Math.round(result.confidence * 100)}%
                </Typography>
                
                <Typography variant="body2" color="text.secondary">
                  Processing Time: {result.processingTime}ms
                </Typography>
              </CardContent>
            </Card>
          ) : (
            <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
              <PsychologyOutlined sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">
                Run a simulation to see AGI decision results here.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                You can experiment with different datasets, requesters, and prompt templates.
              </Typography>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Paper>
  );
};

export default WhatIfPanel;import React, { useState } from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Card,
  CardContent,
  Divider,
  Alert,
  Chip
} from '@mui/material';
import { 
  PsychologyOutlined,
  MemoryOutlined,
  CheckCircleOutline,
  CancelOutlined,
  ScienceOutlined
} from '@mui/icons-material';
import { simulateAGIDecision, getPromptTemplates } from '../services/api';

const WhatIfPanel = ({ datasets }) => {
  const [selectedDataset, setSelectedDataset] = useState('');
  const [requesterAddress, setRequesterAddress] = useState('');
  const [purpose, setPurpose] = useState('research');
  const [promptType, setPromptType] = useState('RISK_ASSESSMENT');
  const [customPrompt, setCustomPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [templates, setTemplates] = useState({
    RISK_ASSESSMENT: '',
    SUMMARIZATION: '',
    PIPELINE_SUGGESTION: ''
  });
  const [useCustomPrompt, setUseCustomPrompt] = useState(false);

  // Load prompt templates
  React.useEffect(() => {
    const loadTemplates = async () => {
      try {
        const templatesData = await getPromptTemplates();
        setTemplates(templatesData);
        
        // Set default prompt
        if (templatesData.RISK_ASSESSMENT) {
          setCustomPrompt(templatesData.RISK_ASSESSMENT.template);
        }
      } catch (error) {
        console.error('Error loading templates:', error);
      }
    };
    
    loadTemplates();
  }, []);

  const handleDatasetChange = (event) => {
    setSelectedDataset(event.target.value);
  };

  const handlePromptTypeChange = (event) => {
    const type = event.target.value;
    setPromptType(type);
    
    // Update custom prompt with template
    if (templates[type]) {
      setCustomPrompt(templates[type].template);
    }
  };

  const handleSubmit = async () => {
    if (!selectedDataset) {
      setError('Please select a dataset');
      return;
    }
    
    if (!requesterAddress) {
      setError('Please enter a requester address');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const dataset = datasets.find(d => d.id === selectedDataset);
      
      const promptToUse = useCustomPrompt 
        ? customPrompt 
        : templates[promptType]?.template || '';
      
      const response = await simulateAGIDecision({
        dataId: selectedDataset,
        requester: requesterAddress,
        purpose,
        promptType,
        customPrompt: useCustomPrompt ? promptToUse : null,
        metadata: dataset.metadata
      });
      
      setResult(response);
    } catch (error) {
      console.error('Error simulating AGI decision:', error);
      setError('Failed to simulate AGI decision. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDecisionChip = (decision) => {
    if (!decision) return null;
    
    if (decision.toLowerCase().includes('approve')) {
      return <Chip icon={<CheckCircleOutline />} label="Approve" color="success" />;
    } else {
      return <Chip icon={<CancelOutlined />} label="Deny" color="error" />;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <PsychologyOutlined sx={{ mr: 1 }} />
        <Typography variant="h6" component="h2">
          What-If AGI Analysis
        </Typography>
      </Box>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Simulation Parameters
            </Typography>
            
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel id="dataset-select-label">Dataset</InputLabel>
              <Select
                labelId="dataset-select-label"
                value={selectedDataset}
                label="Dataset"
                onChange={handleDatasetChange}
              >
                {datasets.map(dataset => {
                  const metadata = typeof dataset.metadata === 'string' 
                    ? JSON.parse(dataset.metadata) 
                    : dataset.metadata;
                  
                  const name = metadata.name || metadata.title || `Dataset #${dataset.id}`;
                  
                  return (
                    <MenuItem key={dataset.id} value={dataset.id}>
                      {name}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
            
            <TextField
              label="Requester Address"
              variant="outlined"
              fullWidth
              value={requesterAddress}
              onChange={(e) => setRequesterAddress(e.target.value)}
              sx={{ mb: 2 }}
              placeholder="0x..."
            />
            
            <TextField
              label="Purpose"
              variant="outlined"
              fullWidth
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              sx={{ mb: 2 }}
            />
            
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel id="prompt-type-select-label">Prompt Type</InputLabel>
              <Select
                labelId="prompt-type-select-label"
                value={promptType}
                label="Prompt Type"
                onChange={handlePromptTypeChange}
              >
                <MenuItem value="RISK_ASSESSMENT">Risk Assessment</MenuItem>
                <MenuItem value="SUMMARIZATION">Summarization</MenuItem>
                <MenuItem value="PIPELINE_SUGGESTION">Pipeline Suggestion</MenuItem>
              </Select>
            </FormControl>
            
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Button
                variant={useCustomPrompt ? "contained" : "outlined"}
                color="primary"
                onClick={() => setUseCustomPrompt(true)}
                sx={{ mr: 1 }}
              >
                Custom Prompt
              </Button>
              <Button
                variant={!useCustomPrompt ? "contained" : "outlined"}
                color="primary"
                onClick={() => setUseCustomPrompt(false)}
              >
                Use Template
              </Button>
            </Box>
            
            <TextField
              label="Prompt Template"
              variant="outlined"
              fullWidth
              multiline
              rows={6}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              disabled={!useCustomPrompt}
              sx={{ mb: 2 }}
            />
            
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleSubmit}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <ScienceOutlined />}
            >
              {loading ? 'Simulating...' : 'Simulate AGI Decision'}
            </Button>
          </Box>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle1" gutterBottom>
            Simulation Results
          </Typography>
          
          {result ? (
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" component="div">
                    AGI Decision
                  </Typography>
                  {getDecisionChip(result.decision)}
                </Box>
                
                <Divider sx={{ mb: 2 }} />
                
                <Typography variant="subtitle2" gutterBottom>
                  Reasoning:
                </Typography>
                <Paper variant="outlined" sx={{ p: 2, mb: 2, bgcolor: 'background.paper', maxHeight: 300, overflow: 'auto' }}>
                  <Typography variant="body2" style={{ whiteSpace: 'pre-line' }}>
                    {result.reasoning}
                  </Typography>
                </Paper>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <MemoryOutlined sx={{ mr: 1 }} color="primary" />
                  <Typography variant="body2">
                    Quantum Seed: {result.quantumSeed}
                  </Typography>
                </Box>
                
                <Typography variant="body2" color="text.secondary">
                  Confidence: {Math.round(result.confidence * 100)}%
                </Typography>
                
                <Typography variant="body2" color="text.secondary">
                  Processing Time: {result.processingTime}ms
                </Typography>
              </CardContent>
            </Card>
          ) : (
            <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
              <PsychologyOutlined sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">
                Run a simulation to see AGI decision results here.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                You can experiment with different datasets, requesters, and prompt templates.
              </Typography>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Paper>
  );
};

export default WhatIfPanel;