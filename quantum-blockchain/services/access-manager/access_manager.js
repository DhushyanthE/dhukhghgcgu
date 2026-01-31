/**
 * Access Manager Service for Genomics + Blockchain + Quantum + AGI Workflow
 * 
 * This service:
 * - Subscribes to "AGI_Decision" events from the Event Bus
 * - Manages grantAccess() calls to the blockchain
 * - Enforces multi-sig or time-lock for large-value grants
 */

const { ethers } = require('ethers');
const socketIo = require('socket.io-client');
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
app.use(cors());
app.use(express.json());

// Connect to Ethereum provider
const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// Load ABI
const ABI = JSON.parse(fs.readFileSync(process.env.ABI_PATH, 'utf8'));
const registry = new ethers.Contract(process.env.REGISTRY_ADDR, ABI, wallet);

// Connect to Event Bus
const eventBusUrl = process.env.EVENT_BUS_URL || 'http://localhost:3000';
const socket = socketIo(eventBusUrl);

// In-memory storage for pending approvals
const pendingApprovals = new Map();
const completedApprovals = new Map();
const accessHistory = [];

// Constants
const HIGH_VALUE_THRESHOLD = ethers.utils.parseEther('1.0'); // 1 ETH
const TIMELOCK_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds
const MAX_HISTORY_SIZE = 1000;

// Connect to Event Bus
socket.on('connect', () => {
  console.log('Connected to Event Bus');
  
  // Subscribe to AGI decision events
  socket.emit('subscribe', ['agi:decision']);
});

socket.on('disconnect', () => {
  console.log('Disconnected from Event Bus');
});

// Handle AGI decision events
socket.on('event', async (data) => {
  if (data.topic === 'agi:decision') {
    const event = data.event;
    console.log(`Received AGI decision: ${event.decision} for request ${event.reqId}`);
    
    try {
      await processAgiDecision(event);
    } catch (error) {
      console.error('Error processing AGI decision:', error);
    }
  }
});

// Process AGI decision
async function processAgiDecision(event) {
  const { dataId, reqId, decision, reasoning, quantumSeed } = event;
  
  if (decision !== 'APPROVE') {
    console.log(`AGI denied access for request ${reqId}`);
    // No action needed for denials
    return;
  }
  
  try {
    // Get dataset details
    const dataset = await registry.datasets(dataId);
    const price = dataset.price;
    
    // Check if this is a high-value dataset
    const isHighValue = price.gt(HIGH_VALUE_THRESHOLD);
    
    if (isHighValue) {
      // For high-value datasets, create a pending approval with timelock
      const approvalId = uuidv4();
      const unlockTime = Date.now() + TIMELOCK_DURATION;
      
      pendingApprovals.set(approvalId, {
        dataId,
        reqId,
        decision,
        reasoning,
        quantumSeed,
        price: price.toString(),
        unlockTime,
        approvals: [wallet.address],
        status: 'pending',
        createdAt: Date.now()
      });
      
      console.log(`Created pending approval ${approvalId} for high-value dataset ${dataId}, request ${reqId}`);
      console.log(`Approval will be eligible for execution at ${new Date(unlockTime).toISOString()}`);
    } else {
      // For regular datasets, grant access immediately
      await grantAccess(dataId, reqId, quantumSeed);
    }
  } catch (error) {
    console.error(`Error processing AGI decision for request ${reqId}:`, error);
  }
}

// Grant access to dataset
async function grantAccess(dataId, reqId, quantumSeed) {
  try {
    console.log(`Granting access to dataset ${dataId} for request ${reqId}`);
    
    // Generate a CID for the encrypted key (in a real system, this would be an actual encrypted key)
    const cid = `Qm${Buffer.from(uuidv4()).toString('hex').substring(0, 44)}`;
    
    // Call the contract
    const tx = await registry.grantAccess(dataId, reqId, cid);
    console.log(`Transaction sent: ${tx.hash}`);
    
    // Wait for confirmation
    const receipt = await tx.wait();
    console.log(`Transaction confirmed: ${receipt.transactionHash}`);
    
    // Add to history
    addToHistory({
      dataId,
      reqId,
      cid,
      txHash: receipt.transactionHash,
      timestamp: Date.now(),
      quantumSeed
    });
    
    return receipt.transactionHash;
  } catch (error) {
    console.error(`Error granting access to dataset ${dataId} for request ${reqId}:`, error);
    throw error;
  }
}

