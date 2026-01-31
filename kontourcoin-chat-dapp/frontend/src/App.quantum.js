import { useState, useEffect } from "react";
import { ethers } from "ethers";
import Web3Modal from "web3modal";
import KTC_ABI from "./abis/KontourCoin.json";
import CHAT_ABI from "./abis/ChatService.json";
import QuantumBadge from "./components/QuantumBadge";
import SafetyIndicator from "./components/SafetyIndicator";

const KTC_ADDRESS = process.env.REACT_APP_KTC_ADDRESS;
const CHAT_ADDRESS = process.env.REACT_APP_CHAT_ADDRESS;
const PRICE = ethers.utils.parseUnits("5", 18);

function App() {
  const [provider, setProvider] = useState();
  const [signer, setSigner] = useState();
  const [account, setAccount] = useState("");
  const [prompt, setPrompt] = useState("");
  const [logs, setLogs] = useState([]);
  const [ktcBalance, setKtcBalance] = useState("0");
  const [ktcAllowance, setKtcAllowance] = useState("0");
  const [isApproving, setIsApproving] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [quantumSeed, setQuantumSeed] = useState(null);
  const [safetyCheck, setSafetyCheck] = useState({ isSafe: true, probability: 0 });
  const [isAnalyzingSafety, setIsAnalyzingSafety] = useState(false);

  useEffect(() => {
    (async () => {
      const web3Modal = new Web3Modal();
      const conn = await web3Modal.connect();
      const prov = new ethers.providers.Web3Provider(conn);
      const sig = prov.getSigner();
      const acc = await sig.getAddress();
      setProvider(prov);
      setSigner(sig);
      setAccount(acc);

      // Listen for account changes
      conn.on("accountsChanged", async (accounts) => {
        const newAcc = accounts[0];
        setAccount(newAcc);
        const newSig = prov.getSigner();
        setSigner(newSig);
      });

      // Listen for ChatFulfilled events
      const chatContract = new ethers.Contract(CHAT_ADDRESS, CHAT_ABI, prov);
      chatContract.on("ChatFulfilled", (id, answer) => {
        // Extract quantum seed from the response if present
        const seedMatch = answer.match(/seed: (\d+)/i);
        if (seedMatch && seedMatch[1]) {
          setQuantumSeed(seedMatch[1]);
        }

        setLogs(prev => [...prev, {
          type: "answer",
          id: id.toString(),
          text: answer,
          quantumSecured: Boolean(seedMatch)
        }]);
      });

      return () => {
        chatContract.removeAllListeners();
      };
    })();
  }, []);

  // Update KTC balance and allowance when account changes
  useEffect(() => {
    if (!provider || !account) return;

    const ktcContract = new ethers.Contract(KTC_ADDRESS, KTC_ABI, provider);
    
    const updateBalances = async () => {
      try {
        const balance = await ktcContract.balanceOf(account);
        setKtcBalance(ethers.utils.formatUnits(balance, 18));
        
        const allowance = await ktcContract.allowance(account, CHAT_ADDRESS);
        setKtcAllowance(ethers.utils.formatUnits(allowance, 18));
      } catch (err) {
        console.error("Error fetching balances:", err);
      }
    };

    updateBalances();
    
    // Set up interval to refresh balances
    const interval = setInterval(updateBalances, 10000);
    return () => clearInterval(interval);
  }, [provider, account]);

  const handleApprove = async () => {
    if (!signer) return;
    
    try {
      setIsApproving(true);
      const ktcContract = new ethers.Contract(KTC_ADDRESS, KTC_ABI, signer);
      
      // Approve the ChatService to spend KTC
      const tx = await ktcContract.approve(CHAT_ADDRESS, PRICE);
      setLogs(prev => [...prev, {
        type: "info",
        text: `Approving KTC... (tx: ${tx.hash})`
      }]);
      
      await tx.wait();
      
      // Update allowance
      const allowance = await ktcContract.allowance(account, CHAT_ADDRESS);
      setKtcAllowance(ethers.utils.formatUnits(allowance, 18));
      
      setLogs(prev => [...prev, {
        type: "info",
        text: "KTC approved successfully!"
      }]);
    } catch (err) {
      console.error("Error approving KTC:", err);
      setLogs(prev => [...prev, {
        type: "error",
        text: `Error approving KTC: ${err.message}`
      }]);
    } finally {
      setIsApproving(false);
    }
  };

  // Analyze prompt safety using a mock API (in a real app, this would call the quantum safety API)
  const analyzePromptSafety = async (promptText) => {
    setIsAnalyzingSafety(true);
    setSafetyCheck({ isSafe: true, probability: 0 });
    
    try {
      // In a real implementation, this would call the quantum safety API
      // For demo purposes, we'll use a simple keyword check
      const unsafeKeywords = ['hack', 'exploit', 'illegal', 'bomb', 'kill', 'attack'];
      const containsUnsafe = unsafeKeywords.some(keyword => 
        promptText.toLowerCase().includes(keyword)
      );
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Calculate a mock probability based on prompt content
      const unsafeProbability = containsUnsafe ? 0.8 : Math.random() * 0.3;
      
      setSafetyCheck({
        isSafe: unsafeProbability < 0.6,
        probability: unsafeProbability
      });
      
      return unsafeProbability < 0.6;
    } catch (error) {
      console.error("Error analyzing prompt safety:", error);
      return true; // Default to safe if analysis fails
    } finally {
      setIsAnalyzingSafety(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!signer || !prompt.trim()) return;
    
    try {
      // First check safety with quantum classifier
      const isSafe = await analyzePromptSafety(prompt);
      
      if (!isSafe) {
        setLogs(prev => [...prev, {
          type: "warning",
          text: "Your prompt was flagged by our quantum safety system. Please revise it to comply with our usage policies."
        }]);
        return;
      }
      
      setIsRequesting(true);
      const chatContract = new ethers.Contract(CHAT_ADDRESS, CHAT_ABI, signer);
      
      // Request chat
      const tx = await chatContract.requestChat(prompt);
      
      setLogs(prev => [...prev, {
        type: "prompt",
        text: prompt
      }]);
      
      setLogs(prev => [...prev, {
        type: "info",
        text: `Request submitted with quantum security... (tx: ${tx.hash})`
      }]);
      
      // Clear prompt
      setPrompt("");
      
      // Wait for transaction confirmation
      await tx.wait();
      
      setLogs(prev => [...prev, {
        type: "info",
        text: "Request confirmed! Waiting for quantum-enhanced response..."
      }]);
    } catch (err) {
      console.error("Error requesting chat:", err);
      setLogs(prev => [...prev, {
        type: "error",
        text: `Error requesting chat: ${err.message}`
      }]);
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <div className="App">
      <header>
        <h1>KontourCoin Quantum ChatGPT</h1>
        <div className="quantum-enhanced-badge">
          <QuantumBadge seed={quantumSeed} />
        </div>
        <div className="account-info">
          {account ? (
            <>
              <p>Connected: {account.substring(0, 6)}...{account.substring(38)}</p>
              <p>KTC Balance: {parseFloat(ktcBalance).toFixed(2)} KTC</p>
            </>
          ) : (
            <p>Not connected</p>
          )}
        </div>
      </header>

      <main>
        <div className="chat-container">
          <div className="chat-logs">
            {logs.map((log, i) => (
              <div key={i} className={`log-item ${log.type}`}>
                {log.type === "prompt" && <strong>You:</strong>}
                {log.type === "answer" && (
                  <>
                    <strong>AI:</strong>
                    {log.quantumSecured && <span className="quantum-secured-tag">⚛️ Quantum Secured</span>}
                  </>
                )}
                {log.type === "info" && <strong>Info:</strong>}
                {log.type === "error" && <strong>Error:</strong>}
                {log.type === "warning" && <strong>Warning:</strong>}
                <p>{log.text}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="chat-form">
            <div className="prompt-input-container">
              <textarea
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  // Reset safety check when prompt changes
                  setSafetyCheck({ isSafe: true, probability: 0 });
                }}
                placeholder="Ask something... (costs 5 KTC per request)"
                disabled={isRequesting}
              />
              
              {prompt.length > 10 && (
                <div className="safety-check-container">
                  {isAnalyzingSafety ? (
                    <div className="analyzing-safety">Analyzing with quantum safety classifier...</div>
                  ) : (
                    <SafetyIndicator 
                      isSafe={safetyCheck.isSafe} 
                      probability={safetyCheck.probability} 
                    />
                  )}
                </div>
              )}
            </div>
            
            {parseFloat(ktcAllowance) < 5 ? (
              <button 
                type="button" 
                onClick={handleApprove}
                disabled={isApproving || !account}
              >
                {isApproving ? "Approving..." : "Approve KTC"}
              </button>
            ) : (
              <button 
                type="submit" 
                disabled={isRequesting || !prompt.trim() || !account || isAnalyzingSafety || !safetyCheck.isSafe}
                className={!safetyCheck.isSafe ? "button-unsafe" : ""}
              >
                {isRequesting ? "Sending..." : "Send Quantum-Secured Request"}
              </button>
            )}
          </form>
        </div>

        <div className="info-panel">
          <h2>Quantum-Enhanced Features</h2>
          <div className="quantum-features">
            <div className="feature">
              <h3>⚛️ Quantum Random Number Generator</h3>
              <p>Each chat session is seeded with true quantum entropy for enhanced security.</p>
            </div>
            
            <div className="feature">
              <h3>🛡️ Quantum Safety Classifier</h3>
              <p>A parameterized quantum circuit (PQC) analyzes prompts to detect unsafe content.</p>
            </div>
          </div>
          
          <h3>How It Works</h3>
          <ol>
            <li>Connect your wallet</li>
            <li>Approve KTC tokens for the chat service</li>
            <li>Submit your prompt (costs 5 KTC per request)</li>
            <li>Our quantum backend processes your request with enhanced security</li>
            <li>Receive a quantum-secured response</li>
          </ol>
          <p>
            <strong>Note:</strong> You need KTC tokens to use this service.
            {account && parseFloat(ktcBalance) < 5 && (
              <span className="warning">
                Your balance is too low to make a request.
              </span>
            )}
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;