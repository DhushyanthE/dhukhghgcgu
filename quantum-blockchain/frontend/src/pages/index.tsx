import WalletConnectButton from '../components/WalletConnectButton';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Kontour Quantum Exchange</h1>
        
        <div className="bg-gray-800 p-6 rounded-xl mb-8">
          <h2 className="text-2xl font-semibold mb-4">Wallet Connection</h2>
          <WalletConnectButton />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gray-800 p-6 rounded-xl">
            <h3 className="text-xl font-semibold mb-4">Market Data</h3>
            {/* Placeholder for market data chart */}
          </div>
          
          <div className="bg-gray-800 p-6 rounded-xl">
            <h3 className="text-xl font-semibold mb-4">Trade Interface</h3>
            {/* Placeholder for trading form */}
          </div>
        </div>
      </div>
    </div>
  );
}