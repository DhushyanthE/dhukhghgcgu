/**
 * Wallet Service for Kontour Coin Platform
 * 
 * Handles cryptocurrency transactions and balances for Quantum Coin.
 */

const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
const axios = require('axios');

// Service configuration
const config = {
  port: process.env.PORT || 3001,
  jwtSecret: process.env.JWT_SECRET || 'kontour-secret-key',
  blockchainServiceUrl: process.env.BLOCKCHAIN_SERVICE_URL || 'http://localhost:8004'
};

// Initialize express app
const app = express();
app.use(cors());
app.use(express.json());

// In-memory wallet store (in production, use a database)
const walletStore = new Map();
const transactionStore = new Map();

// Add a test wallet
walletStore.set('user1', {
  userId: 'user1',
  address: '0xQC' + Math.random().toString(36).substring(2, 15),
  balance: 1000.0,
  createdAt: new Date().toISOString()
});

/**
 * Create a new wallet
 */
app.post('/api/wallet', authenticateToken, (req, res) => {
  try {
    const { userId } = req.user;
    
    // Check if user already has a wallet
    if (walletStore.has(userId)) {
      return res.status(409).json({ error: 'User already has a wallet' });
    }
    
    // Create new wallet
    const walletAddress = '0xQC' + Math.random().toString(36).substring(2, 15);
    
    const newWallet = {
      userId,
      address: walletAddress,
      balance: 100.0, // Initial balance
      createdAt: new Date().toISOString()
    };
    
    walletStore.set(userId, newWallet);
    
    res.status(201).json(newWallet);
  } catch (error) {
    console.error('Error creating wallet:', error);
    res.status(500).json({ error: 'Failed to create wallet' });
  }
});

/**
 * Get wallet balance
 */
app.get('/api/wallet/balance', authenticateToken, (req, res) => {
  try {
    const { userId } = req.user;
    
    // Check if user has a wallet
    const wallet = walletStore.get(userId);
    
    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }
    
    // Get recent transactions
    const recentTransactions = Array.from(transactionStore.values())
      .filter(tx => tx.fromUserId === userId || tx.toUserId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 10);
    
    res.json({
      address: wallet.address,
      balance: wallet.balance,
      recentTransactions
    });
  } catch (error) {
    console.error('Error getting wallet balance:', error);
    res.status(500).json({ error: 'Failed to get wallet balance' });
  }
});

/**
 * Send Quantum Coins
 */
app.post('/api/wallet/send', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;
    const { toAddress, amount } = req.body;
    
    if (!toAddress || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid transaction parameters' });
    }
    
    // Check if sender has a wallet
    const senderWallet = walletStore.get(userId);
    
    if (!senderWallet) {
      return res.status(404).json({ error: 'Sender wallet not found' });
    }
    
    // Check if sender has sufficient balance
    if (senderWallet.balance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }
    
    // Find recipient wallet by address
    const recipientWallet = Array.from(walletStore.values()).find(
      wallet => wallet.address === toAddress
    );
    
    if (!recipientWallet) {
      return res.status(404).json({ error: 'Recipient wallet not found' });
    }
    
    // Create transaction
    const transactionId = uuidv4();
    const transaction = {
      id: transactionId,
      fromUserId: userId,
      fromAddress: senderWallet.address,
      toUserId: recipientWallet.userId,
      toAddress,
      amount,
      fee: amount * 0.01, // 1% transaction fee
      status: 'completed',
      timestamp: new Date().toISOString()
    };
    
    // Update balances
    senderWallet.balance -= (amount + transaction.fee);
    recipientWallet.balance += amount;
    
    // Save transaction
    transactionStore.set(transactionId, transaction);
    
    // Record transaction on blockchain (async)
    try {
      await axios.post(`${config.blockchainServiceUrl}/api/transactions`, {
        fromAddress: senderWallet.address,
        toAddress,
        amount,
        fee: transaction.fee,
        timestamp: transaction.timestamp
      });
    } catch (error) {
      console.error('Error recording transaction on blockchain:', error);
      // Continue anyway, as the transaction is already processed in our system
    }
    
    res.status(201).json(transaction);
  } catch (error) {
    console.error('Error sending Quantum Coins:', error);
    res.status(500).json({ error: 'Failed to send Quantum Coins' });
  }
});

/**
 * Get transaction history
 */
app.get('/api/wallet/transactions', authenticateToken, (req, res) => {
  try {
    const { userId } = req.user;
    const { limit = 20, offset = 0 } = req.query;
    
    // Get user transactions
    const transactions = Array.from(transactionStore.values())
      .filter(tx => tx.fromUserId === userId || tx.toUserId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(offset, offset + limit);
    
    res.json(transactions);
  } catch (error) {
    console.error('Error getting transaction history:', error);
    res.status(500).json({ error: 'Failed to get transaction history' });
  }
});

/**
 * Get transaction by ID
 */
app.get('/api/wallet/transactions/:id', authenticateToken, (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;
    
    // Get transaction
    const transaction = transactionStore.get(id);
    
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    
    // Check if user is involved in the transaction
    if (transaction.fromUserId !== userId && transaction.toUserId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    res.json(transaction);
  } catch (error) {
    console.error('Error getting transaction:', error);
    res.status(500).json({ error: 'Failed to get transaction' });
  }
});

/**
 * Middleware to authenticate JWT token
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Authentication token required' });
  }
  
  jwt.verify(token, config.jwtSecret, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    
    req.user = user;
    next();
  });
}

// Start the server
app.listen(config.port, () => {
  console.log(`Wallet Service running on port ${config.port}`);
});

module.exports = app;