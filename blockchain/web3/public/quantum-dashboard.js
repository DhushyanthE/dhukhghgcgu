/**
 * Quantum-Enhanced Blockchain Dashboard
 * Provides visualization and interaction with quantum-enhanced blockchain features
 */

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', initDashboard);

// Global variables
let provider;
let signer;
let supplyChainContract;
let tokenContract;
let quantumOptimizationEnabled = false;

// Dashboard elements
const connectButton = document.getElementById('connect-wallet');
const quantumToggle = document.getElementById('quantum-toggle');
const optimizeButton = document.getElementById('optimize-network');
const recordShipmentButton = document.getElementById('record-shipment');
const shipmentIdInput = document.getElementById('shipment-id');
const locationInput = document.getElementById('location');
const shipmentsList = document.getElementById('shipments-list');
const optimizationResults = document.getElementById('optimization-results');

/**
 * Initialize the dashboard
 */
async function initDashboard() {
  // Set up event listeners
  connectButton.addEventListener('click', connectWallet);
  quantumToggle.addEventListener('change', toggleQuantumOptimization);
  optimizeButton.addEventListener('click', optimizeNetwork);
  recordShipmentButton.addEventListener('click', recordShipment);
  
  // Check if wallet is already connected
  if (window.ethereum) {
    provider = new ethers.providers.Web3Provider(window.ethereum);
    try {
      // Check if already connected
      const accounts = await provider.listAccounts();
      if (accounts.length > 0) {
        await connectWallet();
      }
    } catch (error) {
      console.error('Error checking connection:', error);
    }
  }
}

/**
 * Connect to wallet
 */
async function connectWallet() {
  try {
    // Request account access
    await window.ethereum.request({ method: 'eth_requestAccounts' });
    
    // Get provider and signer
    provider = new ethers.providers.Web3Provider(window.ethereum);
    signer = provider.getSigner();
    
    // Get connected address
    const address = await signer.getAddress();
    connectButton.textContent = `Connected: ${address.substring(0, 6)}...${address.substring(38)}`;
    
    // Initialize contracts
    initializeContracts();
    
    // Enable dashboard features
    enableDashboardFeatures();
    
    // Load initial data
    loadDashboardData();
  } catch (error) {
    console.error('Error connecting wallet:', error);
    alert('Error connecting wallet. Please try again.');
  }
}

/**
 * Initialize contract instances
 */
function initializeContracts() {
  // Supply Chain contract
  const supplyChainAddress = '0x...'; // Replace with actual address
  const supplyChainAbi = [...]; // Replace with actual ABI
  supplyChainContract = new ethers.Contract(supplyChainAddress, supplyChainAbi, signer);
  
  // Token contract
  const tokenAddress = '0x...'; // Replace with actual address
  const tokenAbi = [...]; // Replace with actual ABI
  tokenContract = new ethers.Contract(tokenAddress, tokenAbi, signer);
}

/**
 * Enable dashboard features after wallet connection
 */
function enableDashboardFeatures() {
  quantumToggle.disabled = false;
  optimizeButton.disabled = false;
  recordShipmentButton.disabled = false;
  shipmentIdInput.disabled = false;
  locationInput.disabled = false;
}

/**
 * Toggle quantum optimization
 */
function toggleQuantumOptimization() {
  quantumOptimizationEnabled = quantumToggle.checked;
  console.log(`Quantum optimization ${quantumOptimizationEnabled ? 'enabled' : 'disabled'}`);
}

