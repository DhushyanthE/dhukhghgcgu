const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const winston = require('winston');
const { v4: uuidv4 } = require('uuid');
const BigNumber = require('bignumber.js');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Configure Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'kontour-wallet' },
  transports: [
    new winston.transports.File({ filename: 'logs/wallet-error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/wallet-combined.log' }),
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

// Mock data storage
let wallets = new Map();
let transactions = new Map();
let swapHistory = new Map();
let supportedTokens = new Map([
  ['KONTOUR', { symbol: 'KONTOUR', name: 'Kontour Coin', decimals: 18, price: 75.42, change24h: 5.67 }],
  ['ETH', { symbol: 'ETH', name: 'Ethereum', decimals: 18, price: 2456.78, change24h: -2.34 }],
  ['BTC', { symbol: 'BTC', name: 'Bitcoin', decimals: 8, price: 43567.89, change24h: 3.45 }],
  ['USDC', { symbol: 'USDC', name: 'USD Coin', decimals: 6, price: 1.00, change24h: 0.01 }],
  ['USDT', { symbol: 'USDT', name: 'Tether', decimals: 6, price: 0.999, change24h: -0.02 }],
  ['SOL', { symbol: 'SOL', name: 'Solana', decimals: 9, price: 98.76, change24h: 7.89 }],
  ['ADA', { symbol: 'ADA', name: 'Cardano', decimals: 6, price: 0.456, change24h: 4.23 }],
  ['DOT', { symbol: 'DOT', name: 'Polkadot', decimals: 10, price: 6.78, change24h: -1.56 }]
]);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'kontour-wallet',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: process.uptime(),
    features: ['multi-chain', 'swap', 'staking', 'defi']
  });
});

