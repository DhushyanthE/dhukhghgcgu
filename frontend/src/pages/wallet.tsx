import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ethers } from 'ethers';

// Assuming we have a Web3Context for wallet connection
// If not, we would need to create one
interface Web3ContextType {
  account: string | null;
  balance: string;
  isConnected: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  provider: ethers.providers.Web3Provider | null;
}

// Mock Web3Context for demonstration
const Web3Context = React.createContext<Web3ContextType>({
  account: null,
  balance: '0',
  isConnected: false,
  connectWallet: async () => {},
  disconnectWallet: () => {},
  provider: null
});

interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  timestamp: number;
  blockNumber: number;
  status: 'success' | 'failed' | 'pending';
  type: 'sent' | 'received';
}

interface Token {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  balance: string;
  price: number;
  change24h: number;
  logoUrl: string;
}

const WalletPage: React.FC = () => {
  const { account, balance, isConnected, connectWallet, disconnectWallet, provider } = useContext(Web3Context);
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'assets' | 'activity'>('assets');
  const [sendAmount, setSendAmount] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [showSendForm, setShowSendForm] = useState(false);
  const [sendingTransaction, setSendingTransaction] = useState(false);
  const [transactionHash, setTransactionHash] = useState<string | null>(null);
  
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
  
  // Fetch account data when connected
  useEffect(() => {
    if (!isConnected || !account) return;
    
    const fetchAccountData = async () => {
      try {
        setLoading(true);
        
        // Fetch transactions
        const txResponse = await axios.get(`${API_URL}/transactions/account/${account}`);
        setTransactions(txResponse.data);
        
        // Fetch tokens
        const tokensResponse = await axios.get(`${API_URL}/tokens/account/${account}`);
        setTokens(tokensResponse.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching account data:', err);
        setError('Failed to load account data. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchAccountData();
  }, [API_URL, account, isConnected]);
  
  // Format address for display
  const formatAddress = (address: string) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };
  
  // Format value (convert from wei to ether)
  const formatValue = (value: string) => {
    const valueInEther = parseFloat(value) / 1e18;
    return valueInEther.toFixed(6);
  };
  
  // Calculate total portfolio value
  const calculateTotalValue = () => {
    return tokens.reduce((total, token) => {
      const tokenValue = parseFloat(token.balance) * token.price / Math.pow(10, token.decimals);
      return total + tokenValue;
    }, parseFloat(balance) * (tokens.find(t => t.symbol === 'ETH')?.price || 0));
  };
  
  // Handle send transaction
  const handleSendTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!provider || !account) {
      setError('Wallet not connected');
      return;
    }
    
    if (!recipientAddress || !sendAmount) {
      setError('Please enter recipient address and amount');
      return;
    }
    
    try {
      setSendingTransaction(true);
      
      const signer = provider.getSigner();
      const amountWei = ethers.utils.parseEther(sendAmount);
      
      const tx = await signer.sendTransaction({
        to: recipientAddress,
        value: amountWei
      });
      
      setTransactionHash(tx.hash);
      
      // Wait for transaction to be mined
      await tx.wait();
      
      // Reset form
      setSendAmount('');
      setRecipientAddress('');
      setShowSendForm(false);
      setTransactionHash(null);
      
      // Refresh transactions
      const txResponse = await axios.get(`${API_URL}/transactions/account/${account}`);
      setTransactions(txResponse.data);
      
    } catch (err) {
      console.error('Error sending transaction:', err);
      setError('Failed to send transaction. Please try again.');
    } finally {
      setSendingTransaction(false);
    }
  };
  
  // Render wallet connection prompt
  const renderConnectWallet = () => {
    return (
      <div className="connect-wallet">
        <div className="connect-wallet-content">
          <h2>Connect Your Wallet</h2>
          <p>Connect your wallet to view your assets and activity</p>
          <button 
            className="btn btn-primary btn-lg"
            onClick={connectWallet}
          >
            Connect Wallet
          </button>
        </div>
      </div>
    );
  };
  
  // Render assets tab
  const renderAssetsTab = () => {
    return (
      <div className="assets-tab">
        <div className="portfolio-summary">
          <div className="portfolio-value">
            <h3>Total Portfolio Value</h3>
            <div className="value">
              ${calculateTotalValue().toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
          
          <div className="wallet-actions">
            <button 
              className="btn btn-primary"
              onClick={() => setShowSendForm(true)}
            >
              Send
            </button>
            <button className="btn btn-secondary">
              Receive
            </button>
            <button className="btn btn-outline">
              Swap
            </button>
          </div>
        </div>
        
        <div className="assets-list">
          <h3>Your Assets</h3>
          
          {loading ? (
            <div className="loading">Loading assets...</div>
          ) : tokens.length > 0 ? (
            <div className="tokens-table-container">
              <table className="tokens-table">
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Balance</th>
                    <th>Price</th>
                    <th>Value</th>
                    <th>24h Change</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Native token (ETH) */}
                  <tr>
                    <td className="token-info">
                      <img src="/images/eth-logo.svg" alt="ETH" className="token-logo" />
                      <div>
                        <div className="token-name">Ethereum</div>
                        <div className="token-symbol">ETH</div>
                      </div>
                    </td>
                    <td>{formatValue(balance)} ETH</td>
                    <td>${tokens.find(t => t.symbol === 'ETH')?.price.toFixed(2) || '0.00'}</td>
                    <td>
                      ${(parseFloat(balance) * (tokens.find(t => t.symbol === 'ETH')?.price || 0)).toFixed(2)}
                    </td>
                    <td className={tokens.find(t => t.symbol === 'ETH')?.change24h >= 0 ? 'positive' : 'negative'}>
                      {tokens.find(t => t.symbol === 'ETH')?.change24h.toFixed(2)}%
                    </td>
                  </tr>
                  
                  {/* Other tokens */}
                  {tokens.filter(token => token.symbol !== 'ETH').map(token => (
                    <tr key={token.address}>
                      <td className="token-info">
                        <img src={token.logoUrl} alt={token.symbol} className="token-logo" />
                        <div>
                          <div className="token-name">{token.name}</div>
                          <div className="token-symbol">{token.symbol}</div>
                        </div>
                      </td>
                      <td>
                        {(parseFloat(token.balance) / Math.pow(10, token.decimals)).toFixed(6)} {token.symbol}
                      </td>
                      <td>${token.price.toFixed(2)}</td>
                      <td>
                        ${((parseFloat(token.balance) / Math.pow(10, token.decimals)) * token.price).toFixed(2)}
                      </td>
                      <td className={token.change24h >= 0 ? 'positive' : 'negative'}>
                        {token.change24h.toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No assets found</p>
          )}
        </div>
      </div>
    );
  };
  
  // Render activity tab
  const renderActivityTab = () => {
    return (
      <div className="activity-tab">
        <h3>Transaction History</h3>
        
        {loading ? (
          <div className="loading">Loading transactions...</div>
        ) : transactions.length > 0 ? (
          <div className="transactions-table-container">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>From/To</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(tx => (
                  <tr key={tx.hash}>
                    <td>
                      <span className={`tx-type ${tx.type}`}>
                        {tx.type === 'sent' ? 'Sent' : 'Received'}
                      </span>
                    </td>
                    <td>{new Date(tx.timestamp * 1000).toLocaleString()}</td>
                    <td className={tx.type === 'sent' ? 'negative' : 'positive'}>
                      {tx.type === 'sent' ? '-' : '+'}{formatValue(tx.value)} ETH
                    </td>
                    <td>
                      {tx.type === 'sent' 
                        ? formatAddress(tx.to)
                        : formatAddress(tx.from)
                      }
                    </td>
                    <td>
                      <span className={`status status-${tx.status}`}>
                        {tx.status}
                      </span>
                    </td>
                    <td>
                      <Link to={`/explorer/tx/${tx.hash}`} className="btn btn-sm btn-link">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No transactions found</p>
        )}
      </div>
    );
  };
  
  // Render send form
  const renderSendForm = () => {
    return (
      <div className="send-form-overlay">
        <div className="send-form-container">
          <div className="send-form-header">
            <h3>Send ETH</h3>
            <button 
              className="close-btn"
              onClick={() => {
                setShowSendForm(false);
                setTransactionHash(null);
                setError(null);
              }}
            >
              &times;
            </button>
          </div>
          
          {transactionHash ? (
            <div className="transaction-success">
              <div className="success-icon">✓</div>
              <h4>Transaction Submitted</h4>
              <p>Your transaction has been submitted to the network.</p>
              <div className="tx-hash">
                <span>Transaction Hash:</span>
                <Link to={`/explorer/tx/${transactionHash}`}>
                  {formatAddress(transactionHash)}
                </Link>
              </div>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setShowSendForm(false);
                  setTransactionHash(null);
                }}
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSendTransaction}>
              {error && <div className="error-message">{error}</div>}
              
              <div className="form-group">
                <label htmlFor="recipient-address">Recipient Address</label>
                <input
                  id="recipient-address"
                  type="text"
                  value={recipientAddress}
                  onChange={(e) => setRecipientAddress(e.target.value)}
                  placeholder="0x..."
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="send-amount">Amount (ETH)</label>
                <div className="amount-input-container">
                  <input
                    id="send-amount"
                    type="number"
                    step="0.000001"
                    min="0"
                    value={sendAmount}
                    onChange={(e) => setSendAmount(e.target.value)}
                    placeholder="0.0"
                    required
                  />
                  <div className="balance-info">
                    Balance: {formatValue(balance)} ETH
                  </div>
                </div>
              </div>
              
              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowSendForm(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={sendingTransaction}
                >
                  {sendingTransaction ? 'Sending...' : 'Send'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  };
  
  return (
    <div className="wallet-page">
      <h1>Quantum Wallet</h1>
      
      {!isConnected ? (
        renderConnectWallet()
      ) : (
        <div className="wallet-container">
          <div className="wallet-header">
            <div className="account-info">
              <div className="account-address">
                {formatAddress(account || '')}
                <button className="copy-btn" onClick={() => navigator.clipboard.writeText(account || '')}>
                  Copy
                </button>
              </div>
              <div className="account-balance">
                {formatValue(balance)} ETH
              </div>
            </div>
            
            <button 
              className="disconnect-btn"
              onClick={disconnectWallet}
            >
              Disconnect
            </button>
          </div>
          
          <div className="wallet-tabs">
            <div className="tab-buttons">
              <button 
                className={`tab-btn ${activeTab === 'assets' ? 'active' : ''}`}
                onClick={() => setActiveTab('assets')}
              >
                Assets
              </button>
              <button 
                className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
                onClick={() => setActiveTab('activity')}
              >
                Activity
              </button>
            </div>
            
            <div className="tab-content">
              {activeTab === 'assets' && renderAssetsTab()}
              {activeTab === 'activity' && renderActivityTab()}
            </div>
          </div>
        </div>
      )}
      
      {showSendForm && renderSendForm()}
    </div>
  );
};

export default WalletPage;