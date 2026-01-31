import type { NextApiRequest, NextApiResponse } from 'next';
import { Connection, PublicKey } from '@solana/web3.js';

type TransactionResponse = {
  transactions: any[];
  address: string;
  error?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<TransactionResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      transactions: [],
      address: '',
      error: 'Method not allowed'
    });
  }

  const { address } = req.query;

  if (!address || typeof address !== 'string') {
    return res.status(400).json({
      transactions: [],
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
    
    // Get recent transaction signatures
    const signatures = await connection.getSignaturesForAddress(publicKey, {
      limit: 10
    });

    const transactions = signatures.map((sig, index) => ({
      signature: sig.signature,
      slot: sig.slot,
      blockTime: sig.blockTime,
      confirmationStatus: sig.confirmationStatus,
      err: sig.err,
      memo: sig.memo,
      index: index
    }));

    res.status(200).json({
      transactions: transactions,
      address: address
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    
    // Return mock data for development
    const mockTransactions = Array.from({ length: 5 }, (_, i) => ({
      signature: `mock_signature_${i}_${Date.now()}`,
      slot: 100000 + i,
      blockTime: Date.now() - (i * 3600000), // 1 hour apart
      confirmationStatus: 'confirmed',
      err: null,
      memo: `Mock transaction ${i + 1}`,
      index: i
    }));

    res.status(200).json({
      transactions: mockTransactions,
      address: address,
      error: 'Using mock data - Solana connection failed'
    });
  }
}
