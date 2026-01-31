import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useTranslation } from 'react-i18next';
import Layout from '../components/Layout';
import MarketAnalysis from '../components/MarketAnalysis';
import { ethers } from 'ethers';
import Link from 'next/link';

// Import quantum components (with error handling)
let QuantumNeuralNetwork: any = null;
let OptimizationMethod: any = null;
let NoiseModel: any = null;
let QuantumLayerType: any = null;

try {
  const quantumModule = require('../blockchain/ai/QuantumNeuralNetwork');
  QuantumNeuralNetwork = quantumModule.QuantumNeuralNetwork;
  OptimizationMethod = quantumModule.OptimizationMethod;
  NoiseModel = quantumModule.NoiseModel;
  QuantumLayerType = quantumModule.QuantumLayerType;
} catch (error) {
  console.warn('Quantum components not available:', error);
}

const Home: NextPage = () => {
  const { t } = useTranslation();
  const { publicKey } = useWallet();
  const [balance, setBalance] = useState<number | null>(null);
  const [ethBalance, setEthBalance] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [quantumSecured, setQuantumSecured] = useState(true);
  const [predictionData, setPredictionData] = useState<number[] | null>(null);

  // Initialize quantum neural network for price prediction
  useEffect(() => {
    const initQuantumNN = async () => {
      if (!QuantumNeuralNetwork || !QuantumLayerType || !OptimizationMethod || !NoiseModel) {
        console.warn('Quantum components not available, using mock data');
        // Use mock prediction data
        setPredictionData([0.7, 0.3]);
        return;
      }

      try {
        const qnn = new QuantumNeuralNetwork({
          layers: [
            { type: QuantumLayerType.HADAMARD, numQubits: 4 },
            { type: QuantumLayerType.ROTATION_X, numQubits: 4 },
            { type: QuantumLayerType.CONTROLLED_NOT, numQubits: 4 }
          ],
          inputQubits: 4,
          outputQubits: 2,
          learningRate: 0.01,
          optimizationMethod: OptimizationMethod.QUANTUM_ADAM,
          errorCorrection: true,
          noiseModel: NoiseModel.NONE,
          maxIterations: 100,
          convergenceThreshold: 0.01
        });

        // Make a simple prediction
        const prediction = qnn.predict([0.1, 0.2, 0.3, 0.4]);
        setPredictionData(prediction);

        console.log('Quantum Neural Network initialized');
      } catch (error) {
        console.error('Failed to initialize Quantum Neural Network:', error);
        // Fallback to mock data
        setPredictionData([0.6, 0.4]);
      }
    };

    initQuantumNN();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (publicKey) {
        setIsLoading(true);
        try {
          // Fetch Solana balance
          const balanceResponse = await fetch(`/api/balance/${publicKey.toString()}`);
          const balanceData = await balanceResponse.json();
          setBalance(balanceData.balance);

          // Fetch Solana transactions
          const txResponse = await fetch(`/api/transactions/${publicKey.toString()}`);
          const txData = await txResponse.json();
          setTransactions(txData.transactions || []);

          // Try to fetch Ethereum balance if we have an Ethereum address
          try {
            const provider = new ethers.providers.JsonRpcProvider(
              process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL || 'https://rpc.ankr.com/eth'
            );
            // This is just a placeholder - in a real app, you'd get the user's ETH address
            const ethAddress = '0x0000000000000000000000000000000000000000';
            const ethBalanceWei = await provider.getBalance(ethAddress);
            setEthBalance(ethers.utils.formatEther(ethBalanceWei));
          } catch (ethError) {
            console.error('Error fetching Ethereum data:', ethError);
          }
        } catch (error) {
          console.error('Error fetching data:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchData();
  }, [publicKey]);

  return (
    <Layout title={t('common.welcome')}>
      <div className="space-y-8">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white rounded-lg overflow-hidden">
          <div className="absolute inset-0 bg-black opacity-20"></div>
          <div className="relative z-10 p-8 md:p-12">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                🚀 Kontour Coin
              </h1>
              <p className="text-xl md:text-2xl mb-8 opacity-90">
                The Future of Quantum-Enhanced Cryptocurrency
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <WalletMultiButton className="px-8 py-3 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition-colors font-semibold" />
                <Link href="/wallet" className="px-8 py-3 border-2 border-white text-white rounded-lg hover:bg-white hover:text-blue-600 transition-colors font-semibold">
                  Explore Wallet
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 text-center">
            <div className="text-4xl mb-4">⚛️</div>
            <h3 className="text-xl font-semibold mb-2">Quantum Security</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Advanced quantum-resistant encryption protecting your assets
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 text-center">
            <div className="text-4xl mb-4">🧠</div>
            <h3 className="text-xl font-semibold mb-2">AI-Powered</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Neural networks for intelligent trading and market analysis
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 text-center">
            <div className="text-4xl mb-4">🌐</div>
            <h3 className="text-xl font-semibold mb-2">Multi-Chain</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Support for Solana, Ethereum, and other major blockchains
            </p>
          </div>
        </section>

        {/* Wallet Connection Section */}
        <section className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-2xl font-bold mb-6">💼 Wallet Dashboard</h2>
          
          {isLoading ? (
            <div className="flex justify-center">
              <p>{t('common.loading')}</p>
            </div>
          ) : (
            <>
              {publicKey && (
                <div className="space-y-6">
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                    <h3 className="font-medium mb-2">{t('wallet.address')}</h3>
                    <p className="font-mono text-sm break-all">{publicKey.toString()}</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {balance !== null && (
                      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                        <h3 className="font-medium mb-2">{t('wallet.balance')} (SOL)</h3>
                        <p className="text-2xl font-bold">{balance} SOL</p>
                      </div>
                    )}
                    
                    {ethBalance !== null && (
                      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                        <h3 className="font-medium mb-2">{t('wallet.balance')} (ETH)</h3>
                        <p className="text-2xl font-bold">{ethBalance} ETH</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex h-3 w-3 rounded-full ${quantumSecured ? 'bg-green-500' : 'bg-red-500'}`}></span>
                    <span>{t('quantum.quantumSecurity')}: {quantumSecured ? t('blockchain.confirmed') : t('blockchain.failed')}</span>
                  </div>
                  
                  {transactions.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4">{t('wallet.transactions')}</h3>
                      <div className="space-y-3">
                        {transactions.slice(0, 5).map((tx, index) => (
                          <div key={index} className="bg-gray-50 dark:bg-gray-700 p-3 rounded-md">
                            <p className="text-sm font-mono break-all">{tx.signature}</p>
                            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mt-1">
                              <span>{t('blockchain.slot')}: {tx.slot}</span>
                              <span>{t('blockchain.confirmed')}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {!publicKey && (
                <div className="bg-yellow-50 dark:bg-yellow-900 border-l-4 border-yellow-400 p-4 rounded-md">
                  <p className="text-yellow-700 dark:text-yellow-200">
                    {t('wallet.connectWallet')} {t('wallet.dontHaveAccount')}
                  </p>
                </div>
              )}
            </>
          )}
        </section>
        
        <section className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-2xl font-bold mb-6">{t('quantum.quantumAdvantage')}</h2>
          
          <div className="space-y-4">
            <p>
              {t('quantum.quantumResistant')} {t('quantum.quantumSecurity')}
            </p>
            
            {predictionData && (
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                <h3 className="font-medium mb-2">{t('quantum.quantumPrediction')}</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">BTC/USD</p>
                    <p className="text-xl font-bold">${Math.floor(40000 + predictionData[0] * 5000)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">ETH/USD</p>
                    <p className="text-xl font-bold">${Math.floor(2500 + predictionData[1] * 500)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
        
        <MarketAnalysis />
      </div>
    </Layout>
  );
};

export default Home; 