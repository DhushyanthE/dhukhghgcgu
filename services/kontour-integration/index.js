/**
 * Kontour Coin Platform Integration Service
 * 
 * This service orchestrates workflows between:
 * - Dashboard
 * - Blockchain Network
 * - Kontour Coin
 * - Quantum Computing
 * - AGI Workflow
 * - Genomic Sequencing
 */

const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');
const axios = require('axios');
const winston = require('winston');

// Load environment variables
require('dotenv').config();

// Initialize Express
const app = express();
app.use(cors());
app.use(express.json());

// Configure logging
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'integration-service.log' })
  ]
});

// Initialize blockchain connection
const provider = new ethers.providers.JsonRpcProvider(process.env.ETH_RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// Load contract ABIs
const kontourCoinAbi = require('../../blockchain/contracts/KontourCoin.json').abi;
const genomicRegistryAbi = require('../../blockchain/contracts/GenomicRegistry.json').abi;

// Initialize contracts
const kontourCoin = new ethers.Contract(
  process.env.KONTOUR_COIN_ADDRESS,
  kontourCoinAbi,
  wallet
);

const genomicRegistry = new ethers.Contract(
  process.env.GENOMIC_REGISTRY_ADDRESS,
  genomicRegistryAbi,
  wallet
);

// Service endpoints
const QUANTUM_API = process.env.QUANTUM_API_URL || 'http://localhost:5000/api';
const AGI_SERVICE = process.env.AGI_SERVICE_URL || 'http://localhost:8000';
const GENOMIC_SERVICE = process.env.GENOMIC_SERVICE_URL || 'http://localhost:8001';

// API Routes

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Dashboard data
app.get('/api/dashboard', async (req, res) => {
  try {
    // Get blockchain stats
    const blockNumber = await provider.getBlockNumber();
    const gasPrice = await provider.getGasPrice();
    
    // Get KTC token stats
    const totalSupply = await kontourCoin.totalSupply();
    const formattedSupply = ethers.utils.formatUnits(totalSupply, 18);
    
    // Get genomic registry stats
    const datasetCount = await genomicRegistry.nextDataId();
    
    // Get quantum service status
    const quantumStatus = await axios.get(`${QUANTUM_API}/status`);
    
    res.json({
      blockchain: {
        network: process.env.NETWORK_NAME || 'development',
        blockNumber,
        gasPrice: ethers.utils.formatUnits(gasPrice, 'gwei') + ' gwei'
      },
      kontourCoin: {
        address: kontourCoin.address,
        totalSupply: formattedSupply,
        decimals: 18
      },
      genomicRegistry: {
        address: genomicRegistry.address,
        datasetCount: (datasetCount - 1).toString()
      },
      quantumServices: {
        status: quantumStatus.data.status,
        qrngAvailable: quantumStatus.data.qrng_available,
        qscAvailable: quantumStatus.data.qsc_available
      }
    });
  } catch (error) {
    logger.error('Dashboard data error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Register genomic data
app.post('/api/genomic/register', async (req, res) => {
  try {
    const { filePath, metadata, price, ownerAddress } = req.body;
    
    if (!filePath || !price || !ownerAddress) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // 1. Get quantum random seed for encryption
    const qrngResponse = await axios.get(`${QUANTUM_API}/qrng/seed?bits=256`);
    const encryptionSeed = qrngResponse.data.seed;
    
    // 2. Process genomic data with the seed
    const genomicResponse = await axios.post(`${GENOMIC_SERVICE}/process`, {
      filePath,
      encryptionSeed,
      metadata
    });
    
    const { ipfsHash } = genomicResponse.data;
    
    // 3. Register on blockchain
    const priceInWei = ethers.utils.parseUnits(price.toString(), 18);
    const tx = await genomicRegistry.registerData(ipfsHash, priceInWei);
    const receipt = await tx.wait();
    
    // 4. Extract dataId from event logs
    const event = receipt.events.find(e => e.event === 'DataRegistered');
    const dataId = event.args.dataId.toString();
    
    // 5. Trigger AGI analysis
    const agiResponse = await axios.post(`${AGI_SERVICE}/analyze`, {
      dataId,
      ipfsHash,
      metadata
    });
    
    res.json({
      success: true,
      dataId,
      ipfsHash,
      txHash: receipt.transactionHash,
      agiJobId: agiResponse.data.jobId,
      message: 'Genomic data registered successfully'
    });
    
  } catch (error) {
    logger.error('Genomic registration error:', error);
    res.status(500).json({ error: 'Failed to register genomic data' });
  }
});

// Request access to genomic data
app.post('/api/genomic/access', async (req, res) => {
  try {
    const { dataId, requesterAddress, purpose } = req.body;
    
    if (!dataId || !requesterAddress) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // 1. Check if data exists
    const dataset = await genomicRegistry.genomicDatasets(dataId);
    if (!dataset.active) {
      return res.status(404).json({ error: 'Dataset not found or inactive' });
    }
    
    // 2. Check if requester has enough KTC
    const balance = await kontourCoin.balanceOf(requesterAddress);
    if (balance.lt(dataset.price)) {
      return res.status(400).json({ 
        error: 'Insufficient KTC balance',
        required: ethers.utils.formatUnits(dataset.price, 18),
        available: ethers.utils.formatUnits(balance, 18)
      });
    }
    
    // 3. Check safety with quantum classifier
    const safetyCheck = await axios.post(`${QUANTUM_API}/qsc/classify`, {
      text: purpose || 'No purpose provided',
      threshold: 0.7
    });
    
    if (!safetyCheck.data.is_safe) {
      return res.status(403).json({
        error: 'Access request classified as potentially unsafe',
        safetyScore: safetyCheck.data.unsafe_probability
      });
    }
    
    // 4. Submit access request transaction
    const tx = await genomicRegistry.requestAccess(dataId);
    const receipt = await tx.wait();
    
    // 5. Extract reqId from event logs
    const event = receipt.events.find(e => e.event === 'AccessRequested');
    const reqId = event.args.reqId.toString();
    
    // 6. Trigger AGI assessment
    const agiResponse = await axios.post(`${AGI_SERVICE}/assess-access`, {
      dataId,
      reqId,
      requesterAddress,
      purpose: purpose || 'No purpose provided'
    });
    
    res.json({
      success: true,
      dataId,
      reqId,
      txHash: receipt.transactionHash,
      agiJobId: agiResponse.data.jobId,
      message: 'Access request submitted successfully'
    });
    
  } catch (error) {
    logger.error('Access request error:', error);
    res.status(500).json({ error: 'Failed to request access' });
  }
});

// Execute quantum computation
app.post('/api/quantum/compute', async (req, res) => {
  try {
    const { algorithm, parameters, quantumCredits } = req.body;
    
    if (!algorithm || !parameters) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // 1. Get quantum random seed
    const qrngResponse = await axios.get(`${QUANTUM_API}/qrng/seed?bits=128`);
    const quantumSeed = qrngResponse.data.seed;
    
    // 2. Submit quantum computation
    const computeResponse = await axios.post(`${QUANTUM_API}/compute`, {
      algorithm,
      parameters,
      seed: quantumSeed,
      credits: quantumCredits || 1
    });
    
    const { jobId, estimatedTime } = computeResponse.data;
    
    // 3. Record computation on blockchain
    const tx = await kontourCoin.recordQuantumComputation(
      jobId,
      algorithm,
      quantumCredits || 1
    );
    const receipt = await tx.wait();
    
    res.json({
      success: true,
      jobId,
      algorithm,
      estimatedTime,
      txHash: receipt.transactionHash,
      message: 'Quantum computation submitted successfully'
    });
    
  } catch (error) {
    logger.error('Quantum computation error:', error);
    res.status(500).json({ error: 'Failed to submit quantum computation' });
  }
});

// Get AGI workflow status
app.get('/api/agi/workflows/:workflowId', async (req, res) => {
  try {
    const { workflowId } = req.params;
    
    const response = await axios.get(`${AGI_SERVICE}/workflows/${workflowId}`);
    
    res.json(response.data);
  } catch (error) {
    logger.error('AGI workflow status error:', error);
    res.status(500).json({ error: 'Failed to get workflow status' });
  }
});

// Start AGI workflow
app.post('/api/agi/workflows', async (req, res) => {
  try {
    const { workflowType, parameters } = req.body;
    
    if (!workflowType || !parameters) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Get quantum seed for AGI
    const qrngResponse = await axios.get(`${QUANTUM_API}/qrng/seed?bits=64`);
    const quantumSeed = qrngResponse.data.seed;
    
    // Submit to AGI service
    const response = await axios.post(`${AGI_SERVICE}/workflows`, {
      workflowType,
      parameters,
      quantumSeed
    });
    
    res.json(response.data);
  } catch (error) {
    logger.error('AGI workflow start error:', error);
    res.status(500).json({ error: 'Failed to start AGI workflow' });
  }
});

// Start server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  logger.info(`Integration service running on port ${PORT}`);
});

module.exports = app;
