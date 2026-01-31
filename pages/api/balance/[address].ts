import type { NextApiRequest, NextApiResponse } from 'next';
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';

type BalanceResponse = {
  balance: number;
  address: string;
  error?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<BalanceResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      balance: 0,
      address: '',
      error: 'Method not allowed'
    });
  }

  const { address } = req.query;

  if (!address || typeof address !== 'string') {
    return res.status(400).json({
      balance: 0,
      address: '',
      error: 'Invalid address parameter'
    });
  }

  try {
    // Use Solana devnet for development
    const connection = new Connection(
      process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com',
      'confirmed'
    );

    const publicKey = new PublicKey(address);
    const balance = await connection.getBalance(publicKey);
    const balanceInSol = balance / LAMPORTS_PER_SOL;

    res.status(200).json({
      balance: balanceInSol,
      address: address
    });
  } catch (error) {
    console.error('Error fetching balance:', error);
    
    // Return mock data for development
    res.status(200).json({
      balance: Math.random() * 10, // Mock balance between 0-10 SOL
      address: address,
      error: 'Using mock data - Solana connection failed'
    });
  }
}
