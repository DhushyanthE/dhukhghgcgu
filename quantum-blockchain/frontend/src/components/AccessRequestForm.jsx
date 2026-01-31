import React, { useState } from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Divider
} from '@mui/material';
import { 
  LockOpenOutlined,
  DescriptionOutlined
} from '@mui/icons-material';
import { ethers } from 'ethers';
import { requestAccess } from '../services/api';

const AccessRequestForm = ({ datasets, socket }) => {
  const [selectedDataset, setSelectedDataset] = useState('');
  const [purpose, setPurpose] = useState('');
  const [did, setDid] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [signature, setSignature] = useState('');

  const handleDatasetChange = (event) => {
    setSelectedDataset(event.target.value);
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        // Request account access
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        // Set DID (for simplicity, using Ethereum address as DID)
        setDid(`did:ethr:${accounts[0]}`);
        
        // Create signature
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        
        const message = `Request access to genomic data ID: ${selectedDataset} for purpose: ${purpose || 'research'}`;
        const sig = await signer.signMessage(message);
        
        setSignature(sig);
      } catch (error) {
        console.error('Error connecting wallet:', error);
        setError('Failed to connect wallet. Please try again.');
      }
    } else {
      setError('Ethereum wallet not detected. Please install MetaMask or another Web3 wallet.');
    }
  };

  const handleSubmit = async () => {
    if (!selectedDataset) {
      setError('Please select a dataset');
      return;
    }
    
    if (!did || !signature) {
      setError('Please connect your wallet to sign the request');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await requestAccess({
        dataId: selectedDataset,
        did,
        signature,
        purpose: purpose || 'research'
      });
      
      setSuccess(response);
      
      // Reset form
      setPurpose('');
      setSignature('');
      
      // Keep DID for convenience
    } catch (error) {
      console.error('Error requesting access:', error);
      setError('Failed to request access. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedDataset('');
    setPurpose('');
    setError(null);
    setSuccess(null);
    // Keep DID for convenience
  };

  // Get dataset name from ID
  const getDatasetName = (dataId) => {
    const dataset = datasets.find(d => d.id === dataId);
    if (!dataset) return `Dataset #${dataId}`;
    
    const metadata = typeof dataset.metadata === 'string' 
      ? JSON.parse(dataset.metadata) 
      : dataset.metadata;
    
    return metadata.name || metadata.title || `Dataset #${dataId}`;
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" component="h2" gutterBottom>
        Request Dataset Access
      </Typography>
      
      {success ? (
        <Box>
          <Alert severity="success" sx={{ mb: 3 }}>
            Access request submitted successfully!
          </Alert>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Dataset
            </Typography>
            <Typography variant="body2">
              {getDatasetName(success.dataId)}
            </Typography>
          </Box>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Request ID
            </Typography>
            <Typography variant="body2">
              {success.reqId || 'Pending'}
            </Typography>
          </Box>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Status
            </Typography>
            <Typography variant="body2">
              {success.status || 'Pending'}
            </Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mt: 3, mb: 2 }}>
            Your request is being processed. The AGI will evaluate your request and you will be notified when a decision is made.
          </Typography>
          
          <Button
            variant="contained"
            onClick={handleReset}
            fullWidth
          >
            Request Another Dataset
          </Button>
        </Box>
      ) : (
        <Box>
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
            label="Purpose of Access"
            variant="outlined"
            fullWidth
            multiline
            rows={3}
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="Describe why you need access to this genomic data..."
            sx={{ mb: 2 }}
          />
          
          <Divider sx={{ my: 2 }} />
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              AGI Evaluation Process
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your request will be evaluated by our AGI system, which will assess:
            </Typography>
            <ul style={{ color: 'rgba(0, 0, 0, 0.6)', marginTop: 8 }}>
              <li>Legitimacy of your research purpose</li>
              <li>Privacy implications of data access</li>
              <li>Compliance with genomic data regulations</li>
              <li>Potential for re-identification risks</li>
            </ul>
          </Box>
          
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {!did ? (
              <Button
                variant="contained"
                onClick={connectWallet}
                disabled={loading || !selectedDataset}
                startIcon={<LockOpenOutlined />}
                fullWidth
              >
                Connect Wallet to Sign
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading || !selectedDataset}
                startIcon={loading ? <CircularProgress size={20} /> : <DescriptionOutlined />}
                fullWidth
              >
                {loading ? 'Submitting Request...' : 'Submit Access Request'}
              </Button>
            )}
          </Box>
          
          {did && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Connected with DID: {did}
              </Typography>
            </Box>
          )}
        </Box>
      )}
    </Paper>
  );
};

