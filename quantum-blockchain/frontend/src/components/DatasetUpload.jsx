import React, { useState } from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  TextField,
  Button,
  FormControlLabel,
  Switch,
  CircularProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
  InputAdornment,
  Divider
} from '@mui/material';
import { 
  CloudUploadOutlined,
  LockOutlined,
  LockOpenOutlined,
  AttachMoneyOutlined
} from '@mui/icons-material';
import { ethers } from 'ethers';
import { uploadDataset } from '../services/api';

const DatasetUpload = ({ socket }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [file, setFile] = useState(null);
  const [metadata, setMetadata] = useState({
    name: '',
    description: '',
    species: '',
    dataType: '',
    sampleCount: '',
    license: 'CC BY-NC-SA'
  });
  const [price, setPrice] = useState('0.01');
  const [encrypt, setEncrypt] = useState(true);
  const [did, setDid] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [signature, setSignature] = useState('');

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    setFile(selectedFile);
  };

  const handleMetadataChange = (field) => (event) => {
    setMetadata({
      ...metadata,
      [field]: event.target.value
    });
  };

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleReset = () => {
    setActiveStep(0);
    setFile(null);
    setMetadata({
      name: '',
      description: '',
      species: '',
      dataType: '',
      sampleCount: '',
      license: 'CC BY-NC-SA'
    });
    setPrice('0.01');
    setEncrypt(true);
    setDid('');
    setSignature('');
    setError(null);
    setSuccess(null);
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
        
        const message = `Register genomic data with metadata: ${JSON.stringify(metadata)}`;
        const sig = await signer.signMessage(message);
        
        setSignature(sig);
        
        handleNext();
      } catch (error) {
        console.error('Error connecting wallet:', error);
        setError('Failed to connect wallet. Please try again.');
      }
    } else {
      setError('Ethereum wallet not detected. Please install MetaMask or another Web3 wallet.');
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }
    
    if (!did || !signature) {
      setError('Please connect your wallet to sign the transaction');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('did', did);
      formData.append('signature', signature);
      formData.append('metadata', JSON.stringify(metadata));
      formData.append('price', ethers.utils.parseEther(price).toString());
      formData.append('encrypt', encrypt.toString());
      
      const response = await uploadDataset(formData);
      
      setSuccess({
        ipfsHash: response.ipfsHash,
        merkleRoot: response.merkleRoot,
        encryptionKey: response.encryptionKey
      });
      
      handleNext();
    } catch (error) {
      console.error('Error uploading dataset:', error);
      setError('Failed to upload dataset. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = ['Select File', 'Add Metadata', 'Set Price & Privacy', 'Sign & Upload'];

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" component="h2" gutterBottom>
        Upload Genomic Dataset
      </Typography>
      
      <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      
      {activeStep === 0 && (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Select Genomic Data File
          </Typography>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3 }}>
            <CloudUploadOutlined sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
            
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Supported formats: FASTA, FASTQ, SAM, BAM, VCF
            </Typography>
            
            <Button
              variant="contained"
              component="label"
              sx={{ mt: 2 }}
            >
              Select File
              <input
                type="file"
                hidden
                onChange={handleFileChange}
                accept=".fasta,.fastq,.sam,.bam,.vcf"
              />
            </Button>
            
            {file && (
              <Typography variant="body2" sx={{ mt: 2 }}>
                Selected: {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
              </Typography>
            )}
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={!file}
            >
              Next
            </Button>
          </Box>
        </Box>
      )}
      
      {activeStep === 1 && (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Dataset Metadata
          </Typography>
          
          <TextField
            label="Dataset Name"
            variant="outlined"
            fullWidth
            value={metadata.name}
            onChange={handleMetadataChange('name')}
            sx={{ mb: 2 }}
            required
          />
          
          <TextField
            label="Description"
            variant="outlined"
            fullWidth
            multiline
            rows={3}
            value={metadata.description}
            onChange={handleMetadataChange('description')}
            sx={{ mb: 2 }}
          />
          
          <TextField
            label="Species"
            variant="outlined"
            fullWidth
            value={metadata.species}
            onChange={handleMetadataChange('species')}
            sx={{ mb: 2 }}
            placeholder="e.g., Homo sapiens"
          />
          
          <TextField
            label="Data Type"
            variant="outlined"
            fullWidth
            value={metadata.dataType}
            onChange={handleMetadataChange('dataType')}
            sx={{ mb: 2 }}
            placeholder="e.g., Whole Genome Sequencing"
          />
          
          <TextField
            label="Sample Count"
            variant="outlined"
            fullWidth
            type="number"
            value={metadata.sampleCount}
            onChange={handleMetadataChange('sampleCount')}
            sx={{ mb: 2 }}
          />
          
          <TextField
            label="License"
            variant="outlined"
            fullWidth
            value={metadata.license}
            onChange={handleMetadataChange('license')}
            sx={{ mb: 2 }}
          />
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
            <Button onClick={handleBack}>
              Back
            </Button>
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={!metadata.name}
            >
              Next
            </Button>
          </Box>
        </Box>
      )}
      
      {activeStep === 2 && (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Price & Privacy Settings
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              Set Access Price
            </Typography>
            
            <TextField
              label="Price in ETH"
              variant="outlined"
              fullWidth
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AttachMoneyOutlined />
                  </InputAdornment>
                ),
                inputProps: { min: 0, step: 0.001 }
              }}
            />
          </Box>
          
          <Divider sx={{ my: 2 }} />
          
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Privacy Settings
            </Typography>
            
            <FormControlLabel
              control={
                <Switch
                  checked={encrypt}
                  onChange={(e) => setEncrypt(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {encrypt ? <LockOutlined sx={{ mr: 1 }} /> : <LockOpenOutlined sx={{ mr: 1 }} />}
                  <Typography variant="body2">
                    {encrypt ? 'Encrypt data (recommended)' : 'Store unencrypted'}
                  </Typography>
                </Box>
              }
            />
            
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, ml: 4 }}>
              {encrypt 
                ? 'Data will be encrypted before uploading to IPFS. Access keys will be managed by the blockchain.'
                : 'Warning: Unencrypted data will be publicly accessible on IPFS.'}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button onClick={handleBack}>
              Back
            </Button>
            <Button
              variant="contained"
              onClick={handleNext}
            >
              Next
            </Button>
          </Box>
        </Box>
      )}
      
      {activeStep === 3 && (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Sign & Upload
          </Typography>
          
          <Alert severity="info" sx={{ mb: 2 }}>
            Please connect your wallet to sign the transaction and upload your dataset.
          </Alert>
          
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button onClick={handleBack}>
              Back
            </Button>
            
            {!did ? (
              <Button
                variant="contained"
                onClick={connectWallet}
                disabled={loading}
              >
                Connect Wallet
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : null}
              >
                {loading ? 'Uploading...' : 'Upload Dataset'}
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
      
      {activeStep === 4 && (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Upload Complete
          </Typography>
          
          <Alert severity="success" sx={{ mb: 3 }}>
            Your genomic dataset has been successfully uploaded!
          </Alert>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              IPFS Hash
            </Typography>
            <TextField
              variant="outlined"
              fullWidth
              value={success?.ipfsHash || ''}
              InputProps={{
                readOnly: true,
              }}
              size="small"
            />
          </Box>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Merkle Root
            </Typography>
            <TextField
              variant="outlined"
              fullWidth
              value={success?.merkleRoot || ''}
              InputProps={{
                readOnly: true,
              }}
              size="small"
            />
          </Box>
          
          {success?.encryptionKey && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Encryption Key (Save this securely!)
              </Typography>
              <TextField
                variant="outlined"
                fullWidth
                value={success.encryptionKey}
                InputProps={{
                  readOnly: true,
                }}
                size="small"
              />
              <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                Important: Save this key securely. It will not be shown again.
              </Typography>
            </Box>
          )}
          
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <Button
              variant="contained"
              onClick={handleReset}
            >
              Upload Another Dataset
            </Button>
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default DatasetUpload;import React, { useState } from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  TextField,
  Button,
  FormControlLabel,
  Switch,
  CircularProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
  InputAdornment,
  Divider
} from '@mui/material';
import { 
  CloudUploadOutlined,
  LockOutlined,
  LockOpenOutlined,
  AttachMoneyOutlined
} from '@mui/icons-material';
import { ethers } from 'ethers';
import { uploadDataset } from '../services/api';

const DatasetUpload = ({ socket }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [file, setFile] = useState(null);
  const [metadata, setMetadata] = useState({
    name: '',
    description: '',
    species: '',
    dataType: '',
    sampleCount: '',
    license: 'CC BY-NC-SA'
  });
  const [price, setPrice] = useState('0.01');
  const [encrypt, setEncrypt] = useState(true);
  const [did, setDid] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [signature, setSignature] = useState('');

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    setFile(selectedFile);
  };

  const handleMetadataChange = (field) => (event) => {
    setMetadata({
      ...metadata,
      [field]: event.target.value
    });
  };

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleReset = () => {
    setActiveStep(0);
    setFile(null);
    setMetadata({
      name: '',
      description: '',
      species: '',
      dataType: '',
      sampleCount: '',
      license: 'CC BY-NC-SA'
    });
    setPrice('0.01');
    setEncrypt(true);
    setDid('');
    setSignature('');
    setError(null);
    setSuccess(null);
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
        
        const message = `Register genomic data with metadata: ${JSON.stringify(metadata)}`;
        const sig = await signer.signMessage(message);
        
        setSignature(sig);
        
        handleNext();
      } catch (error) {
        console.error('Error connecting wallet:', error);
        setError('Failed to connect wallet. Please try again.');
      }
    } else {
      setError('Ethereum wallet not detected. Please install MetaMask or another Web3 wallet.');
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }
    
    if (!did || !signature) {
      setError('Please connect your wallet to sign the transaction');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('did', did);
      formData.append('signature', signature);
      formData.append('metadata', JSON.stringify(metadata));
      formData.append('price', ethers.utils.parseEther(price).toString());
      formData.append('encrypt', encrypt.toString());
      
      const response = await uploadDataset(formData);
      
      setSuccess({
        ipfsHash: response.ipfsHash,
        merkleRoot: response.merkleRoot,
        encryptionKey: response.encryptionKey
      });
      
      handleNext();
    } catch (error) {
      console.error('Error uploading dataset:', error);
      setError('Failed to upload dataset. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = ['Select File', 'Add Metadata', 'Set Price & Privacy', 'Sign & Upload'];

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" component="h2" gutterBottom>
        Upload Genomic Dataset
      </Typography>
      
      <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      
      {activeStep === 0 && (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Select Genomic Data File
          </Typography>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3 }}>
            <CloudUploadOutlined sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
            
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Supported formats: FASTA, FASTQ, SAM, BAM, VCF
            </Typography>
            
            <Button
              variant="contained"
              component="label"
              sx={{ mt: 2 }}
            >
              Select File
              <input
                type="file"
                hidden
                onChange={handleFileChange}
                accept=".fasta,.fastq,.sam,.bam,.vcf"
              />
            </Button>
            
            {file && (
              <Typography variant="body2" sx={{ mt: 2 }}>
                Selected: {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
              </Typography>
            )}
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={!file}
            >
              Next
            </Button>
          </Box>
        </Box>
      )}
      
      {activeStep === 1 && (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Dataset Metadata
          </Typography>
          
          <TextField
            label="Dataset Name"
            variant="outlined"
            fullWidth
            value={metadata.name}
            onChange={handleMetadataChange('name')}
            sx={{ mb: 2 }}
            required
          />
          
          <TextField
            label="Description"
            variant="outlined"
            fullWidth
            multiline
            rows={3}
            value={metadata.description}
            onChange={handleMetadataChange('description')}
            sx={{ mb: 2 }}
          />
          
          <TextField
            label="Species"
            variant="outlined"
            fullWidth
            value={metadata.species}
            onChange={handleMetadataChange('species')}
            sx={{ mb: 2 }}
            placeholder="e.g., Homo sapiens"
          />
          
          <TextField
            label="Data Type"
            variant="outlined"
            fullWidth
            value={metadata.dataType}
            onChange={handleMetadataChange('dataType')}
            sx={{ mb: 2 }}
            placeholder="e.g., Whole Genome Sequencing"
          />
          
          <TextField
            label="Sample Count"
            variant="outlined"
            fullWidth
            type="number"
            value={metadata.sampleCount}
            onChange={handleMetadataChange('sampleCount')}
            sx={{ mb: 2 }}
          />
          
          <TextField
            label="License"
            variant="outlined"
            fullWidth
            value={metadata.license}
            onChange={handleMetadataChange('license')}
            sx={{ mb: 2 }}
          />
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
            <Button onClick={handleBack}>
              Back
            </Button>
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={!metadata.name}
            >
              Next
            </Button>
          </Box>
        </Box>
      )}
      
      {activeStep === 2 && (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Price & Privacy Settings
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              Set Access Price
            </Typography>
            
            <TextField
              label="Price in ETH"
              variant="outlined"
              fullWidth
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AttachMoneyOutlined />
                  </InputAdornment>
                ),
                inputProps: { min: 0, step: 0.001 }
              }}
            />
          </Box>
          
          <Divider sx={{ my: 2 }} />
          
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Privacy Settings
            </Typography>
            
            <FormControlLabel
              control={
                <Switch
                  checked={encrypt}
                  onChange={(e) => setEncrypt(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {encrypt ? <LockOutlined sx={{ mr: 1 }} /> : <LockOpenOutlined sx={{ mr: 1 }} />}
                  <Typography variant="body2">
                    {encrypt ? 'Encrypt data (recommended)' : 'Store unencrypted'}
                  </Typography>
                </Box>
              }
            />
            
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, ml: 4 }}>
              {encrypt 
                ? 'Data will be encrypted before uploading to IPFS. Access keys will be managed by the blockchain.'
                : 'Warning: Unencrypted data will be publicly accessible on IPFS.'}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button onClick={handleBack}>
              Back
            </Button>
            <Button
              variant="contained"
              onClick={handleNext}
            >
              Next
            </Button>
          </Box>
        </Box>
      )}
      
      {activeStep === 3 && (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Sign & Upload
          </Typography>
          
          <Alert severity="info" sx={{ mb: 2 }}>
            Please connect your wallet to sign the transaction and upload your dataset.
          </Alert>
          
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button onClick={handleBack}>
              Back
            </Button>
            
            {!did ? (
              <Button
                variant="contained"
                onClick={connectWallet}
                disabled={loading}
              >
                Connect Wallet
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : null}
              >
                {loading ? 'Uploading...' : 'Upload Dataset'}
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
      
      {activeStep === 4 && (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Upload Complete
          </Typography>
          
          <Alert severity="success" sx={{ mb: 3 }}>
            Your genomic dataset has been successfully uploaded!
          </Alert>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              IPFS Hash
            </Typography>
            <TextField
              variant="outlined"
              fullWidth
              value={success?.ipfsHash || ''}
              InputProps={{
                readOnly: true,
              }}
              size="small"
            />
          </Box>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Merkle Root
            </Typography>
            <TextField
              variant="outlined"
              fullWidth
              value={success?.merkleRoot || ''}
              InputProps={{
                readOnly: true,
              }}
              size="small"
            />
          </Box>
          
          {success?.encryptionKey && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Encryption Key (Save this securely!)
              </Typography>
              <TextField
                variant="outlined"
                fullWidth
                value={success.encryptionKey}
                InputProps={{
                  readOnly: true,
                }}
                size="small"
              />
              <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                Important: Save this key securely. It will not be shown again.
              </Typography>
            </Box>
          )}
          
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <Button
              variant="contained"
              onClick={handleReset}
            >
              Upload Another Dataset
            </Button>
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default DatasetUpload;