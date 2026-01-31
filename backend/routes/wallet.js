const express = require('express');
const { ethers } = require('ethers');
const axios = require('axios');
const router = express.Router();

// Mock wallet data storage (in production, use a proper database)
const walletData = new Map();

// Supported networks configuration
const NETWORKS = {
  1: {
    name: 'Ethereum Mainnet',
    rpcUrl: process.env.ETH_RPC_URL || 'https://mainnet.infura.io/v3/your-key',
    chainId: 1,
    symbol: 'ETH',
    explorer: 'https://etherscan.io'
  },
  137: {
    name: 'Polygon Mainnet',
    rpcUrl: process.env.POLYGON_RPC_URL || 'https://polygon-rpc.com',
    chainId: 137,
    symbol: 'MATIC',
    explorer: 'https://polygonscan.com'
  },
  56: {
    name: 'Binance Smart Chain',
    rpcUrl: process.env.BSC_RPC_URL || 'https://bsc-dataseed.binance.org',
    chainId: 56,
    symbol: 'BNB',
    explorer: 'https://bscscan.com'
  }
};

// Token configurations
const TOKENS = {
  1: [ // Ethereum
    {
      symbol: 'KTR',
      name: 'Kontour Coin',
      address: '0x1234567890123456789012345678901234567890',
      decimals: 18,
      logoURI: '/assets/kontour-logo.png'
    },
    {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0xA0b86a33E6441c8C7c7b0b8b0b8b0b8b0b8b0b8b',
      decimals: 6,
      logoURI: '/assets/usdc-logo.png'
    },
    {
      symbol: 'USDT',
      name: 'Tether USD',
      address: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      decimals: 6,
      logoURI: '/assets/usdt-logo.png'
    }
  ],
  137: [ // Polygon
    {
      symbol: 'KTR',
      name: 'Kontour Coin',
      address: '0x2345678901234567890123456789012345678901',
      decimals: 18,
      logoURI: '/assets/kontour-logo.png'
    },
    {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
      decimals: 6,
      logoURI: '/assets/usdc-logo.png'
    }
  ],
  56: [ // BSC
    {
      symbol: 'KTR',
      name: 'Kontour Coin',
      address: '0x3456789012345678901234567890123456789012',
      decimals: 18,
      logoURI: '/assets/kontour-logo.png'
    },
    {
      symbol: 'BUSD',
      name: 'Binance USD',
      address: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56',
      decimals: 18,
      logoURI: '/assets/busd-logo.png'
    }
  ]
};

// Create wallet
router.post('/create', async (req, res) => {
  try {
    const wallet = ethers.Wallet.createRandom();
    
    const walletInfo = {
      address: wallet.address,
      privateKey: wallet.privateKey, // In production, encrypt this!
      mnemonic: wallet.mnemonic.phrase,
      createdAt: new Date().toISOString(),
      balances: {},
      transactions: []
    };

    walletData.set(wallet.address, walletInfo);

    // Don't send private key in response for security
    const response = {
      address: wallet.address,
      mnemonic: wallet.mnemonic.phrase,
      createdAt: walletInfo.createdAt
    };

    res.json({
      success: true,
      wallet: response
    });

  } catch (error) {
    console.error('Error creating wallet:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create wallet'
    });
  }
});

// Import wallet
router.post('/import', async (req, res) => {
  try {
    const { privateKey, mnemonic } = req.body;

    let wallet;
    if (privateKey) {
      wallet = new ethers.Wallet(privateKey);
    } else if (mnemonic) {
      wallet = ethers.Wallet.fromMnemonic(mnemonic);
    } else {
      return res.status(400).json({
        success: false,
        error: 'Private key or mnemonic required'
      });
    }

    const walletInfo = {
      address: wallet.address,
      privateKey: wallet.privateKey,
      mnemonic: wallet.mnemonic?.phrase,
      createdAt: new Date().toISOString(),
      balances: {},
      transactions: []
    };

    walletData.set(wallet.address, walletInfo);

    res.json({
      success: true,
      wallet: {
        address: wallet.address,
        createdAt: walletInfo.createdAt
      }
    });

  } catch (error) {
    console.error('Error importing wallet:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to import wallet'
    });
  }
});

// Get wallet balance
router.get('/balance/:address/:chainId', async (req, res) => {
  try {
    const { address, chainId } = req.params;
    const network = NETWORKS[chainId];

    if (!network) {
      return res.status(400).json({
        success: false,
        error: 'Unsupported network'
      });
    }

    const provider = new ethers.providers.JsonRpcProvider(network.rpcUrl);
    
    // Get native token balance
    const balance = await provider.getBalance(address);
    const nativeBalance = ethers.utils.formatEther(balance);

    // Get token balances
    const tokens = TOKENS[chainId] || [];
    const tokenBalances = {};

    for (const token of tokens) {
      try {
        if (token.address === '0x0000000000000000000000000000000000000000') {
          tokenBalances[token.symbol] = nativeBalance;
        } else {
          // ERC-20 token balance
          const contract = new ethers.Contract(
            token.address,
            ['function balanceOf(address) view returns (uint256)'],
            provider
          );
          const tokenBalance = await contract.balanceOf(address);
          tokenBalances[token.symbol] = ethers.utils.formatUnits(tokenBalance, token.decimals);
        }
      } catch (error) {
        console.error(`Error getting balance for ${token.symbol}:`, error);
        tokenBalances[token.symbol] = '0';
      }
    }

    res.json({
      success: true,
      balances: {
        native: {
          symbol: network.symbol,
          balance: nativeBalance
        },
        tokens: tokenBalances
      }
    });

  } catch (error) {
    console.error('Error getting wallet balance:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get wallet balance'
    });
  }
});

