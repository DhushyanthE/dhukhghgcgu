declare module 'ethers' {
  export namespace providers {
    export class JsonRpcProvider {
      constructor(url: string);
      getBalance(address: string): Promise<BigNumber>;
    }
  }

  export namespace utils {
    export function formatEther(wei: BigNumber): string;
  }

  export class BigNumber {
    static from(value: string | number): BigNumber;
  }
}