// Script to check the status of deployed KontourCoin contracts
// Usage: node check-deployment.js

require("dotenv").config();
const { ethers } = require("ethers");

async function checkDeployment() {
  try {
    // Connect to the network
    const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
    
    // Get network information
    const network = await provider.getNetwork();
    console.log(`Connected to network: ${network.name} (chainId: ${network.chainId})`);
    
    // Get KontourCoin and ChatService addresses from .env
    const ktcAddress = process.env.KTC_ADDRESS;
    const chatAddress = process.env.CHAT_ADDRESS;
    
    if (!ktcAddress || !chatAddress) {
      console.error("Error: Contract addresses not found in .env file");
      console.error("Make sure KTC_ADDRESS and CHAT_ADDRESS are set");
      process.exit(1);
    }
    
    // ABIs for the contracts
    const ktcAbi = [
      "function name() view returns (string)",
      "function symbol() view returns (string)",
      "function decimals() view returns (uint8)",
      "function totalSupply() view returns (uint256)",
      "function balanceOf(address) view returns (uint256)"
    ];
    
    const chatAbi = [
      "function token() view returns (address)",
      "function owner() view returns (address)",
      "function pricePerRequest() view returns (uint256)",
      "function nextRequestId() view returns (uint256)"
    ];
    
    // Create contract instances
    const ktcContract = new ethers.Contract(ktcAddress, ktcAbi, provider);
    const chatContract = new ethers.Contract(chatAddress, chatAbi, provider);
    
    // Check if contracts exist
    const ktcCode = await provider.getCode(ktcAddress);
    const chatCode = await provider.getCode(chatAddress);
    
    if (ktcCode === "0x" || ktcCode === "0x0") {
      console.error(`Error: No contract found at KTC address ${ktcAddress}`);
      process.exit(1);
    }
    
    if (chatCode === "0x" || chatCode === "0x0") {
      console.error(`Error: No contract found at ChatService address ${chatAddress}`);
      process.exit(1);
    }
    
    console.log("\n=== KontourCoin (KTC) ===");
    console.log(`Address: ${ktcAddress}`);
    
    // Get KTC token information
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      ktcContract.name(),
      ktcContract.symbol(),
      ktcContract.decimals(),
      ktcContract.totalSupply()
    ]);
    
    console.log(`Name: ${name}`);
    console.log(`Symbol: ${symbol}`);
    console.log(`Decimals: ${decimals}`);
    console.log(`Total Supply: ${ethers.utils.formatUnits(totalSupply, decimals)} ${symbol}`);
    
    // Check deployer balance if private key is available
    if (process.env.PRIVATE_KEY) {
      const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
      const deployerAddress = wallet.address;
      const deployerBalance = await ktcContract.balanceOf(deployerAddress);
      
      console.log(`Deployer: ${deployerAddress}`);
      console.log(`Deployer Balance: ${ethers.utils.formatUnits(deployerBalance, decimals)} ${symbol}`);
    }
    
    console.log("\n=== ChatService ===");
    console.log(`Address: ${chatAddress}`);
    
    // Get ChatService information
    const [tokenAddress, owner, pricePerRequest, nextRequestId] = await Promise.all([
      chatContract.token(),
      chatContract.owner(),
      chatContract.pricePerRequest(),
      chatContract.nextRequestId()
    ]);
    
    console.log(`Token Address: ${tokenAddress}`);
    console.log(`Owner: ${owner}`);
    console.log(`Price Per Request: ${ethers.utils.formatUnits(pricePerRequest, decimals)} ${symbol}`);
    console.log(`Next Request ID: ${nextRequestId.toString()}`);
    
    // Verify token address matches
    if (tokenAddress.toLowerCase() !== ktcAddress.toLowerCase()) {
      console.warn("Warning: ChatService token address doesn't match KTC_ADDRESS in .env");
      console.warn(`ChatService token: ${tokenAddress}`);
      console.warn(`KTC_ADDRESS: ${ktcAddress}`);
    }
    
    // Check if deployer is owner
    if (process.env.PRIVATE_KEY) {
      const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
      const deployerAddress = wallet.address;
      
      if (owner.toLowerCase() !== deployerAddress.toLowerCase()) {
        console.warn("Warning: Deployer is not the owner of the ChatService contract");
        console.warn(`Owner: ${owner}`);
        console.warn(`Deployer: ${deployerAddress}`);
      } else {
        console.log("Deployer is the owner of the ChatService contract ✓");
      }
    }
    
    console.log("\n=== Deployment Status ===");
    console.log("KontourCoin (KTC): Deployed ✓");
    console.log("ChatService: Deployed ✓");
    console.log("\nDeployment check completed successfully!");
    
  } catch (error) {
    console.error("Error checking deployment:", error.message);
    if (error.reason) {
      console.error("Reason:", error.reason);
    }
    process.exit(1);
  }
}

// Execute the function
checkDeployment().catch(console.error);