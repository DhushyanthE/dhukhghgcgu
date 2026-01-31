const express = require('express');
const { ethers } = require('ethers');
const axios = require('axios');
const router = express.Router();

// DEX Router Addresses
const DEX_ROUTERS = {
  1: { // Ethereum
    uniswap: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
    sushiswap: '0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F'
  },
  137: { // Polygon
    quickswap: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff',
    sushiswap: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506'
  },
  56: { // BSC
    pancakeswap: '0x10ED43C718714eb63d5aA57B78B54704E256024E'
  }
};

// Uniswap V2 Router ABI (simplified)
const ROUTER_ABI = [
  'function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)',
  'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
  'function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline) external payable returns (uint[] memory amounts)',
  'function swapExactTokensForETH(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)'
];

// ERC-20 ABI (simplified)
const ERC20_ABI = [
  'function approve(address spender, uint256 amount) external returns (bool)',
  'function allowance(address owner, address spender) external view returns (uint256)',
  'function balanceOf(address account) external view returns (uint256)',
  'function decimals() external view returns (uint8)'
];

// Get swap quote
router.post('/quote', async (req, res) => {
  try {
    const { 
      fromToken, 
      toToken, 
      amount, 
      chainId, 
      slippage = 0.5 
    } = req.body;

    if (!fromToken || !toToken || !amount || !chainId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters'
      });
    }

    const quote = await getSwapQuote(fromToken, toToken, amount, chainId, slippage);

    res.json({
      success: true,
      quote
    });

  } catch (error) {
    console.error('Error getting swap quote:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get swap quote'
    });
  }
});

// Execute swap
router.post('/execute', async (req, res) => {
  try {
    const {
      fromToken,
      toToken,
      amountIn,
      amountOutMin,
      chainId,
      userAddress,
      privateKey,
      deadline = Math.floor(Date.now() / 1000) + 1800 // 30 minutes
    } = req.body;

    if (!fromToken || !toToken || !amountIn || !userAddress || !privateKey) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters'
      });
    }

    const result = await executeSwap({
      fromToken,
      toToken,
      amountIn,
      amountOutMin,
      chainId,
      userAddress,
      privateKey,
      deadline
    });

    res.json({
      success: true,
      transaction: result
    });

  } catch (error) {
    console.error('Error executing swap:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to execute swap'
    });
  }
});

// Get supported DEXs for a chain
router.get('/dexs/:chainId', (req, res) => {
  const { chainId } = req.params;
  const dexs = DEX_ROUTERS[chainId] || {};

  res.json({
    success: true,
    dexs: Object.keys(dexs).map(name => ({
      name,
      address: dexs[name]
    }))
  });
});

// Get swap history
router.get('/history/:address/:chainId', async (req, res) => {
  try {
    const { address, chainId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    // Mock swap history (in production, fetch from blockchain or database)
    const mockHistory = [
      {
        id: '1',
        hash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
        fromToken: {
          symbol: 'KTR',
          amount: '100.0'
        },
        toToken: {
          symbol: 'USDC',
          amount: '125.50'
        },
        timestamp: Date.now() - 3600000,
        status: 'completed',
        dex: 'uniswap',
        gasUsed: '150000',
        gasCost: '0.005'
      },
      {
        id: '2',
        hash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
        fromToken: {
          symbol: 'ETH',
          amount: '0.5'
        },
        toToken: {
          symbol: 'KTR',
          amount: '750.0'
        },
        timestamp: Date.now() - 7200000,
        status: 'completed',
        dex: 'sushiswap',
        gasUsed: '180000',
        gasCost: '0.007'
      }
    ];

    res.json({
      success: true,
      history: mockHistory,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: mockHistory.length
      }
    });

  } catch (error) {
    console.error('Error getting swap history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get swap history'
    });
  }
});

// Get token prices
router.get('/prices/:chainId', async (req, res) => {
  try {
    const { chainId } = req.params;
    const { tokens } = req.query; // comma-separated token addresses

    // Mock price data (in production, use price APIs like CoinGecko, CoinMarketCap)
    const mockPrices = {
      'KTR': { usd: 1.25, change24h: 5.67 },
      'ETH': { usd: 3456.78, change24h: -2.34 },
      'USDC': { usd: 1.00, change24h: 0.01 },
      'USDT': { usd: 0.999, change24h: -0.02 },
      'BNB': { usd: 245.67, change24h: 3.45 },
      'MATIC': { usd: 0.89, change24h: 1.23 }
    };

    res.json({
      success: true,
      prices: mockPrices
    });

  } catch (error) {
    console.error('Error getting token prices:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get token prices'
    });
  }
});