// Wallet Management
app.post('/api/wallet/create', (req, res) => {
  try {
    const { userId, walletType = 'multi-chain' } = req.body;
    
    const walletId = uuidv4();
    const wallet = {
      id: walletId,
      userId,
      type: walletType,
      address: generateMockAddress(),
      balances: {
        KONTOUR: '1000.0',
        ETH: '2.5',
        BTC: '0.1',
        USDC: '5000.0',
        USDT: '3000.0',
        SOL: '50.0',
        ADA: '2000.0',
        DOT: '100.0'
      },
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      isActive: true
    };
    
    wallets.set(walletId, wallet);
    
    logger.info(`Wallet created`, { walletId, userId });
    
    res.json({
      success: true,
      wallet,
      message: 'Wallet created successfully'
    });
  } catch (error) {
    logger.error('Error creating wallet:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/wallet/:walletId', (req, res) => {
  try {
    const { walletId } = req.params;
    const wallet = wallets.get(walletId);
    
    if (!wallet) {
      return res.status(404).json({ success: false, error: 'Wallet not found' });
    }
    
    // Calculate total portfolio value
    let totalValue = 0;
    const balancesWithValue = {};
    
    for (const [symbol, balance] of Object.entries(wallet.balances)) {
      const token = supportedTokens.get(symbol);
      const value = new BigNumber(balance).multipliedBy(token?.price || 0);
      balancesWithValue[symbol] = {
        balance,
        value: value.toFixed(2),
        token
      };
      totalValue += parseFloat(value.toFixed(2));
    }
    
    res.json({
      success: true,
      wallet: {
        ...wallet,
        balancesWithValue,
        totalValue: totalValue.toFixed(2)
      }
    });
  } catch (error) {
    logger.error('Error fetching wallet:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Token Swap Functionality
app.post('/api/swap/quote', (req, res) => {
  try {
    const { fromToken, toToken, amount, walletId } = req.body;
    
    const fromTokenData = supportedTokens.get(fromToken);
    const toTokenData = supportedTokens.get(toToken);
    
    if (!fromTokenData || !toTokenData) {
      return res.status(400).json({ success: false, error: 'Unsupported token' });
    }
    
    // Calculate swap rate with 0.3% fee
    const fromValue = new BigNumber(amount).multipliedBy(fromTokenData.price);
    const fee = fromValue.multipliedBy(0.003); // 0.3% fee
    const netValue = fromValue.minus(fee);
    const toAmount = netValue.dividedBy(toTokenData.price);
    
    const quote = {
      quoteId: uuidv4(),
      fromToken,
      toToken,
      fromAmount: amount,
      toAmount: toAmount.toFixed(8),
      rate: toAmount.dividedBy(amount).toFixed(8),
      fee: fee.toFixed(2),
      feePercentage: '0.3%',
      priceImpact: '0.1%',
      minimumReceived: toAmount.multipliedBy(0.995).toFixed(8), // 0.5% slippage
      validUntil: new Date(Date.now() + 300000).toISOString(), // 5 minutes
      route: [fromToken, toToken],
      estimatedGas: '0.002 ETH'
    };
    
    res.json({
      success: true,
      quote
    });
  } catch (error) {
    logger.error('Error generating swap quote:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/swap/execute', (req, res) => {
  try {
    const { quoteId, walletId, slippage = 0.5 } = req.body;
    
    const wallet = wallets.get(walletId);
    if (!wallet) {
      return res.status(404).json({ success: false, error: 'Wallet not found' });
    }
    
    // Simulate swap execution
    const swapId = uuidv4();
    const swap = {
      id: swapId,
      walletId,
      quoteId,
      status: 'pending',
      txHash: '0x' + Math.random().toString(16).substr(2, 64),
      timestamp: new Date().toISOString(),
      estimatedCompletion: new Date(Date.now() + 30000).toISOString()
    };
    
    swapHistory.set(swapId, swap);
    
    // Simulate processing
    setTimeout(() => {
      swap.status = 'completed';
      swap.completedAt = new Date().toISOString();
      swapHistory.set(swapId, swap);
    }, 5000);
    
    logger.info(`Swap executed`, { swapId, walletId, quoteId });
    
    res.json({
      success: true,
      swap,
      message: 'Swap initiated successfully'
    });
  } catch (error) {
    logger.error('Error executing swap:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/swap/history/:walletId', (req, res) => {
  try {
    const { walletId } = req.params;
    
    const history = Array.from(swapHistory.values())
      .filter(swap => swap.walletId === walletId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    res.json({
      success: true,
      history,
      total: history.length
    });
  } catch (error) {
    logger.error('Error fetching swap history:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Supported Tokens
app.get('/api/tokens/supported', (req, res) => {
  try {
    const tokens = Array.from(supportedTokens.values());
    
    res.json({
      success: true,
      tokens,
      total: tokens.length
    });
  } catch (error) {
    logger.error('Error fetching supported tokens:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Transaction History
app.get('/api/transactions/:walletId', (req, res) => {
  try {
    const { walletId } = req.params;
    
    // Generate mock transaction history
    const mockTransactions = [
      {
        id: uuidv4(),
        type: 'swap',
        from: 'ETH',
        to: 'KONTOUR',
        amount: '1.5',
        value: '$3,685.17',
        status: 'completed',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        txHash: '0x' + Math.random().toString(16).substr(2, 64)
      },
      {
        id: uuidv4(),
        type: 'receive',
        token: 'USDC',
        amount: '1000.0',
        value: '$1,000.00',
        status: 'completed',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        txHash: '0x' + Math.random().toString(16).substr(2, 64)
      },
      {
        id: uuidv4(),
        type: 'send',
        token: 'BTC',
        amount: '0.05',
        value: '$2,178.39',
        status: 'completed',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        txHash: '0x' + Math.random().toString(16).substr(2, 64)
      }
    ];
    
    res.json({
      success: true,
      transactions: mockTransactions,
      total: mockTransactions.length
    });
  } catch (error) {
    logger.error('Error fetching transactions:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DeFi Features
app.get('/api/defi/pools', (req, res) => {
  try {
    const pools = [
      {
        id: 'kontour-eth',
        name: 'KONTOUR/ETH',
        apy: '24.5%',
        tvl: '$2,456,789',
        volume24h: '$567,890',
        fees24h: '$1,703.67'
      },
      {
        id: 'kontour-usdc',
        name: 'KONTOUR/USDC',
        apy: '18.7%',
        tvl: '$1,234,567',
        volume24h: '$345,678',
        fees24h: '$1,037.03'
      },
      {
        id: 'eth-usdc',
        name: 'ETH/USDC',
        apy: '12.3%',
        tvl: '$5,678,901',
        volume24h: '$1,234,567',
        fees24h: '$3,703.70'
      }
    ];
    
    res.json({
      success: true,
      pools,
      total: pools.length
    });
  } catch (error) {
    logger.error('Error fetching DeFi pools:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Staking
app.post('/api/staking/stake', (req, res) => {
  try {
    const { walletId, token, amount, duration } = req.body;
    
    const stakeId = uuidv4();
    const stake = {
      id: stakeId,
      walletId,
      token,
      amount,
      duration,
      apy: getStakingAPY(token, duration),
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + duration * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      rewards: '0'
    };
    
    logger.info(`Staking initiated`, { stakeId, walletId, token, amount });
    
    res.json({
      success: true,
      stake,
      message: 'Staking initiated successfully'
    });
  } catch (error) {
    logger.error('Error initiating staking:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Helper functions
function generateMockAddress() {
  return '0x' + Math.random().toString(16).substr(2, 40);
}

function getStakingAPY(token, duration) {
  const baseAPY = {
    'KONTOUR': 15,
    'ETH': 8,
    'SOL': 12,
    'ADA': 10
  };
  
  const durationMultiplier = {
    30: 1.0,
    90: 1.2,
    180: 1.5,
    365: 2.0
  };
  
  return ((baseAPY[token] || 5) * (durationMultiplier[duration] || 1.0)).toFixed(1) + '%';
}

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
  logger.info(`Kontour Wallet Service running on port ${PORT}`);
  console.log(`💰 Kontour Wallet Service running on port ${PORT}`);
  console.log(`🔄 Swap functionality enabled`);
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
