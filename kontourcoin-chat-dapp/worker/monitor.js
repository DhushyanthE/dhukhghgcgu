/**
 * Monitor script for the KontourCoin ChatGPT dApp worker
 * This script monitors the worker's performance and health
 */

require("dotenv").config();
const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");
const axios = require("axios");

// Configuration
const MONITOR_INTERVAL = process.env.MONITOR_INTERVAL || 60000; // 1 minute
const LOG_FILE = path.join(__dirname, "monitor.log");
const QUANTUM_API_URL = process.env.QUANTUM_API_URL || "http://localhost:5000/api";
const QUANTUM_HEALTH_URL = process.env.QUANTUM_HEALTH_URL || "http://localhost:5000/health";

// Initialize provider and contracts
const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
const chatAbi = [
  "function nextRequestId() view returns (uint256)",
  "function requests(uint256) view returns (address user, string prompt, bool fulfilled, string answer)",
  "event ChatRequested(uint256 indexed id, address indexed user, string prompt)",
  "event ChatFulfilled(uint256 indexed id, string answer)"
];

const chatAddress = process.env.CHAT_ADDRESS;
if (!chatAddress) {
  console.error("Error: CHAT_ADDRESS not set in .env file");
  process.exit(1);
}

const chatContract = new ethers.Contract(chatAddress, chatAbi, provider);

// Logging function
function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}`;
  console.log(logMessage);
  
  fs.appendFileSync(LOG_FILE, logMessage + "\n");
}

// Check blockchain status
async function checkBlockchainStatus() {
  try {
    const blockNumber = await provider.getBlockNumber();
    const block = await provider.getBlock(blockNumber);
    const blockTimestamp = new Date(block.timestamp * 1000);
    const now = new Date();
    const blockAge = Math.floor((now - blockTimestamp) / 1000);
    
    log(`Current block: ${blockNumber}, age: ${blockAge}s`);
    
    if (blockAge > 120) {
      log(`WARNING: Block is ${blockAge} seconds old, might indicate network issues`);
    }
    
    return true;
  } catch (error) {
    log(`ERROR: Failed to check blockchain status: ${error.message}`);
    return false;
  }
}

// Check contract status
async function checkContractStatus() {
  try {
    const nextRequestId = await chatContract.nextRequestId();
    log(`Next request ID: ${nextRequestId.toString()}`);
    
    // Check the last few requests
    const numToCheck = Math.min(5, nextRequestId.toNumber());
    let pendingRequests = 0;
    
    for (let i = 1; i <= numToCheck; i++) {
      const reqId = nextRequestId.toNumber() - i;
      if (reqId < 0) break;
      
      const request = await chatContract.requests(reqId);
      if (!request.fulfilled) {
        pendingRequests++;
        log(`WARNING: Request #${reqId} is still pending`);
      }
    }
    
    if (pendingRequests > 0) {
      log(`WARNING: ${pendingRequests} recent requests are still pending`);
    }
    
    return true;
  } catch (error) {
    log(`ERROR: Failed to check contract status: ${error.message}`);
    return false;
  }
}

// Check quantum API status
async function checkQuantumApiStatus() {
  try {
    const response = await axios.get(QUANTUM_HEALTH_URL, { timeout: 5000 });
    
    if (response.status === 200 && response.data.status === "healthy") {
      log(`Quantum API is healthy: ${JSON.stringify(response.data)}`);
      return true;
    } else {
      log(`WARNING: Quantum API returned unexpected status: ${JSON.stringify(response.data)}`);
      return false;
    }
  } catch (error) {
    log(`ERROR: Failed to check Quantum API status: ${error.message}`);
    return false;
  }
}

// Test QRNG
async function testQrng() {
  try {
    const response = await axios.get(`${QUANTUM_API_URL}/qrng/seed?bits=8`, { timeout: 5000 });
    
    if (response.status === 200 && response.data.seed) {
      log(`QRNG test successful: seed=${response.data.seed}`);
      return true;
    } else {
      log(`WARNING: QRNG test returned unexpected response: ${JSON.stringify(response.data)}`);
      return false;
    }
  } catch (error) {
    log(`ERROR: Failed to test QRNG: ${error.message}`);
    return false;
  }
}

// Test QSC
async function testQsc() {
  try {
    const response = await axios.post(
      `${QUANTUM_API_URL}/qsc/classify`,
      { text: "Hello world" },
      { timeout: 5000 }
    );
    
    if (response.status === 200 && response.data.hasOwnProperty("is_unsafe")) {
      log(`QSC test successful: is_unsafe=${response.data.is_unsafe}`);
      return true;
    } else {
      log(`WARNING: QSC test returned unexpected response: ${JSON.stringify(response.data)}`);
      return false;
    }
  } catch (error) {
    log(`ERROR: Failed to test QSC: ${error.message}`);
    return false;
  }
}

// Main monitoring function
async function monitor() {
  log("=== Starting monitoring cycle ===");
  
  const blockchainOk = await checkBlockchainStatus();
  const contractOk = await checkContractStatus();
  const quantumApiOk = await checkQuantumApiStatus();
  
  // Only test QRNG and QSC if the quantum API is up
  let qrngOk = false;
  let qscOk = false;
  
  if (quantumApiOk) {
    qrngOk = await testQrng();
    qscOk = await testQsc();
  }
  
  // Overall status
  const allOk = blockchainOk && contractOk && quantumApiOk && qrngOk && qscOk;
  
  log(`Overall status: ${allOk ? "HEALTHY" : "UNHEALTHY"}`);
  log("=== Monitoring cycle complete ===\n");
  
  return allOk;
}

// Start monitoring
log("KontourCoin ChatGPT dApp Worker Monitor starting...");
log(`Monitoring contract at: ${chatAddress}`);
log(`Quantum API at: ${QUANTUM_API_URL}`);
log(`Monitoring interval: ${MONITOR_INTERVAL}ms`);

// Run immediately, then on interval
monitor();
setInterval(monitor, MONITOR_INTERVAL);

// Handle graceful shutdown
process.on("SIGINT", () => {
  log("Monitor shutting down...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  log("Monitor shutting down...");
  process.exit(0);
});