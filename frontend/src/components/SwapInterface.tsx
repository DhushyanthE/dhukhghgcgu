import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { toast } from 'react-toastify';

interface Token {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  logoURI: string;
  balance?: string;
}

interface SwapState {
  fromToken: Token | null;
  toToken: Token | null;
  fromAmount: string;
  toAmount: string;
  slippage: number;
  gasPrice: string;
  loading: boolean;
}

const SwapInterface: React.FC<{ wallet: any }> = ({ wallet }) => {
  const [swapState, setSwapState] = useState<SwapState>({
    fromToken: null,
    toToken: null,
    fromAmount: '',
    toAmount: '',
    slippage: 0.5,
    gasPrice: '20',
    loading: false
  });

  const [tokens] = useState<Token[]>([
    {
      symbol: 'KTR',
      name: 'Kontour Coin',
      address: '0x1234567890123456789012345678901234567890',
      decimals: 18,
      logoURI: '/assets/kontour-logo.png'
    },
    {
      symbol: 'ETH',
      name: 'Ethereum',
      address: '0x0000000000000000000000000000000000000000',
      decimals: 18,
      logoURI: '/assets/eth-logo.png'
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
    },
    {
      symbol: 'BNB',
      name: 'Binance Coin',
      address: '0xB8c77482e45F1F44dE1745F52C74426C631bDD52',
      decimals: 18,
      logoURI: '/assets/bnb-logo.png'
    },
    {
      symbol: 'MATIC',
      name: 'Polygon',
      address: '0x7D1AfA7B718fb893dB30A3aBc0Cfc608AaCfeBB0',
      decimals: 18,
      logoURI: '/assets/matic-logo.png'
    }
  ]);

  const [showTokenSelector, setShowTokenSelector] = useState<'from' | 'to' | null>(null);
  const [priceImpact, setPriceImpact] = useState<number>(0);
  const [exchangeRate, setExchangeRate] = useState<string>('');

  useEffect(() => {
    if (swapState.fromToken && swapState.toToken && swapState.fromAmount) {
      calculateSwapAmount();
    }
  }, [swapState.fromAmount, swapState.fromToken, swapState.toToken]);

  const calculateSwapAmount = async () => {
    if (!swapState.fromToken || !swapState.toToken || !swapState.fromAmount) return;

    try {
      // Simulate price calculation (in real implementation, use DEX APIs like 1inch, Uniswap)
      const mockRate = Math.random() * 2000 + 1000; // Mock exchange rate
      const toAmount = (parseFloat(swapState.fromAmount) * mockRate).toFixed(6);
      
      setSwapState(prev => ({ ...prev, toAmount }));
      setExchangeRate(`1 ${swapState.fromToken.symbol} = ${mockRate.toFixed(2)} ${swapState.toToken.symbol}`);
      setPriceImpact(Math.random() * 2); // Mock price impact
    } catch (error) {
      console.error('Error calculating swap amount:', error);
    }
  };

  const selectToken = (token: Token, type: 'from' | 'to') => {
    if (type === 'from') {
      setSwapState(prev => ({ ...prev, fromToken: token }));
    } else {
      setSwapState(prev => ({ ...prev, toToken: token }));
    }
    setShowTokenSelector(null);
  };

  const swapTokens = () => {
    setSwapState(prev => ({
      ...prev,
      fromToken: prev.toToken,
      toToken: prev.fromToken,
      fromAmount: prev.toAmount,
      toAmount: prev.fromAmount
    }));
  };

  const executeSwap = async () => {
    if (!wallet.connected || !swapState.fromToken || !swapState.toToken) {
      toast.error('Please connect wallet and select tokens');
      return;
    }

    try {
      setSwapState(prev => ({ ...prev, loading: true }));

      // In real implementation, interact with DEX smart contracts
      // This is a simulation
      await new Promise(resolve => setTimeout(resolve, 3000));

      toast.success(`Successfully swapped ${swapState.fromAmount} ${swapState.fromToken.symbol} for ${swapState.toAmount} ${swapState.toToken.symbol}`);
      
      // Reset form
      setSwapState(prev => ({
        ...prev,
        fromAmount: '',
        toAmount: '',
        loading: false
      }));

    } catch (error) {
      console.error('Swap failed:', error);
      toast.error('Swap failed. Please try again.');
      setSwapState(prev => ({ ...prev, loading: false }));
    }
  };

  const isSwapReady = () => {
    return (
      wallet.connected &&
      swapState.fromToken &&
      swapState.toToken &&
      swapState.fromAmount &&
      parseFloat(swapState.fromAmount) > 0 &&
      !swapState.loading
    );
  };

  return (
    <div className="swap-interface">
      <div className="swap-header">
        <h2>
          <i className="fas fa-exchange-alt"></i>
          Swap Tokens
        </h2>
        <div className="swap-settings">
          <button className="settings-btn">
            <i className="fas fa-cog"></i>
          </button>
        </div>
      </div>

      <div className="swap-container">
        {/* From Token */}
        <div className="token-input-container">
          <div className="token-input-header">
            <span>From</span>
            <span className="balance">
              Balance: {swapState.fromToken?.balance || '0.00'}
            </span>
          </div>
          <div className="token-input">
            <input
              type="number"
              placeholder="0.0"
              value={swapState.fromAmount}
              onChange={(e) => setSwapState(prev => ({ ...prev, fromAmount: e.target.value }))}
              className="amount-input"
            />
            <button
              onClick={() => setShowTokenSelector('from')}
              className="token-selector"
            >
              {swapState.fromToken ? (
                <>
                  <img src={swapState.fromToken.logoURI} alt={swapState.fromToken.symbol} />
                  <span>{swapState.fromToken.symbol}</span>
                </>
              ) : (
                <span>Select Token</span>
              )}
              <i className="fas fa-chevron-down"></i>
            </button>
          </div>
        </div>

        {/* Swap Button */}
        <div className="swap-arrow-container">
          <button onClick={swapTokens} className="swap-arrow-btn">
            <i className="fas fa-arrow-down"></i>
          </button>
        </div>

        {/* To Token */}
        <div className="token-input-container">
          <div className="token-input-header">
            <span>To</span>
            <span className="balance">
              Balance: {swapState.toToken?.balance || '0.00'}
            </span>
          </div>
          <div className="token-input">
            <input
              type="number"
              placeholder="0.0"
              value={swapState.toAmount}
              readOnly
              className="amount-input"
            />
            <button
              onClick={() => setShowTokenSelector('to')}
              className="token-selector"
            >
              {swapState.toToken ? (
                <>
                  <img src={swapState.toToken.logoURI} alt={swapState.toToken.symbol} />
                  <span>{swapState.toToken.symbol}</span>
                </>
              ) : (
                <span>Select Token</span>
              )}
              <i className="fas fa-chevron-down"></i>
            </button>
          </div>
        </div>

        {/* Swap Details */}
        {exchangeRate && (
          <div className="swap-details">
            <div className="detail-row">
              <span>Exchange Rate</span>
              <span>{exchangeRate}</span>
            </div>
            <div className="detail-row">
              <span>Price Impact</span>
              <span className={priceImpact > 1 ? 'warning' : 'success'}>
                {priceImpact.toFixed(2)}%
              </span>
            </div>
            <div className="detail-row">
              <span>Slippage Tolerance</span>
              <span>{swapState.slippage}%</span>
            </div>
          </div>
        )}

        {/* Swap Button */}
        <button
          onClick={executeSwap}
          disabled={!isSwapReady()}
          className="swap-execute-btn"
        >
          {swapState.loading ? (
            <>
              <div className="loading-spinner"></div>
              Swapping...
            </>
          ) : !wallet.connected ? (
            'Connect Wallet'
          ) : !swapState.fromToken || !swapState.toToken ? (
            'Select Tokens'
          ) : !swapState.fromAmount ? (
            'Enter Amount'
          ) : (
            `Swap ${swapState.fromToken?.symbol} for ${swapState.toToken?.symbol}`
          )}
        </button>
      </div>

      {/* Token Selector Modal */}
      {showTokenSelector && (
        <div className="token-selector-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Select Token</h3>
              <button
                onClick={() => setShowTokenSelector(null)}
                className="close-btn"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="token-list">
              {tokens.map((token) => (
                <button
                  key={token.address}
                  onClick={() => selectToken(token, showTokenSelector)}
                  className="token-item"
                >
                  <img src={token.logoURI} alt={token.symbol} />
                  <div className="token-info">
                    <div className="token-symbol">{token.symbol}</div>
                    <div className="token-name">{token.name}</div>
                  </div>
                  <div className="token-balance">
                    {token.balance || '0.00'}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .swap-interface {
          max-width: 480px;
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          padding: 2rem;
          backdrop-filter: blur(20px);
        }

        .swap-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .swap-header h2 {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0;
        }

        .settings-btn {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
          padding: 0.5rem;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .settings-btn:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        .swap-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .token-input-container {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 1.5rem;
        }

        .token-input-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          font-size: 0.875rem;
          color: rgba(255, 255, 255, 0.7);
        }

        .token-input {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .amount-input {
          flex: 1;
          background: transparent;
          border: none;
          color: white;
          font-size: 1.5rem;
          font-weight: 600;
          outline: none;
          font-family: 'JetBrains Mono', monospace;
        }

        .amount-input::placeholder {
          color: rgba(255, 255, 255, 0.3);
        }

        .token-selector {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
          padding: 0.75rem 1rem;
          border-radius: 12px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.3s ease;
          min-width: 120px;
        }

        .token-selector:hover {
          background: rgba(255, 255, 255, 0.15);
        }

        .token-selector img {
          width: 24px;
          height: 24px;
          border-radius: 50%;
        }

        .swap-arrow-container {
          display: flex;
          justify-content: center;
          margin: -0.5rem 0;
          z-index: 1;
        }

        .swap-arrow-btn {
          background: rgba(255, 255, 255, 0.1);
          border: 2px solid rgba(255, 255, 255, 0.2);
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .swap-arrow-btn:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: rotate(180deg);
        }

        .swap-details {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 1rem;
          margin-top: 1rem;
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
          font-size: 0.875rem;
        }

        .detail-row:last-child {
          margin-bottom: 0;
        }

        .detail-row .warning {
          color: #f59e0b;
        }

        .detail-row .success {
          color: #10b981;
        }

        .swap-execute-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 1.25rem;
          border-radius: 16px;
          font-weight: 600;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .swap-execute-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
        }

        .swap-execute-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .loading-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        .token-selector-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          background: rgba(15, 15, 35, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          padding: 2rem;
          max-width: 400px;
          width: 90%;
          max-height: 80vh;
          overflow-y: auto;
          backdrop-filter: blur(20px);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .modal-header h3 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 700;
        }

        .close-btn {
          background: transparent;
          border: none;
          color: rgba(255, 255, 255, 0.7);
          font-size: 1.25rem;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .close-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: white;
        }

        .token-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .token-item {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          padding: 1rem;
          border-radius: 12px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 1rem;
          transition: all 0.3s ease;
          text-align: left;
        }

        .token-item:hover {
          background: rgba(255, 255, 255, 0.1);
          transform: translateY(-1px);
        }

        .token-item img {
          width: 32px;
          height: 32px;
          border-radius: 50%;
        }

        .token-info {
          flex: 1;
        }

        .token-symbol {
          font-weight: 600;
          font-size: 1rem;
        }

        .token-name {
          font-size: 0.875rem;
          color: rgba(255, 255, 255, 0.7);
        }

        .token-balance {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.875rem;
          color: rgba(255, 255, 255, 0.8);
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .swap-interface {
            margin: 1rem;
            padding: 1.5rem;
          }

          .modal-content {
            margin: 1rem;
            padding: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default SwapInterface;