// Get transaction history
router.get('/transactions/:address/:chainId', async (req, res) => {
  try {
    const { address, chainId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    // In production, fetch from blockchain explorer APIs
    // This is a mock implementation
    const mockTransactions = [
      {
        hash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
        from: address,
        to: '0xabcdef1234567890abcdef1234567890abcdef12',
        value: '1.5',
        symbol: 'KTR',
        timestamp: Date.now() - 3600000,
        status: 'success',
        type: 'send'
      },
      {
        hash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
        from: '0xabcdef1234567890abcdef1234567890abcdef12',
        to: address,
        value: '0.5',
        symbol: 'ETH',
        timestamp: Date.now() - 7200000,
        status: 'success',
        type: 'receive'
      }
    ];

    res.json({
      success: true,
      transactions: mockTransactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: mockTransactions.length
      }
    });

  } catch (error) {
    console.error('Error getting transaction history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get transaction history'
    });
  }
});

// Send transaction
router.post('/send', async (req, res) => {
  try {
    const { fromAddress, toAddress, amount, tokenAddress, chainId, privateKey } = req.body;

    const network = NETWORKS[chainId];
    if (!network) {
      return res.status(400).json({
        success: false,
        error: 'Unsupported network'
      });
    }

    const provider = new ethers.providers.JsonRpcProvider(network.rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);

    let transaction;

    if (tokenAddress && tokenAddress !== '0x0000000000000000000000000000000000000000') {
      // ERC-20 token transfer
      const contract = new ethers.Contract(
        tokenAddress,
        [
          'function transfer(address to, uint256 amount) returns (bool)',
          'function decimals() view returns (uint8)'
        ],
        wallet
      );

      const decimals = await contract.decimals();
      const amountWei = ethers.utils.parseUnits(amount, decimals);

      transaction = await contract.transfer(toAddress, amountWei);
    } else {
      // Native token transfer
      const amountWei = ethers.utils.parseEther(amount);
      
      transaction = await wallet.sendTransaction({
        to: toAddress,
        value: amountWei
      });
    }

    res.json({
      success: true,
      transaction: {
        hash: transaction.hash,
        from: fromAddress,
        to: toAddress,
        amount,
        chainId,
        timestamp: Date.now()
      }
    });

  } catch (error) {
    console.error('Error sending transaction:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to send transaction'
    });
  }
});

// Get supported networks
router.get('/networks', (req, res) => {
  res.json({
    success: true,
    networks: Object.values(NETWORKS)
  });
});

// Get supported tokens for a network
router.get('/tokens/:chainId', (req, res) => {
  const { chainId } = req.params;
  const tokens = TOKENS[chainId] || [];

  res.json({
    success: true,
    tokens
  });
});

// Estimate gas for transaction
router.post('/estimate-gas', async (req, res) => {
  try {
    const { fromAddress, toAddress, amount, tokenAddress, chainId } = req.body;

    const network = NETWORKS[chainId];
    if (!network) {
      return res.status(400).json({
        success: false,
        error: 'Unsupported network'
      });
    }

    const provider = new ethers.providers.JsonRpcProvider(network.rpcUrl);

    let gasEstimate;

    if (tokenAddress && tokenAddress !== '0x0000000000000000000000000000000000000000') {
      // ERC-20 token transfer gas estimation
      const contract = new ethers.Contract(
        tokenAddress,
        ['function transfer(address to, uint256 amount) returns (bool)'],
        provider
      );

      gasEstimate = await contract.estimateGas.transfer(
        toAddress,
        ethers.utils.parseUnits(amount, 18)
      );
    } else {
      // Native token transfer gas estimation
      gasEstimate = await provider.estimateGas({
        to: toAddress,
        value: ethers.utils.parseEther(amount)
      });
    }

    const gasPrice = await provider.getGasPrice();
    const gasCost = gasEstimate.mul(gasPrice);

    res.json({
      success: true,
      gasEstimate: gasEstimate.toString(),
      gasPrice: ethers.utils.formatUnits(gasPrice, 'gwei'),
      gasCost: ethers.utils.formatEther(gasCost)
    });

  } catch (error) {
    console.error('Error estimating gas:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to estimate gas'
    });
  }
});

module.exports = router;
