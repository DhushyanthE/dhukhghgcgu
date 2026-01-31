import { createContext, useContext, useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { ethers } from 'ethers';

type WalletContextType = {
  solanaConnected: boolean;
  ethereumConnected: boolean;
  solanaWallet: any;
  ethereumProvider: ethers.providers.Web3Provider | null;
  connectSolana: () => Promise<void>;
  connectEthereum: () => Promise<void>;
  disconnect: () => Promise<void>;
};

const WalletContext = createContext<WalletContextType>({} as WalletContextType);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const { publicKey, connect: connectSolana, disconnect: disconnectSolana } = useWallet();
  const [ethereumProvider, setEthereumProvider] = useState<ethers.providers.Web3Provider | null>(null);

  const connectEthereum = async () => {
    if (window.ethereum) {
      try {
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        setEthereumProvider(provider);
      } catch (error) {
        console.error('Ethereum connection error:', error);
      }
    }
  };

  const disconnect = async () => {
    try {
      await disconnectSolana();
      setEthereumProvider(null);
    } catch (error) {
      console.error('Disconnection error:', error);
    }
  };

  return (
    <WalletContext.Provider
      value={{
        solanaConnected: !!publicKey,
        ethereumConnected: !!ethereumProvider,
        solanaWallet: publicKey,
        ethereumProvider,
        connectSolana,
        connectEthereum,
        disconnect
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export const useWalletContext = () => useContext(WalletContext);