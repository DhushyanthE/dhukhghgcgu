import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { ethers } from 'ethers';

interface Web3ContextType {
  account: string | null;
  balance: string;
  isConnected: boolean;
  provider: ethers.providers.Web3Provider | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  chainId: number | null;
  switchNetwork: (chainId: number) => Promise<void>;
}

const defaultContext: Web3ContextType = {
  account: null,
  balance: '0',
  isConnected: false,
  provider: null,
  connectWallet: async () => {},
  disconnectWallet: () => {},
  chainId: null,
  switchNetwork: async () => {}
};

export const Web3Context = createContext<Web3ContextType>(defaultContext);

interface Web3ProviderProps {
  children: ReactNode;
}

export const Web3Provider: React.FC<Web3ProviderProps> = ({ children }) => {
  const [account, setAccount] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>('0');
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [provider, setProvider] = useState<ethers.providers.Web3Provider | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);

  // Initialize provider
  useEffect(() => {
    const initProvider = async () => {
      // Check if window.ethereum is available (MetaMask or other wallet)
      if (window.ethereum) {
        try {
          const web3Provider = new ethers.providers.Web3Provider(window.ethereum);
          setProvider(web3Provider);
          
          // Check if already connected
          const accounts = await web3Provider.listAccounts();
          if (accounts.length > 0) {
            const currentAccount = accounts[0];
            setAccount(currentAccount);
            setIsConnected(true);
            
            // Get account balance
            const accountBalance = await web3Provider.getBalance(currentAccount);
            setBalance(accountBalance.toString());
            
            // Get chain ID
            const network = await web3Provider.getNetwork();
            setChainId(network.chainId);
          }
        } catch (error) {
          console.error('Error initializing Web3 provider:', error);
        }
      }
    };
    
    initProvider();
  }, []);

  // Listen for account changes
  useEffect(() => {
    if (!window.ethereum) return;
    
    const handleAccountsChanged = async (accounts: string[]) => {
      if (accounts.length === 0) {
        // User disconnected
        setAccount(null);
        setBalance('0');
        setIsConnected(false);
      } else {
        // Account changed
        const newAccount = accounts[0];
        setAccount(newAccount);
        setIsConnected(true);
        
        // Update balance
        if (provider) {
          const accountBalance = await provider.getBalance(newAccount);
          setBalance(accountBalance.toString());
        }
      }
    };
    
    window.ethereum.on('accountsChanged', handleAccountsChanged);
    
    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
    };
  }, [provider]);

  // Listen for chain changes
  useEffect(() => {
    if (!window.ethereum) return;
    
    const handleChainChanged = (chainIdHex: string) => {
      const newChainId = parseInt(chainIdHex, 16);
      setChainId(newChainId);
      
      // Reload the page as recommended by MetaMask
      window.location.reload();
    };
    
    window.ethereum.on('chainChanged', handleChainChanged);
    
    return () => {
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, []);

  // Connect wallet
  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask or another Ethereum wallet to use this feature.');
      return;
    }
    
    try {
      // Request account access
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const connectedAccount = accounts[0];
      
      setAccount(connectedAccount);
      setIsConnected(true);
      
      // Get account balance
      if (provider) {
        const accountBalance = await provider.getBalance(connectedAccount);
        setBalance(accountBalance.toString());
        
        // Get chain ID
        const network = await provider.getNetwork();
        setChainId(network.chainId);
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
    }
  };

  // Disconnect wallet (for UI purposes only, doesn't actually disconnect MetaMask)
  const disconnectWallet = () => {
    setAccount(null);
    setBalance('0');
    setIsConnected(false);
  };

  // Switch network
  const switchNetwork = async (targetChainId: number) => {
    if (!window.ethereum) {
      alert('Please install MetaMask or another Ethereum wallet to use this feature.');
      return;
    }
    
    try {
      // Convert chain ID to hexadecimal
      const chainIdHex = `0x${targetChainId.toString(16)}`;
      
      // Request network switch
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainIdHex }]
      });
      
      // Chain ID will be updated by the chainChanged event listener
    } catch (error: any) {
      // If the chain is not added to MetaMask, prompt to add it
      if (error.code === 4902) {
        try {
          // Add the network (this would need to be customized for each network)
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: `0x${targetChainId.toString(16)}`,
                chainName: 'Custom Network',
                nativeCurrency: {
                  name: 'ETH',
                  symbol: 'ETH',
                  decimals: 18
                },
                rpcUrls: ['https://rpc-url.example'],
                blockExplorerUrls: ['https://explorer.example']
              }
            ]
          });
        } catch (addError) {
          console.error('Error adding network:', addError);
        }
      } else {
        console.error('Error switching network:', error);
      }
    }
  };

  const contextValue: Web3ContextType = {
    account,
    balance,
    isConnected,
    provider,
    connectWallet,
    disconnectWallet,
    chainId,
    switchNetwork
  };

  return (
    <Web3Context.Provider value={contextValue}>
      {children}
    </Web3Context.Provider>
  );
};

export default Web3Provider;