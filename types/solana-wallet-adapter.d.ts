declare module '@solana/wallet-adapter-react-ui' {
  import { FC, ReactNode } from 'react';
  
  export interface WalletModalProviderProps {
    children: ReactNode;
  }
  
  export const WalletModalProvider: FC<WalletModalProviderProps>;
  
  export interface WalletMultiButtonProps {
    className?: string;
  }
  
  export const WalletMultiButton: FC<WalletMultiButtonProps>;
}