import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

interface Block {
  number: number;
  hash: string;
  previousHash: string;
  timestamp: number;
  transactions: Transaction[];
  size: number;
  miner: string;
  difficulty: number;
  totalDifficulty: number;
  gasUsed: number;
  gasLimit: number;
  nonce: string;
  extraData: string;
  quantumSecurityScore: number;
}

interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  gas: number;
  gasPrice: string;
  nonce: number;
  input: string;
  timestamp: number;
  blockNumber: number;
  blockHash: string;
  status: 'success' | 'failed' | 'pending';
}

const BlockExplorerPage: React.FC = () => {
  const [view, setView] = useState<'blocks' | 'block-details' | 'transaction-details'>('blocks');
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const params = useParams<{ blockId?: string; txHash?: string }>();
  const navigate = useNavigate();
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
  
  // Fetch blocks for the main view
  useEffect(() => {
    if (view !== 'blocks') return;
    
    const fetchBlocks = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/blocks`, {
          params: { page: currentPage, limit: 10 }
        });
        
        setBlocks(response.data.blocks);
        setTotalPages(response.data.totalPages);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching blocks:', err);
        setError('Failed to load blocks. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchBlocks();
  }, [API_URL, currentPage, view]);
  
  // Handle URL parameters for direct navigation
  useEffect(() => {
    const fetchBlockDetails = async (blockId: string) => {
      try {
        setLoading(true);
        
        // Check if blockId is a number (block number) or a string (block hash)
        const isBlockNumber = /^\d+$/.test(blockId);
        const endpoint = isBlockNumber 
          ? `${API_URL}/blocks/number/${blockId}`
          : `${API_URL}/blocks/hash/${blockId}`;
        
        const response = await axios.get(endpoint);
        setSelectedBlock(response.data);
        setView('block-details');
        setLoading(false);
      } catch (err) {
        console.error('Error fetching block details:', err);
        setError('Failed to load block details. Please try again later.');
        setLoading(false);
        setView('blocks');
      }
    };
    
    const fetchTransactionDetails = async (txHash: string) => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/transactions/${txHash}`);
        setSelectedTransaction(response.data);
        setView('transaction-details');
        setLoading(false);
      } catch (err) {
        console.error('Error fetching transaction details:', err);
        setError('Failed to load transaction details. Please try again later.');
        setLoading(false);
        setView('blocks');
      }
    };
    
    if (params.blockId) {
      fetchBlockDetails(params.blockId);
    } else if (params.txHash) {
      fetchTransactionDetails(params.txHash);
    } else {
      setView('blocks');
    }
  }, [API_URL, params.blockId, params.txHash]);
  
  // Handle search
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchQuery.trim()) return;
    
    try {
      setLoading(true);
      
      // Check if search query is a block number, block hash, or transaction hash
      if (/^\d+$/.test(searchQuery)) {
        // Search by block number
        navigate(`/explorer/block/${searchQuery}`);
      } else if (searchQuery.startsWith('0x') && searchQuery.length === 66) {
        // Search by transaction hash
        navigate(`/explorer/tx/${searchQuery}`);
      } else if (searchQuery.startsWith('0x') && searchQuery.length === 66) {
        // Search by block hash
        navigate(`/explorer/block/${searchQuery}`);
      } else {
        setError('Invalid search query. Please enter a valid block number, block hash, or transaction hash.');
        setLoading(false);
      }
    } catch (err) {
      console.error('Error searching:', err);
      setError('Search failed. Please try again.');
      setLoading(false);
    }
  };
  
  // Format timestamp
  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };
  
  // Format address for display
  const formatAddress = (address: string, length = 8) => {
    if (!address) return '';
    return `${address.substring(0, 2 + length)}...${address.substring(address.length - length)}`;
  };
  
  // Format value (convert from wei to ether)
  const formatValue = (value: string) => {
    const valueInEther = parseFloat(value) / 1e18;
    return valueInEther.toFixed(6) + ' ETH';
  };
  
  // Handle pagination
  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setCurrentPage(newPage);
  };
  
  // Render blocks list view
  const renderBlocksList = () => {
    return (
      <div className="blocks-list">
        <h2>Latest Blocks</h2>
        
        {loading ? (
          <div className="loading">Loading blocks...</div>
        ) : blocks.length > 0 ? (
          <>
            <div className="blocks-table-container">
              <table className="blocks-table">
                <thead>
                  <tr>
                    <th>Block</th>
                    <th>Age</th>
                    <th>Transactions</th>
                    <th>Size</th>
                    <th>Miner</th>
                    <th>Gas Used</th>
                    <th>Quantum Security</th>
                  </tr>
                </thead>
                <tbody>
                  {blocks.map(block => (
                    <tr key={block.hash}>
                      <td>
                        <Link to={`/explorer/block/${block.number}`}>
                          {block.number}
                        </Link>
                      </td>
                      <td>{formatTimestamp(block.timestamp)}</td>
                      <td>{block.transactions.length}</td>
                      <td>{block.size} bytes</td>
                      <td className="address-cell">
                        {formatAddress(block.miner)}
                      </td>
                      <td>{block.gasUsed.toLocaleString()} / {block.gasLimit.toLocaleString()}</td>
                      <td>
                        <div className="quantum-score">
                          <div 
                            className="quantum-score-bar" 
                            style={{ width: `${block.quantumSecurityScore}%` }}
                          ></div>
                          <span>{block.quantumSecurityScore}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="pagination">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="btn btn-sm"
              >
                Previous
              </button>
              <span className="page-info">
                Page {currentPage} of {totalPages}
              </span>
              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="btn btn-sm"
              >
                Next
              </button>
            </div>
          </>
        ) : (
          <p>No blocks available</p>
        )}
      </div>
    );
  };
  
  // Render block details view
  const renderBlockDetails = () => {
    if (!selectedBlock) return null;
    
    return (
      <div className="block-details">
        <div className="back-link">
          <button 
            onClick={() => {
              setView('blocks');
              navigate('/explorer');
            }}
            className="btn btn-link"
          >
            ← Back to Blocks
          </button>
        </div>
        
        <h2>Block #{selectedBlock.number}</h2>
        
        <div className="detail-card">
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Block Hash</div>
              <div className="detail-value hash">{selectedBlock.hash}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Previous Block</div>
              <div className="detail-value hash">
                <Link to={`/explorer/block/${selectedBlock.number - 1}`}>
                  {selectedBlock.previousHash}
                </Link>
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Timestamp</div>
              <div className="detail-value">{formatTimestamp(selectedBlock.timestamp)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Transactions</div>
              <div className="detail-value">{selectedBlock.transactions.length}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Mined by</div>
              <div className="detail-value address">{selectedBlock.miner}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Size</div>
              <div className="detail-value">{selectedBlock.size} bytes</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Gas Used</div>
              <div className="detail-value">{selectedBlock.gasUsed.toLocaleString()} / {selectedBlock.gasLimit.toLocaleString()}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Difficulty</div>
              <div className="detail-value">{selectedBlock.difficulty.toLocaleString()}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Total Difficulty</div>
              <div className="detail-value">{selectedBlock.totalDifficulty.toLocaleString()}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Nonce</div>
              <div className="detail-value">{selectedBlock.nonce}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Extra Data</div>
              <div className="detail-value">{selectedBlock.extraData}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Quantum Security Score</div>
              <div className="detail-value">
                <div className="quantum-score">
                  <div 
                    className="quantum-score-bar" 
                    style={{ width: `${selectedBlock.quantumSecurityScore}%` }}
                  ></div>
                  <span>{selectedBlock.quantumSecurityScore}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="transactions-section">
          <h3>Transactions ({selectedBlock.transactions.length})</h3>
          
          {selectedBlock.transactions.length > 0 ? (
            <div className="transactions-table-container">
              <table className="transactions-table">
                <thead>
                  <tr>
                    <th>Transaction Hash</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Value</th>
                    <th>Gas</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedBlock.transactions.map(tx => (
                    <tr key={tx.hash}>
                      <td className="hash-cell">
                        <Link to={`/explorer/tx/${tx.hash}`}>
                          {formatAddress(tx.hash, 16)}
                        </Link>
                      </td>
                      <td className="address-cell">
                        {formatAddress(tx.from)}
                      </td>
                      <td className="address-cell">
                        {formatAddress(tx.to)}
                      </td>
                      <td>{formatValue(tx.value)}</td>
                      <td>{tx.gas.toLocaleString()}</td>
                      <td>
                        <span className={`status status-${tx.status}`}>
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No transactions in this block</p>
          )}
        </div>
      </div>
    );
  };
  
  // Render transaction details view
  const renderTransactionDetails = () => {
    if (!selectedTransaction) return null;
    
    return (
      <div className="transaction-details">
        <div className="back-link">
          <button 
            onClick={() => {
              if (selectedBlock) {
                setView('block-details');
                navigate(`/explorer/block/${selectedTransaction.blockNumber}`);
              } else {
                setView('blocks');
                navigate('/explorer');
              }
            }}
            className="btn btn-link"
          >
            {selectedBlock 
              ? `← Back to Block #${selectedTransaction.blockNumber}` 
              : '← Back to Blocks'
            }
          </button>
        </div>
        
        <h2>Transaction Details</h2>
        
        <div className="detail-card">
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Transaction Hash</div>
              <div className="detail-value hash">{selectedTransaction.hash}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Status</div>
              <div className="detail-value">
                <span className={`status status-${selectedTransaction.status}`}>
                  {selectedTransaction.status}
                </span>
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Block</div>
              <div className="detail-value">
                <Link to={`/explorer/block/${selectedTransaction.blockNumber}`}>
                  {selectedTransaction.blockNumber}
                </Link>
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Timestamp</div>
              <div className="detail-value">{formatTimestamp(selectedTransaction.timestamp)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">From</div>
              <div className="detail-value address">{selectedTransaction.from}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">To</div>
              <div className="detail-value address">{selectedTransaction.to}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Value</div>
              <div className="detail-value">{formatValue(selectedTransaction.value)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Gas</div>
              <div className="detail-value">{selectedTransaction.gas.toLocaleString()}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Gas Price</div>
              <div className="detail-value">{selectedTransaction.gasPrice} Wei</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Nonce</div>
              <div className="detail-value">{selectedTransaction.nonce}</div>
            </div>
          </div>
        </div>
        
        {selectedTransaction.input && selectedTransaction.input !== '0x' && (
          <div className="input-data">
            <h3>Input Data</h3>
            <div className="code-block">
              <pre>{selectedTransaction.input}</pre>
            </div>
          </div>
        )}
      </div>
    );
  };
  
  return (
    <div className="block-explorer-page">
      <div className="explorer-header">
        <h1>Quantum Blockchain Explorer</h1>
        
        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Block Number, Block Hash, or Transaction Hash"
            className="search-input"
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="explorer-content">
        {view === 'blocks' && renderBlocksList()}
        {view === 'block-details' && renderBlockDetails()}
        {view === 'transaction-details' && renderTransactionDetails()}
      </div>
    </div>
  );
};

export default BlockExplorerPage;