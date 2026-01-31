declare module '@solana/web3.js' {
  export class PublicKey {
    constructor(value: string | Uint8Array | number[] | Buffer);
    toString(): string;
    toBase58(): string;
    toBuffer(): Buffer;
    equals(publicKey: PublicKey): boolean;
  }
  
  export function clusterApiUrl(cluster: 'mainnet-beta' | 'testnet' | 'devnet'): string;
  
  export class Connection {
    constructor(endpoint: string, commitment?: string);
    getBalance(publicKey: PublicKey): Promise<number>;
    getAccountInfo(publicKey: PublicKey): Promise<any>;
    getConfirmedTransaction(signature: string): Promise<any>;
    getConfirmedSignaturesForAddress(address: PublicKey, options?: any): Promise<string[]>;
  }
}