declare module '@solana/wallet-adapter-wallets' {
  export class PhantomWalletAdapter {
    constructor();
    name: string;
    icon: string;
    publicKey: any;
    connecting: boolean;
    connected: boolean;
    readyState: any;
    connect(): Promise<void>;
    disconnect(): Promise<void>;
    sendTransaction(transaction: any, connection: any): Promise<string>;
    signTransaction(transaction: any): Promise<any>;
    signAllTransactions(transactions: any[]): Promise<any[]>;
    signMessage(message: Uint8Array): Promise<Uint8Array>;
  }
}