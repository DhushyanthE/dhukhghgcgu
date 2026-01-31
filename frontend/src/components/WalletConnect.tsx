import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import Web3Modal from 'web3modal';
import WalletConnectProvider from '@walletconnect/web3-provider';
import { toast } from 'react-toastify';

interface WalletState {
  address: string;
  balance: string;
  chainId: number;
  provider: any;
  signer: any;
  connected: boolean;
}

const WalletConnect: React.FC = () => {
  const [wallet, setWallet] = useState<WalletState>({
    address: '',
    balance: '0',
    chainId: 0,
    provider: null,
    signer: null,
    connected: false
  });

  const [web3Modal, setWeb3Modal] = useState<Web3Modal | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const providerOptions = {
      walletconnect: {
        package: WalletConnectProvider,
        options: {
          infuraId: process.env.REACT_APP_INFURA_ID || "your-infura-id"
        }
      }
    };

    const modal = new Web3Modal({
      network: "mainnet",
      cacheProvider: true,
      providerOptions
    });

    setWeb3Modal(modal);

    // Auto-connect if previously connected
    if (modal.cachedProvider) {
      connectWallet();
    }
  }, []);

  const connectWallet = async () => {
    if (!web3Modal) return;

    try {
      setLoading(true);
      const instance = await web3Modal.connect();
      const provider = new ethers.providers.Web3Provider(instance);
      const signer = provider.getSigner();
      const address = await signer.getAddress();
      const balance = await provider.getBalance(address);
      const network = await provider.getNetwork();

      setWallet({
        address,
        balance: ethers.utils.formatEther(balance),
        chainId: network.chainId,
        provider,
        signer,
        connected: true
      });

      toast.success('Wallet connected successfully!');

      // Listen for account changes
      instance.on("accountsChanged", (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          setWallet(prev => ({ ...prev, address: accounts[0] }));
        }
      });

      // Listen for chain changes
      instance.on("chainChanged", (chainId: string) => {
        setWallet(prev => ({ ...prev, chainId: parseInt(chainId, 16) }));
      });

      // Listen for disconnect
      instance.on("disconnect", () => {
        disconnectWallet();
      });

    } catch (error) {
      console.error('Failed to connect wallet:', error);
      toast.error('Failed to connect wallet');
    } finally {
      setLoading(false);
    }
  };

  const disconnectWallet = async () => {
    if (web3Modal) {
      web3Modal.clearCachedProvider();
    }

    setWallet({
      address: '',
      balance: '0',
      chainId: 0,
      provider: null,
      signer: null,
      connected: false
    });

    toast.info('Wallet disconnected');
  };

  const switchNetwork = async (chainId: number) => {
    if (!wallet.provider) return;

    try {
      await wallet.provider.send('wallet_switchEthereumChain', [
        { chainId: `0x${chainId.toString(16)}` }
      ]);
    } catch (error: any) {
      if (error.code === 4902) {
        // Network not added, add it
        const networkData = getNetworkData(chainId);
        if (networkData) {
          await wallet.provider.send('wallet_addEthereumChain', [networkData]);
        }
      }
    }
  };

  const getNetworkData = (chainId: number) => {
    const networks: { [key: number]: any } = {
      1: {
        chainId: '0x1',
        chainName: 'Ethereum Mainnet',
        nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
        rpcUrls: ['https://mainnet.infura.io/v3/'],
        blockExplorerUrls: ['https://etherscan.io/']
      },
      137: {
        chainId: '0x89',
        chainName: 'Polygon Mainnet',
        nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
        rpcUrls: ['https://polygon-rpc.com/'],
        blockExplorerUrls: ['https://polygonscan.com/']
      },
      56: {
        chainId: '0x38',
        chainName: 'Binance Smart Chain',
        nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
        rpcUrls: ['https://bsc-dataseed.binance.org/'],
        blockExplorerUrls: ['https://bscscan.com/']
      }
    };
    return networks[chainId];
  };

  const getNetworkName = (chainId: number) => {
    const names: { [key: number]: string } = {
      1: 'Ethereum',
      137: 'Polygon',
      56: 'BSC',
      43114: 'Avalanche',
      250: 'Fantom'
    };
    return names[chainId] || 'Unknown';
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="wallet-connect">
      {!wallet.connected ? (
        <button
          onClick={connectWallet}
          disabled={loading}
          className="connect-wallet-btn"
        >
          {loading ? (
            <div className="loading-spinner"></div>
          ) : (
            <>
              <i className="fas fa-wallet"></i>
              Connect Wallet
            </>
          )}
        </button>
      ) : (
        <div className="wallet-info">
          <div className="wallet-details">
            <div className="wallet-address">
              <i className="fas fa-user-circle"></i>
              {formatAddress(wallet.address)}
            </div>
            <div className="wallet-balance">
              <i className="fas fa-coins"></i>
              {parseFloat(wallet.balance).toFixed(4)} ETH
            </div>
            <div className="wallet-network">
              <i className="fas fa-network-wired"></i>
              {getNetworkName(wallet.chainId)}
            </div>
          </div>
          
          <div className="wallet-actions">
            <button
              onClick={() => switchNetwork(1)}
              className={`network-btn ${wallet.chainId === 1 ? 'active' : ''}`}
            >
              Ethereum
            </button>
            <button
              onClick={() => switchNetwork(137)}
              className={`network-btn ${wallet.chainId === 137 ? 'active' : ''}`}
            >
              Polygon
            </button>
            <button
              onClick={() => switchNetwork(56)}
              className={`network-btn ${wallet.chainId === 56 ? 'active' : ''}`}
            >
              BSC
            </button>
            <button
              onClick={disconnectWallet}
              className="disconnect-btn"
            >
              <i className="fas fa-sign-out-alt"></i>
              Disconnect
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .wallet-connect {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .connect-wallet-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 12px;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          min-width: 180px;
          justify-content: center;
        }

        .connect-wallet-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
        }

        .connect-wallet-btn:disabled {
          opacity: 0.7;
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

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .wallet-info {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 1.5rem;
          backdrop-filter: blur(20px);
        }

        .wallet-details {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }

        .wallet-address,
        .wallet-balance,
        .wallet-network {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
        }

        .wallet-address i {
          color: #667eea;
        }

        .wallet-balance i {
          color: #f093fb;
        }

        .wallet-network i {
          color: #10b981;
        }

        .wallet-actions {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .network-btn {
          background: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.2);
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .network-btn:hover {
          background: rgba(255, 255, 255, 0.2);
          color: white;
        }

        .network-btn.active {
          background: #667eea;
          color: white;
          border-color: #667eea;
        }

        .disconnect-btn {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.3);
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-left: auto;
        }

        .disconnect-btn:hover {
          background: rgba(239, 68, 68, 0.3);
          color: #dc2626;
        }

        @media (max-width: 768px) {
          .wallet-actions {
            flex-direction: column;
          }

          .disconnect-btn {
            margin-left: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default WalletConnect;
