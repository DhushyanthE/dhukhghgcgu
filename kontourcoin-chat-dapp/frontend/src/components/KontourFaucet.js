import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const FAUCET_ABI = [
  "function requestTokens() external",
  "function canRequestTokens(address) view returns (bool, uint256)",
  "function amountPerRequest() view returns (uint256)"
];

const KontourFaucet = ({ provider, account }) => {
  const [faucetContract, setFaucetContract] = useState(null);
  const [canRequest, setCanRequest] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [amount, setAmount] = useState('0');
  const [isRequesting, setIsRequesting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const faucetAddress = process.env.REACT_APP_FAUCET_ADDRESS;

  useEffect(() => {
    if (!provider || !faucetAddress) return;

    const contract = new ethers.Contract(faucetAddress, FAUCET_ABI, provider);
    setFaucetContract(contract);

    // Get amount per request
    contract.amountPerRequest().then(amt => {
      setAmount(ethers.utils.formatUnits(amt, 18));
    }).catch(err => {
      console.error("Error getting amount:", err);
    });
  }, [provider, faucetAddress]);

  useEffect(() => {
    if (!faucetContract || !account) return;

    const checkEligibility = async () => {
      try {
        const [eligible, time] = await faucetContract.canRequestTokens(account);
        setCanRequest(eligible);
        setTimeRemaining(time.toNumber());
      } catch (err) {
        console.error("Error checking eligibility:", err);
      }
    };

    checkEligibility();
    const interval = setInterval(checkEligibility, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, [faucetContract, account]);

  const formatTimeRemaining = (seconds) => {
    if (seconds <= 0) return "now";
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${hours}h ${minutes}m ${secs}s`;
  };

  const handleRequestTokens = async () => {
    if (!faucetContract || !account || !canRequest) return;
    
    setIsRequesting(true);
    setError('');
    setSuccess('');
    
    try {
      // Get signer
      const signer = provider.getSigner();
      const faucetWithSigner = faucetContract.connect(signer);
      
      // Request tokens
      const tx = await faucetWithSigner.requestTokens();
      setSuccess(`Transaction submitted: ${tx.hash.substring(0, 10)}...`);
      
      // Wait for confirmation
      await tx.wait();
      setSuccess(`Successfully received ${amount} KTC from faucet!`);
      
      // Update eligibility
      const [eligible, time] = await faucetContract.canRequestTokens(account);
      setCanRequest(eligible);
      setTimeRemaining(time.toNumber());
      
    } catch (err) {
      console.error("Error requesting tokens:", err);
      setError(err.message || "Failed to request tokens");
    } finally {
      setIsRequesting(false);
    }
  };

  if (!faucetAddress) {
    return null; // Don't show if faucet not configured
  }

  return (
    <div className="faucet-container">
      <h3>KontourCoin Faucet</h3>
      
      {!account ? (
        <p>Connect your wallet to use the faucet</p>
      ) : (
        <>
          <p>Get <strong>{amount} KTC</strong> for testing</p>
          
          {canRequest ? (
            <button 
              onClick={handleRequestTokens} 
              disabled={isRequesting}
              className="faucet-button"
            >
              {isRequesting ? "Requesting..." : "Request KTC"}
            </button>
          ) : (
            <div className="faucet-cooldown">
              <p>Next request available in: {formatTimeRemaining(timeRemaining)}</p>
            </div>
          )}
          
          {error && <div className="faucet-error">{error}</div>}
          {success && <div className="faucet-success">{success}</div>}
        </>
      )}
    </div>
  );
};

export default KontourFaucet;