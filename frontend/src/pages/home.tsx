import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const HomePage: React.FC = () => {
  const [stats, setStats] = useState({
    activeNodes: 0,
    totalTransactions: 0,
    quantumSecurityScore: 0,
    blockchainHealth: 0
  });
  const [latestBlocks, setLatestBlocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch network statistics
        const statsResponse = await axios.get(`${API_URL}/stats`);
        setStats(statsResponse.data);
        
        // Fetch latest blocks
        const blocksResponse = await axios.get(`${API_URL}/blocks/latest`);
        setLatestBlocks(blocksResponse.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchDashboardData();
    
    // Refresh data every minute
    const intervalId = setInterval(fetchDashboardData, 60000);
    
    return () => clearInterval(intervalId);
  }, [API_URL]);

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <h1>Quantum Blockchain Platform</h1>
          <p>Secure, scalable, and quantum-resistant blockchain technology</p>
          <div className="hero-buttons">
            <Link to="/wallet" className="btn btn-primary">Open Wallet</Link>
            <Link to="/explorer" className="btn btn-secondary">Explore Blockchain</Link>
          </div>
        </div>
      </section>
      
      {error && <div className="error-message">{error}</div>}
      
      <section className="stats-section">
        <h2>Network Statistics</h2>
        {loading ? (
          <div className="loading">Loading statistics...</div>
        ) : (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Active Nodes</h3>
              <div className="stat-value">{stats.activeNodes}</div>
            </div>
            <div className="stat-card">
              <h3>Total Transactions</h3>
              <div className="stat-value">{stats.totalTransactions.toLocaleString()}</div>
            </div>
            <div className="stat-card">
              <h3>Quantum Security</h3>
              <div className="stat-value">{stats.quantumSecurityScore}%</div>
              <div className="progress-bar">
                <div 
                  className="progress" 
                  style={{ width: `${stats.quantumSecurityScore}%` }}
                ></div>
              </div>
            </div>
            <div className="stat-card">
              <h3>Network Health</h3>
              <div className="stat-value">{stats.blockchainHealth}%</div>
              <div className="progress-bar">
                <div 
                  className="progress" 
                  style={{ width: `${stats.blockchainHealth}%` }}
                ></div>
              </div>
            </div>
          </div>
        )}
      </section>
      
      <section className="latest-blocks">
        <h2>Latest Blocks</h2>
        {loading ? (
          <div className="loading">Loading blocks...</div>
        ) : latestBlocks.length > 0 ? (
          <div className="blocks-table-container">
            <table className="blocks-table">
              <thead>
                <tr>
                  <th>Block #</th>
                  <th>Timestamp</th>
                  <th>Transactions</th>
                  <th>Size</th>
                  <th>Hash</th>
                </tr>
              </thead>
              <tbody>
                {latestBlocks.map(block => (
                  <tr key={block.hash}>
                    <td>
                      <Link to={`/explorer/block/${block.number}`}>
                        {block.number}
                      </Link>
                    </td>
                    <td>{new Date(block.timestamp * 1000).toLocaleString()}</td>
                    <td>{block.transactions.length}</td>
                    <td>{block.size} bytes</td>
                    <td className="hash-cell">
                      <Link to={`/explorer/block/${block.hash}`}>
                        {block.hash.substring(0, 10)}...
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No blocks available</p>
        )}
        <div className="view-more">
          <Link to="/explorer" className="btn btn-outline">View All Blocks</Link>
        </div>
      </section>
      
      <section className="features-section">
        <h2>Platform Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <h3>Quantum-Resistant Security</h3>
            <p>Advanced cryptographic algorithms designed to withstand quantum computing attacks</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>High Performance</h3>
            <p>Optimized consensus mechanism for fast transaction processing</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔄</div>
            <h3>Cross-Chain Compatibility</h3>
            <p>Seamless integration with other blockchain networks</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Advanced Analytics</h3>
            <p>Real-time insights and visualization of blockchain data</p>
          </div>
        </div>
      </section>
      
      <section className="get-started">
        <h2>Get Started Today</h2>
        <p>Join our quantum-secure blockchain network and experience the future of distributed ledger technology</p>
        <div className="get-started-buttons">
          <Link to="/wallet" className="btn btn-primary">Create Wallet</Link>
          <Link to="/ai-lab" className="btn btn-secondary">Explore AI Lab</Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;