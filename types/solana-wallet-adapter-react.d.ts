declare module '@solana/wallet-adapter-react' {
  import { FC, ReactNode } from 'react';
  import { PublicKey } from '@solana/web3.js';
  
  export interface ConnectionProviderProps {
    endpoint: string;
    children: ReactNode;
  }
  
  export const ConnectionProvider: FC<ConnectionProviderProps>;
  
  export interface WalletProviderProps {
    wallets: any[];
    autoConnect?: boolean;
    children: ReactNode;
  }
  
  export const WalletProvider: FC<WalletProviderProps>;
  
  export interface WalletContextState {
    publicKey: PublicKey | null;
    connecting: boolean;
    connected: boolean;
    disconnecting: boolean;
    select: (walletName: string) => void;
    connect: () => Promise<void>;
    disconnect: () => Promise<void>;
    sendTransaction: (transaction: any, connection: any) => Promise<string>;
    signTransaction: (transaction: any) => Promise<any>;
    signAllTransactions: (transactions: any[]) => Promise<any[]>;
    signMessage: (message: Uint8Array) => Promise<Uint8Array>;
  }
  
  export function useWallet(): WalletContextState;
}