// Execute pending approval
async function executePendingApproval(approvalId) {
  const approval = pendingApprovals.get(approvalId);
  
  if (!approval) {
    throw new Error(`Approval ${approvalId} not found`);
  }
  
  if (approval.status !== 'pending') {
    throw new Error(`Approval ${approvalId} is not pending`);
  }
  
  if (Date.now() < approval.unlockTime) {
    throw new Error(`Approval ${approvalId} is still time-locked until ${new Date(approval.unlockTime).toISOString()}`);
  }
  
  // Execute the approval
  const txHash = await grantAccess(approval.dataId, approval.reqId, approval.quantumSeed);
  
  // Update approval status
  approval.status = 'executed';
  approval.executedAt = Date.now();
  approval.txHash = txHash;
  
  // Move to completed approvals
  completedApprovals.set(approvalId, approval);
  pendingApprovals.delete(approvalId);
  
  return approval;
}

// Add approval to a pending approval
async function addApprovalSignature(approvalId, address) {
  const approval = pendingApprovals.get(approvalId);
  
  if (!approval) {
    throw new Error(`Approval ${approvalId} not found`);
  }
  
  if (approval.status !== 'pending') {
    throw new Error(`Approval ${approvalId} is not pending`);
  }
  
  if (approval.approvals.includes(address)) {
    throw new Error(`Address ${address} has already approved`);
  }
  
  // Add approval
  approval.approvals.push(address);
  
  return approval;
}

// Add to access history
function addToHistory(entry) {
  accessHistory.unshift(entry);
  
  // Trim history if needed
  if (accessHistory.length > MAX_HISTORY_SIZE) {
    accessHistory.length = MAX_HISTORY_SIZE;
  }
}

// API Routes

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    connectedToEventBus: socket.connected,
    pendingApprovals: pendingApprovals.size,
    completedApprovals: completedApprovals.size,
    accessHistorySize: accessHistory.length
  });
});

// Get pending approvals
app.get('/api/approvals/pending', (req, res) => {
  const approvals = Array.from(pendingApprovals.entries()).map(([id, approval]) => ({
    id,
    ...approval,
    timeRemaining: Math.max(0, approval.unlockTime - Date.now())
  }));
  
  res.json({ approvals });
});

// Get completed approvals
app.get('/api/approvals/completed', (req, res) => {
  const approvals = Array.from(completedApprovals.entries()).map(([id, approval]) => ({
    id,
    ...approval
  }));
  
  res.json({ approvals });
});

// Get access history
app.get('/api/access/history', (req, res) => {
  res.json({ history: accessHistory });
});

// Execute pending approval
app.post('/api/approvals/:id/execute', async (req, res) => {
  try {
    const { id } = req.params;
    const approval = await executePendingApproval(id);
    res.json({ success: true, approval });
  } catch (error) {
    console.error('Error executing approval:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Add approval signature
app.post('/api/approvals/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { address, signature } = req.body;
    
    if (!address || !signature) {
      return res.status(400).json({ success: false, error: 'Address and signature are required' });
    }
    
    // Verify signature (in a real system, this would verify the signature)
    // For now, we'll just accept it
    
    const approval = await addApprovalSignature(id, address);
    res.json({ success: true, approval });
  } catch (error) {
    console.error('Error adding approval signature:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Batch grant access
app.post('/api/access/batch', async (req, res) => {
  try {
    const { dataIds, reqIds } = req.body;
    
    if (!dataIds || !reqIds || !Array.isArray(dataIds) || !Array.isArray(reqIds) || dataIds.length !== reqIds.length) {
      return res.status(400).json({ success: false, error: 'Valid dataIds and reqIds arrays of equal length are required' });
    }
    
    // Generate CIDs for the encrypted keys
    const cids = dataIds.map(() => `Qm${Buffer.from(uuidv4()).toString('hex').substring(0, 44)}`);
    
    // Call the contract
    const tx = await registry.batchGrantAccess(dataIds, reqIds, cids);
    console.log(`Batch transaction sent: ${tx.hash}`);
    
    // Wait for confirmation
    const receipt = await tx.wait();
    console.log(`Batch transaction confirmed: ${receipt.transactionHash}`);
    
    // Add to history
    for (let i = 0; i < dataIds.length; i++) {
      addToHistory({
        dataId: dataIds[i],
        reqId: reqIds[i],
        cid: cids[i],
        txHash: receipt.transactionHash,
        timestamp: Date.now(),
        batchIndex: i
      });
    }
    
    res.json({
      success: true,
      txHash: receipt.transactionHash,
      dataIds,
      reqIds,
      cids
    });
  } catch (error) {
    console.error('Error in batch grant access:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Access Manager service running on port ${PORT}`);
});