import { useWalletContext } from '../contexts/WalletContext';
import { useEffect } from 'react';

export default function WalletConnectButton() {
  const {
    solanaConnected,
    ethereumConnected,
    connectSolana,
    connectEthereum,
    disconnect
  } = useWalletContext();

  useEffect(() => {
    const handleEthereumDisconnect = () => {
      if (!window.ethereum?.selectedAddress) {
        disconnect();
      }
    };

    window.ethereum?.on('disconnect', handleEthereumDisconnect);
    return () => {
      window.ethereum?.removeListener('disconnect', handleEthereumDisconnect);
    };
  }, [disconnect]);

  return (
    <div className="flex gap-4 p-4 bg-gray-800 rounded-lg">
      {!solanaConnected ? (
        <button 
          onClick={connectSolana}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md transition-colors"
        >
          Connect Solana
        </button>
      ) : (
        <button
          onClick={disconnect}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md transition-colors"
        >
          Disconnect Wallet
        </button>
      )}
      {!ethereumConnected && (
        <button
          onClick={connectEthereum}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
        >
          Connect Ethereum
        </button>
      )}
    </div>
  );
}