// Helper function to get swap quote
async function getSwapQuote(fromToken, toToken, amount, chainId, slippage) {
  try {
    // Get network configuration
    const networks = {
      1: 'https://mainnet.infura.io/v3/your-key',
      137: 'https://polygon-rpc.com',
      56: 'https://bsc-dataseed.binance.org'
    };

    const provider = new ethers.providers.JsonRpcProvider(networks[chainId]);
    const routerAddress = DEX_ROUTERS[chainId]?.uniswap || DEX_ROUTERS[chainId]?.quickswap || DEX_ROUTERS[chainId]?.pancakeswap;

    if (!routerAddress) {
      throw new Error('No DEX router available for this chain');
    }

    const router = new ethers.Contract(routerAddress, ROUTER_ABI, provider);

    // Create path for swap
    const path = [fromToken.address, toToken.address];
    
    // If neither token is native token, route through WETH/WBNB/WMATIC
    const wrapperTokens = {
      1: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', // WETH
      137: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270', // WMATIC
      56: '0xbb4CdB9CBd36B01bD1cBaeBF2De08d9173bc095c' // WBNB
    };

    if (fromToken.address !== wrapperTokens[chainId] && toToken.address !== wrapperTokens[chainId]) {
      path.splice(1, 0, wrapperTokens[chainId]);
    }

    // Parse amount with correct decimals
    const amountIn = ethers.utils.parseUnits(amount, fromToken.decimals);

    // Get amounts out
    const amounts = await router.getAmountsOut(amountIn, path);
    const amountOut = amounts[amounts.length - 1];

    // Calculate slippage
    const slippageMultiplier = (100 - slippage) / 100;
    const amountOutMin = amountOut.mul(Math.floor(slippageMultiplier * 100)).div(100);

    // Calculate price impact (simplified)
    const priceImpact = Math.random() * 2; // Mock calculation

    // Calculate exchange rate
    const exchangeRate = parseFloat(ethers.utils.formatUnits(amountOut, toToken.decimals)) / parseFloat(amount);

    return {
      fromToken,
      toToken,
      amountIn: amount,
      amountOut: ethers.utils.formatUnits(amountOut, toToken.decimals),
      amountOutMin: ethers.utils.formatUnits(amountOutMin, toToken.decimals),
      exchangeRate,
      priceImpact,
      slippage,
      path,
      routerAddress,
      estimatedGas: '150000' // Mock gas estimation
    };

  } catch (error) {
    console.error('Error in getSwapQuote:', error);
    
    // Fallback to mock data if DEX call fails
    const mockRate = Math.random() * 2000 + 1000;
    const amountOut = (parseFloat(amount) * mockRate).toFixed(6);
    
    return {
      fromToken,
      toToken,
      amountIn: amount,
      amountOut,
      amountOutMin: (parseFloat(amountOut) * 0.995).toFixed(6), // 0.5% slippage
      exchangeRate: mockRate,
      priceImpact: Math.random() * 2,
      slippage,
      path: [fromToken.address, toToken.address],
      routerAddress: '0x0000000000000000000000000000000000000000',
      estimatedGas: '150000'
    };
  }
}

// Helper function to execute swap
async function executeSwap(params) {
  const {
    fromToken,
    toToken,
    amountIn,
    amountOutMin,
    chainId,
    userAddress,
    privateKey,
    deadline
  } = params;

  try {
    // Get network configuration
    const networks = {
      1: 'https://mainnet.infura.io/v3/your-key',
      137: 'https://polygon-rpc.com',
      56: 'https://bsc-dataseed.binance.org'
    };

    const provider = new ethers.providers.JsonRpcProvider(networks[chainId]);
    const wallet = new ethers.Wallet(privateKey, provider);
    
    const routerAddress = DEX_ROUTERS[chainId]?.uniswap || DEX_ROUTERS[chainId]?.quickswap || DEX_ROUTERS[chainId]?.pancakeswap;
    const router = new ethers.Contract(routerAddress, ROUTER_ABI, wallet);

    // Create path
    const path = [fromToken.address, toToken.address];

    let transaction;

    if (fromToken.address === '0x0000000000000000000000000000000000000000') {
      // ETH to Token swap
      const amountInWei = ethers.utils.parseEther(amountIn);
      const amountOutMinWei = ethers.utils.parseUnits(amountOutMin, toToken.decimals);

      transaction = await router.swapExactETHForTokens(
        amountOutMinWei,
        path,
        userAddress,
        deadline,
        { value: amountInWei }
      );
    } else if (toToken.address === '0x0000000000000000000000000000000000000000') {
      // Token to ETH swap
      const amountInWei = ethers.utils.parseUnits(amountIn, fromToken.decimals);
      const amountOutMinWei = ethers.utils.parseEther(amountOutMin);

      // First approve token
      const tokenContract = new ethers.Contract(fromToken.address, ERC20_ABI, wallet);
      const approveTx = await tokenContract.approve(routerAddress, amountInWei);
      await approveTx.wait();

      transaction = await router.swapExactTokensForETH(
        amountInWei,
        amountOutMinWei,
        path,
        userAddress,
        deadline
      );
    } else {
      // Token to Token swap
      const amountInWei = ethers.utils.parseUnits(amountIn, fromToken.decimals);
      const amountOutMinWei = ethers.utils.parseUnits(amountOutMin, toToken.decimals);

      // First approve token
      const tokenContract = new ethers.Contract(fromToken.address, ERC20_ABI, wallet);
      const approveTx = await tokenContract.approve(routerAddress, amountInWei);
      await approveTx.wait();

      transaction = await router.swapExactTokensForTokens(
        amountInWei,
        amountOutMinWei,
        path,
        userAddress,
        deadline
      );
    }

    return {
      hash: transaction.hash,
      from: userAddress,
      fromToken,
      toToken,
      amountIn,
      amountOutMin,
      timestamp: Date.now(),
      status: 'pending'
    };

  } catch (error) {
    console.error('Error in executeSwap:', error);
    throw error;
  }
}

module.exports = router;