export default AccessRequestForm;import React, { useState } from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Divider
} from '@mui/material';
import { 
  LockOpenOutlined,
  DescriptionOutlined
} from '@mui/icons-material';
import { ethers } from 'ethers';
import { requestAccess } from '../services/api';

const AccessRequestForm = ({ datasets, socket }) => {
  const [selectedDataset, setSelectedDataset] = useState('');
  const [purpose, setPurpose] = useState('');
  const [did, setDid] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [signature, setSignature] = useState('');

  const handleDatasetChange = (event) => {
    setSelectedDataset(event.target.value);
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        // Request account access
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        // Set DID (for simplicity, using Ethereum address as DID)
        setDid(`did:ethr:${accounts[0]}`);
        
        // Create signature
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        
        const message = `Request access to genomic data ID: ${selectedDataset} for purpose: ${purpose || 'research'}`;
        const sig = await signer.signMessage(message);
        
        setSignature(sig);
      } catch (error) {
        console.error('Error connecting wallet:', error);
        setError('Failed to connect wallet. Please try again.');
      }
    } else {
      setError('Ethereum wallet not detected. Please install MetaMask or another Web3 wallet.');
    }
  };

  const handleSubmit = async () => {
    if (!selectedDataset) {
      setError('Please select a dataset');
      return;
    }
    
    if (!did || !signature) {
      setError('Please connect your wallet to sign the request');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await requestAccess({
        dataId: selectedDataset,
        did,
        signature,
        purpose: purpose || 'research'
      });
      
      setSuccess(response);
      
      // Reset form
      setPurpose('');
      setSignature('');
      
      // Keep DID for convenience
    } catch (error) {
      console.error('Error requesting access:', error);
      setError('Failed to request access. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedDataset('');
    setPurpose('');
    setError(null);
    setSuccess(null);
    // Keep DID for convenience
  };

  // Get dataset name from ID
  const getDatasetName = (dataId) => {
    const dataset = datasets.find(d => d.id === dataId);
    if (!dataset) return `Dataset #${dataId}`;
    
    const metadata = typeof dataset.metadata === 'string' 
      ? JSON.parse(dataset.metadata) 
      : dataset.metadata;
    
    return metadata.name || metadata.title || `Dataset #${dataId}`;
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" component="h2" gutterBottom>
        Request Dataset Access
      </Typography>
      
      {success ? (
        <Box>
          <Alert severity="success" sx={{ mb: 3 }}>
            Access request submitted successfully!
          </Alert>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Dataset
            </Typography>
            <Typography variant="body2">
              {getDatasetName(success.dataId)}
            </Typography>
          </Box>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Request ID
            </Typography>
            <Typography variant="body2">
              {success.reqId || 'Pending'}
            </Typography>
          </Box>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Status
            </Typography>
            <Typography variant="body2">
              {success.status || 'Pending'}
            </Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mt: 3, mb: 2 }}>
            Your request is being processed. The AGI will evaluate your request and you will be notified when a decision is made.
          </Typography>
          
          <Button
            variant="contained"
            onClick={handleReset}
            fullWidth
          >
            Request Another Dataset
          </Button>
        </Box>
      ) : (
        <Box>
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
            label="Purpose of Access"
            variant="outlined"
            fullWidth
            multiline
            rows={3}
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="Describe why you need access to this genomic data..."
            sx={{ mb: 2 }}
          />
          
          <Divider sx={{ my: 2 }} />
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              AGI Evaluation Process
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your request will be evaluated by our AGI system, which will assess:
            </Typography>
            <ul style={{ color: 'rgba(0, 0, 0, 0.6)', marginTop: 8 }}>
              <li>Legitimacy of your research purpose</li>
              <li>Privacy implications of data access</li>
              <li>Compliance with genomic data regulations</li>
              <li>Potential for re-identification risks</li>
            </ul>
          </Box>
          
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {!did ? (
              <Button
                variant="contained"
                onClick={connectWallet}
                disabled={loading || !selectedDataset}
                startIcon={<LockOpenOutlined />}
                fullWidth
              >
                Connect Wallet to Sign
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading || !selectedDataset}
                startIcon={loading ? <CircularProgress size={20} /> : <DescriptionOutlined />}
                fullWidth
              >
                {loading ? 'Submitting Request...' : 'Submit Access Request'}
              </Button>
            )}
          </Box>
          
          {did && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Connected with DID: {did}
              </Typography>
            </Box>
          )}
        </Box>
      )}
    </Paper>
  );
};

export default AccessRequestForm;