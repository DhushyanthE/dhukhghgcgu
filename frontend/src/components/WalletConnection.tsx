import React, { useEffect, useState } from 'react';
import { Button, Box, Typography, Select, MenuItem } from '@mui/material';
import { useWeb3React } from '@web3-react/core';
import { Web3Provider } from '@ethersproject/providers';
import { useWallet } from '@solana/wallet-adapter-react';

type ChainConfig = {
  id: string;
  name: string;
  rpcUrl: string;
  explorerUrl: string;
};

export default function WalletConnection() {
  const { activate, deactivate, account: evmAccount } = useWeb3React<Web3Provider>();
  const { connect: connectSolana, disconnect: disconnectSolana, publicKey: solanaAccount } = useWallet();
  const [selectedChain, setSelectedChain] = useState<ChainConfig>({
    id: 'solana',
    name: 'Solana',
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    explorerUrl: 'https://explorer.solana.com'
  });

  const [ws, setWs] = useState<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:3001/wallets`);
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      // Handle wallet state updates
    };
    setWs(ws);
    return () => ws.close();
  }, []);

  const handleConnect = async () => {
    try {
      if (selectedChain.id === 'solana') {
        await connectSolana();
      } else {
        // EVM chain connection logic
      }
    } catch (error) {
      console.error('Connection error:', error);
    }
  };

  return (
    <Box sx={{ p: 3, border: '1px solid #ddd', borderRadius: 2 }}>
      <Select
        value={selectedChain.id}
        onChange={(e) => setSelectedChain(
          chainConfigs.find(c => c.id === e.target.value) || chainConfigs[0]
        )}
        fullWidth
      >
        {chainConfigs.map((chain) => (
          <MenuItem key={chain.id} value={chain.id}>{chain.name}</MenuItem>
        ))}
      </Select>
      
      <Button 
        variant="contained" 
        onClick={handleConnect}
        sx={{ mt: 2 }}
      >
        {selectedChain.id === 'solana' ? 'Connect Phantom' : 'Connect EVM Wallet'}
      </Button>
      
      {(evmAccount || solanaAccount) && (
        <Typography variant="body2" sx={{ mt: 2 }}>
          Connected: {evmAccount || solanaAccount?.toBase58()}
        </Typography>
      )}
    </Box>
  );
}

const chainConfigs: ChainConfig[] = [
  {
    id: 'solana',
    name: 'Solana',
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    explorerUrl: 'https://explorer.solana.com'
  },
  {
    id: 'ethereum',
    name: 'Ethereum',
    rpcUrl: 'https://mainnet.infura.io/v3/YOUR_KEY',
    explorerUrl: 'https://etherscan.io'
  }
];