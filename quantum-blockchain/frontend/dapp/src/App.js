import { useEffect, useState } from "react";
import { ethers } from "ethers";
import SupplyChainABI from "./SupplyChain.json";

function App() {
  const [provider, setProvider] = useState();
  const [sc, setSc] = useState();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function init() {
      try {
        const p = new ethers.providers.Web3Provider(window.ethereum);
        await p.send("eth_requestAccounts", []);
        setProvider(p);

        const contract = new ethers.Contract(
          process.env.REACT_APP_SC_ADDR,
          SupplyChainABI,
          p.getSigner()
        );
        setSc(contract);
      } catch (err) {
        setError('Failed to initialize provider or contract: ' + err.message);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  async function recordSample() {
    if (!sc) return;
    try {
      const shipmentId = ethers.utils.formatBytes32String("ABC123");
      await sc.record(shipmentId, "Warehouse A", "0x00");
      console.log('Sample recorded successfully');
    } catch (err) {
      setError('Failed to record sample: ' + err.message);
    }
  }

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h1>Supply-Chain dApp</h1>
      <button onClick={recordSample}>Record Sample</button>
    </div>
  );
}

export default App;