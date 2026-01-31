const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const winston = require('winston');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 8010;

// Configure Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'kontour-integration' },
  transports: [
    new winston.transports.File({ filename: 'logs/integration-error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/integration-combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'kontour-integration',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: process.uptime()
  });
});

// Blockchain integration endpoints
app.get('/api/blockchain/status', (req, res) => {
  res.json({
    ethereum: { status: 'connected', blockNumber: 18500000 },
    solana: { status: 'connected', slot: 250000000 },
    kontour: { status: 'active', validators: 21 }
  });
});

app.post('/api/blockchain/transaction', (req, res) => {
  const { network, transaction } = req.body;
  
  // Simulate transaction processing
  const txHash = '0x' + Math.random().toString(16).substr(2, 64);
  
  logger.info(`Processing transaction on ${network}`, { txHash, transaction });
  
  res.json({
    success: true,
    txHash,
    network,
    status: 'pending',
    timestamp: new Date().toISOString()
  });
});

// Smart contract interaction
app.post('/api/contracts/deploy', (req, res) => {
  const { contractCode, network } = req.body;
  
  const contractAddress = '0x' + Math.random().toString(16).substr(2, 40);
  
  logger.info(`Deploying contract on ${network}`, { contractAddress });
  
  res.json({
    success: true,
    contractAddress,
    network,
    status: 'deployed',
    timestamp: new Date().toISOString()
  });
});

app.post('/api/contracts/call', (req, res) => {
  const { contractAddress, method, params } = req.body;
  
  logger.info(`Calling contract method`, { contractAddress, method, params });
  
  res.json({
    success: true,
    result: 'Contract method executed successfully',
    gasUsed: Math.floor(Math.random() * 100000) + 21000,
    timestamp: new Date().toISOString()
  });
});

// External API integration
app.get('/api/external/market-data', async (req, res) => {
  try {
    // Simulate market data fetch
    const marketData = {
      kontour: {
        price: (Math.random() * 100 + 50).toFixed(2),
        change24h: (Math.random() * 20 - 10).toFixed(2),
        volume: Math.floor(Math.random() * 1000000) + 500000
      },
      bitcoin: {
        price: (Math.random() * 10000 + 40000).toFixed(2),
        change24h: (Math.random() * 10 - 5).toFixed(2),
        volume: Math.floor(Math.random() * 10000000) + 5000000
      },
      ethereum: {
        price: (Math.random() * 1000 + 2000).toFixed(2),
        change24h: (Math.random() * 15 - 7.5).toFixed(2),
        volume: Math.floor(Math.random() * 5000000) + 2500000
      }
    };
    
    res.json({
      success: true,
      data: marketData,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Error fetching market data', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch market data'
    });
  }
});

// Data synchronization
app.post('/api/sync/blockchain-data', (req, res) => {
  const { fromBlock, toBlock, network } = req.body;
  
  logger.info(`Syncing blockchain data`, { fromBlock, toBlock, network });
  
  res.json({
    success: true,
    syncId: 'sync_' + Date.now(),
    status: 'started',
    estimatedTime: '5 minutes',
    timestamp: new Date().toISOString()
  });
});

// Integration status
app.get('/api/integrations/status', (req, res) => {
  res.json({
    integrations: {
      ethereum: { status: 'active', lastSync: new Date().toISOString() },
      solana: { status: 'active', lastSync: new Date().toISOString() },
      binance: { status: 'active', lastSync: new Date().toISOString() },
      coinbase: { status: 'active', lastSync: new Date().toISOString() },
      chainlink: { status: 'active', lastSync: new Date().toISOString() }
    },
    totalIntegrations: 5,
    activeIntegrations: 5,
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`Kontour Integration Service running on port ${PORT}`);
  console.log(`🔗 Kontour Integration Service running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

module.exports = app;
