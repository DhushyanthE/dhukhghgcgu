import { useState, useEffect } from "react";
import { ethers } from "ethers";
import Web3Modal from "web3modal";
import KTC_ABI from "./abis/KontourCoin.json";
import CHAT_ABI from "./abis/ChatService.json";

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
        setLogs(prev => [...prev, {
          type: "answer",
          id: id.toString(),
          text: answer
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!signer || !prompt.trim()) return;
    
    try {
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
        text: `Request submitted... (tx: ${tx.hash})`
      }]);
      
      // Clear prompt
      setPrompt("");
      
      // Wait for transaction confirmation
      await tx.wait();
      
      setLogs(prev => [...prev, {
        type: "info",
        text: "Request confirmed! Waiting for response..."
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
        <h1>KontourCoin ChatGPT dApp</h1>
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
                {log.type === "answer" && <strong>AI:</strong>}
                {log.type === "info" && <strong>Info:</strong>}
                {log.type === "error" && <strong>Error:</strong>}
                <p>{log.text}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="chat-form">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask something... (costs 5 KTC per request)"
              disabled={isRequesting}
            />
            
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
                disabled={isRequesting || !prompt.trim() || !account}
              >
                {isRequesting ? "Sending..." : "Send Request"}
              </button>
            )}
          </form>
        </div>

        <div className="info-panel">
          <h2>How It Works</h2>
          <ol>
            <li>Connect your wallet</li>
            <li>Approve KTC tokens for the chat service</li>
            <li>Submit your prompt (costs 5 KTC per request)</li>
            <li>Wait for the AI response (processed by our backend)</li>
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

export default App;import { useState, useEffect } from "react";
import { ethers } from "ethers";
import Web3Modal from "web3modal";
import KTC_ABI from "./abis/KontourCoin.json";
import CHAT_ABI from "./abis/ChatService.json";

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
        setLogs(prev => [...prev, {
          type: "answer",
          id: id.toString(),
          text: answer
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!signer || !prompt.trim()) return;
    
    try {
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
        text: `Request submitted... (tx: ${tx.hash})`
      }]);
      
      // Clear prompt
      setPrompt("");
      
      // Wait for transaction confirmation
      await tx.wait();
      
      setLogs(prev => [...prev, {
        type: "info",
        text: "Request confirmed! Waiting for response..."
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
        <h1>KontourCoin ChatGPT dApp</h1>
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
                {log.type === "answer" && <strong>AI:</strong>}
                {log.type === "info" && <strong>Info:</strong>}
                {log.type === "error" && <strong>Error:</strong>}
                <p>{log.text}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="chat-form">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask something... (costs 5 KTC per request)"
              disabled={isRequesting}
            />
            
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
                disabled={isRequesting || !prompt.trim() || !account}
              >
                {isRequesting ? "Sending..." : "Send Request"}
              </button>
            )}
          </form>
        </div>

        <div className="info-panel">
          <h2>How It Works</h2>
          <ol>
            <li>Connect your wallet</li>
            <li>Approve KTC tokens for the chat service</li>
            <li>Submit your prompt (costs 5 KTC per request)</li>
            <li>Wait for the AI response (processed by our backend)</li>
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