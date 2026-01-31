import React, { useState, useEffect } from 'react';
import WalletConnect from './WalletConnect';
import SwapInterface from './SwapInterface';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface DashboardState {
  activeTab: 'overview' | 'swap' | 'portfolio' | 'staking';
  wallet: any;
  marketData: any;
  portfolioData: any;
}

const KontourDashboard: React.FC = () => {
  const [state, setState] = useState<DashboardState>({
    activeTab: 'overview',
    wallet: null,
    marketData: null,
    portfolioData: null
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMarketData();
    const interval = setInterval(loadMarketData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadMarketData = async () => {
    try {
      const response = await fetch('http://localhost:3002/api/market/overview');
      const data = await response.json();
      setState(prev => ({ ...prev, marketData: data }));
    } catch (error) {
      console.error('Failed to load market data:', error);
    }
  };

  const handleWalletConnect = (walletData: any) => {
    setState(prev => ({ ...prev, wallet: walletData }));
    toast.success('Wallet connected successfully!');
  };

  const handleWalletDisconnect = () => {
    setState(prev => ({ ...prev, wallet: null }));
    toast.info('Wallet disconnected');
  };

  const switchTab = (tab: DashboardState['activeTab']) => {
    setState(prev => ({ ...prev, activeTab: tab }));
  };

  const formatCurrency = (value: number) => {
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  return (
    <div className="kontour-dashboard">
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />

      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="logo-section">
            <h1>
              <span className="gem-logo">💎</span>
              Kontour Coin
            </h1>
            <span className="tagline">Quantum-Enhanced Trading</span>
          </div>
          
          <div className="header-stats">
            {state.marketData && (
              <>
                <div className="stat-item">
                  <span className="label">KTR Price</span>
                  <span className="value">${state.marketData.kontour?.price?.toFixed(4) || '1.2500'}</span>
                  <span className={`change ${(state.marketData.kontour?.priceChange24h || 0) >= 0 ? 'positive' : 'negative'}`}>
                    {(state.marketData.kontour?.priceChange24h || 5.67) >= 0 ? '+' : ''}
                    {(state.marketData.kontour?.priceChange24h || 5.67).toFixed(2)}%
                  </span>
                </div>
                <div className="stat-item">
                  <span className="label">Market Cap</span>
                  <span className="value">{formatCurrency(state.marketData.kontour?.marketCap || 625000000)}</span>
                </div>
                <div className="stat-item">
                  <span className="label">24h Volume</span>
                  <span className="value">{formatCurrency(state.marketData.kontour?.volume24h || 15000000)}</span>
                </div>
              </>
            )}
          </div>

          <div className="wallet-section">
            <WalletConnect 
              onConnect={handleWalletConnect}
              onDisconnect={handleWalletDisconnect}
            />
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="dashboard-nav">
        <div className="nav-content">
          <button
            className={`nav-btn ${state.activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => switchTab('overview')}
          >
            <i className="fas fa-chart-line"></i>
            Overview
          </button>
          <button
            className={`nav-btn ${state.activeTab === 'swap' ? 'active' : ''}`}
            onClick={() => switchTab('swap')}
          >
            <i className="fas fa-exchange-alt"></i>
            Swap
          </button>
          <button
            className={`nav-btn ${state.activeTab === 'portfolio' ? 'active' : ''}`}
            onClick={() => switchTab('portfolio')}
          >
            <i className="fas fa-wallet"></i>
            Portfolio
          </button>
          <button
            className={`nav-btn ${state.activeTab === 'staking' ? 'active' : ''}`}
            onClick={() => switchTab('staking')}
          >
            <i className="fas fa-coins"></i>
            Staking
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="dashboard-main">
        {state.activeTab === 'overview' && (
          <div className="overview-content">
            <div className="overview-grid">
              <div className="overview-card">
                <h3>
                  <i className="fas fa-chart-area"></i>
                  Market Overview
                </h3>
                <div className="market-stats">
                  <div className="market-item">
                    <span>Total Value Locked</span>
                    <span className="value">$2.4B</span>
                  </div>
                  <div className="market-item">
                    <span>Active Traders</span>
                    <span className="value">125K</span>
                  </div>
                  <div className="market-item">
                    <span>AI Agents Active</span>
                    <span className="value">67</span>
                  </div>
                  <div className="market-item">
                    <span>Quantum Operations</span>
                    <span className="value">1,250</span>
                  </div>
                </div>
              </div>

              <div className="overview-card">
                <h3>
                  <i className="fas fa-robot"></i>
                  AI Performance
                </h3>
                <div className="ai-metrics">
                  <div className="metric">
                    <span>Success Rate</span>
                    <div className="progress-bar">
                      <div className="progress" style={{ width: '94.5%' }}></div>
                    </div>
                    <span>94.5%</span>
                  </div>
                  <div className="metric">
                    <span>Efficiency</span>
                    <div className="progress-bar">
                      <div className="progress" style={{ width: '87.3%' }}></div>
                    </div>
                    <span>87.3%</span>
                  </div>
                </div>
              </div>

              <div className="overview-card">
                <h3>
                  <i className="fas fa-atom"></i>
                  Quantum Status
                </h3>
                <div className="quantum-status">
                  <div className="status-item">
                    <span>Qubits Available</span>
                    <span className="value">64</span>
                  </div>
                  <div className="status-item">
                    <span>Fidelity</span>
                    <span className="value">98.7%</span>
                  </div>
                  <div className="status-item">
                    <span>Operations/sec</span>
                    <span className="value">1.2M</span>
                  </div>
                </div>
              </div>

              <div className="overview-card">
                <h3>
                  <i className="fas fa-building"></i>
                  Silicon Valley Data
                </h3>
                <div className="sv-data">
                  <div className="sv-item">
                    <span>Innovation Index</span>
                    <span className="value">87.3</span>
                  </div>
                  <div className="sv-item">
                    <span>AI Adoption Rate</span>
                    <span className="value">76.8%</span>
                  </div>
                  <div className="sv-item">
                    <span>Funding This Week</span>
                    <span className="value">$2.1B</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {state.activeTab === 'swap' && (
          <div className="swap-content">
            <SwapInterface wallet={state.wallet} />
          </div>
        )}

        {state.activeTab === 'portfolio' && (
          <div className="portfolio-content">
            <div className="portfolio-header">
              <h2>
                <i className="fas fa-wallet"></i>
                Portfolio Overview
              </h2>
              {state.wallet && (
                <div className="portfolio-summary">
                  <div className="summary-item">
                    <span>Total Value</span>
                    <span className="value">$30,000.00</span>
                  </div>
                  <div className="summary-item">
                    <span>24h P&L</span>
                    <span className="value positive">+$1,234.56 (+4.28%)</span>
                  </div>
                </div>
              )}
            </div>

            {!state.wallet ? (
              <div className="connect-prompt">
                <i className="fas fa-wallet"></i>
                <h3>Connect Your Wallet</h3>
                <p>Connect your wallet to view your portfolio and start trading</p>
              </div>
            ) : (
              <div className="portfolio-grid">
                <div className="asset-card">
                  <div className="asset-header">
                    <img src="/assets/kontour-logo.png" alt="KTR" />
                    <div className="asset-info">
                      <span className="symbol">KTR</span>
                      <span className="name">Kontour Coin</span>
                    </div>
                  </div>
                  <div className="asset-balance">
                    <span className="amount">8,000.00</span>
                    <span className="value">$10,000.00</span>
                  </div>
                </div>

                <div className="asset-card">
                  <div className="asset-header">
                    <img src="/assets/eth-logo.png" alt="ETH" />
                    <div className="asset-info">
                      <span className="symbol">ETH</span>
                      <span className="name">Ethereum</span>
                    </div>
                  </div>
                  <div className="asset-balance">
                    <span className="amount">2.8945</span>
                    <span className="value">$10,000.00</span>
                  </div>
                </div>

                <div className="asset-card">
                  <div className="asset-header">
                    <img src="/assets/btc-logo.png" alt="BTC" />
                    <div className="asset-info">
                      <span className="symbol">BTC</span>
                      <span className="name">Bitcoin</span>
                    </div>
                  </div>
                  <div className="asset-balance">
                    <span className="amount">0.2210</span>
                    <span className="value">$10,000.00</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {state.activeTab === 'staking' && (
          <div className="staking-content">
            <div className="staking-header">
              <h2>
                <i className="fas fa-coins"></i>
                Staking Rewards
              </h2>
              <p>Stake your KTR tokens to earn rewards and participate in governance</p>
            </div>

            <div className="staking-grid">
              <div className="staking-card">
                <h3>Flexible Staking</h3>
                <div className="apy">12.5% APY</div>
                <div className="features">
                  <div className="feature">✓ No lock-up period</div>
                  <div className="feature">✓ Daily rewards</div>
                  <div className="feature">✓ Instant unstaking</div>
                </div>
                <button className="stake-btn">Stake Now</button>
              </div>

              <div className="staking-card">
                <h3>Fixed Staking (30 days)</h3>
                <div className="apy">18.7% APY</div>
                <div className="features">
                  <div className="feature">✓ Higher rewards</div>
                  <div className="feature">✓ Governance voting</div>
                  <div className="feature">✓ Bonus multipliers</div>
                </div>
                <button className="stake-btn">Stake Now</button>
              </div>

              <div className="staking-card">
                <h3>Quantum Staking (90 days)</h3>
                <div className="apy">25.3% APY</div>
                <div className="features">
                  <div className="feature">✓ Maximum rewards</div>
                  <div className="feature">✓ Quantum-secured</div>
                  <div className="feature">✓ AI optimization</div>
                </div>
                <button className="stake-btn">Stake Now</button>
              </div>
            </div>
          </div>
        )}
      </main>

      <style jsx>{`
        .kontour-dashboard {
          min-height: 100vh;
          background: linear-gradient(135deg, #0b0e11 0%, #1e2329 100%);
          color: #ffffff;
          font-family: 'Inter', sans-serif;
        }

        .dashboard-header {
          background: rgba(30, 35, 41, 0.95);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid #2b3139;
          padding: 1rem 0;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .header-content {
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 2rem;
          gap: 2rem;
        }

        .logo-section h1 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, #8b5cf6, #a855f7, #9333ea);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .gem-logo {
          filter: hue-rotate(270deg) saturate(1.5) brightness(1.2);
          animation: gemPulseDashboard 2s ease-in-out infinite;
          text-shadow: 0 0 20px rgba(139, 92, 246, 0.6);
        }

        @keyframes gemPulseDashboard {
          0%, 100% {
            transform: scale(1);
            filter: hue-rotate(270deg) saturate(1.5) brightness(1.2);
          }
          50% {
            transform: scale(1.1);
            filter: hue-rotate(290deg) saturate(2) brightness(1.4);
          }
        }

        .tagline {
          font-size: 0.875rem;
          color: #848e9c;
        }

        .header-stats {
          display: flex;
          gap: 2rem;
          flex: 1;
          justify-content: center;
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
        }

        .stat-item .label {
          font-size: 0.75rem;
          color: #848e9c;
          text-transform: uppercase;
        }

        .stat-item .value {
          font-family: 'JetBrains Mono', monospace;
          font-weight: 600;
          font-size: 1rem;
        }

        .stat-item .change {
          font-size: 0.875rem;
          font-weight: 500;
        }

        .change.positive {
          color: #02c076;
        }

        .change.negative {
          color: #f6465d;
        }

        .dashboard-nav {
          background: #1e2329;
          border-bottom: 1px solid #2b3139;
        }

        .nav-content {
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          padding: 0 2rem;
        }

        .nav-btn {
          background: transparent;
          border: none;
          color: #848e9c;
          padding: 1rem 1.5rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 500;
          transition: all 0.3s ease;
          border-bottom: 2px solid transparent;
        }

        .nav-btn:hover {
          color: #ffffff;
          background: rgba(240, 185, 11, 0.1);
        }

        .nav-btn.active {
          color: #f0b90b;
          border-bottom-color: #f0b90b;
        }

        .dashboard-main {
          max-width: 1400px;
          margin: 0 auto;
          padding: 2rem;
        }

        .overview-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
        }

        .overview-card {
          background: #1e2329;
          border: 1px solid #2b3139;
          border-radius: 12px;
          padding: 2rem;
          transition: all 0.3s ease;
        }

        .overview-card:hover {
          background: #2b3139;
          transform: translateY(-2px);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }

        .overview-card h3 {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin: 0 0 1.5rem 0;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .market-stats,
        .quantum-status,
        .sv-data {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .market-item,
        .status-item,
        .sv-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .market-item .value,
        .status-item .value,
        .sv-item .value {
          font-family: 'JetBrains Mono', monospace;
          font-weight: 600;
          color: #f0b90b;
        }

        .ai-metrics {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .metric {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .progress-bar {
          width: 100%;
          height: 8px;
          background: #2b3139;
          border-radius: 4px;
          overflow: hidden;
        }

        .progress {
          height: 100%;
          background: linear-gradient(135deg, #02c076, #00d4aa);
          transition: width 0.3s ease;
        }

        .connect-prompt {
          text-align: center;
          padding: 4rem 2rem;
          color: #848e9c;
        }

        .connect-prompt i {
          font-size: 4rem;
          margin-bottom: 1rem;
          color: #2b3139;
        }

        .portfolio-grid,
        .staking-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
          margin-top: 2rem;
        }

        .asset-card,
        .staking-card {
          background: #1e2329;
          border: 1px solid #2b3139;
          border-radius: 12px;
          padding: 2rem;
          transition: all 0.3s ease;
        }

        .asset-card:hover,
        .staking-card:hover {
          background: #2b3139;
          transform: translateY(-2px);
        }

        .asset-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .asset-header img {
          width: 40px;
          height: 40px;
          border-radius: 50%;
        }

        .asset-info .symbol {
          font-weight: 600;
          font-size: 1.125rem;
        }

        .asset-info .name {
          color: #848e9c;
          font-size: 0.875rem;
        }

        .asset-balance {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .asset-balance .amount {
          font-family: 'JetBrains Mono', monospace;
          font-weight: 600;
        }

        .asset-balance .value {
          color: #f0b90b;
          font-weight: 600;
        }

        .staking-card h3 {
          margin: 0 0 1rem 0;
          font-size: 1.25rem;
        }

        .apy {
          font-size: 2rem;
          font-weight: 800;
          color: #02c076;
          margin-bottom: 1.5rem;
        }

        .features {
          margin-bottom: 2rem;
        }

        .feature {
          color: #848e9c;
          margin-bottom: 0.5rem;
        }

        .stake-btn {
          width: 100%;
          background: linear-gradient(135deg, #f0b90b, #fcd535);
          color: #0b0e11;
          border: none;
          padding: 1rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .stake-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(240, 185, 11, 0.3);
        }

        @media (max-width: 768px) {
          .header-content {
            flex-direction: column;
            gap: 1rem;
          }

          .header-stats {
            flex-direction: column;
            gap: 1rem;
          }

          .nav-content {
            overflow-x: auto;
          }

          .dashboard-main {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default KontourDashboard;
