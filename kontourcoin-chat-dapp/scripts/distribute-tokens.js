// Script to distribute KontourCoin (KTC) tokens to users
// Usage: node distribute-tokens.js <recipient-address> <amount>

require("dotenv").config();
const { ethers } = require("ethers");

async function distributeTokens() {
  // Check command line arguments
  const args = process.argv.slice(2);
  if (args.length !== 2) {
    console.error("Usage: node distribute-tokens.js <recipient-address> <amount>");
    process.exit(1);
  }

  const recipientAddress = args[0];
  const amount = args[1];

  // Validate Ethereum address
  if (!ethers.utils.isAddress(recipientAddress)) {
    console.error("Error: Invalid Ethereum address");
    process.exit(1);
  }

  // Validate amount
  if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
    console.error("Error: Amount must be a positive number");
    process.exit(1);
  }

  try {
    // Connect to the network
    const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    const deployer = wallet.address;
    
    console.log(`Connected to network with account: ${deployer}`);
    
    // Get KontourCoin contract address from .env or use provided address
    const ktcAddress = process.env.KTC_ADDRESS;
    if (!ktcAddress) {
      console.error("Error: KTC_ADDRESS not found in .env file");
      process.exit(1);
    }
    
    // KontourCoin ABI (minimal for transfer)
    const ktcAbi = [
      "function name() view returns (string)",
      "function symbol() view returns (string)",
      "function balanceOf(address) view returns (uint256)",
      "function transfer(address to, uint256 amount) returns (bool)"
    ];
    
    // Create contract instance
    const ktcContract = new ethers.Contract(ktcAddress, ktcAbi, wallet);
    
    // Get token info
    const tokenName = await ktcContract.name();
    const tokenSymbol = await ktcContract.symbol();
    const senderBalance = await ktcContract.balanceOf(deployer);
    const formattedBalance = ethers.utils.formatUnits(senderBalance, 18);
    
    console.log(`Token: ${tokenName} (${tokenSymbol})`);
    console.log(`Your balance: ${formattedBalance} ${tokenSymbol}`);
    
    // Convert amount to token units (with 18 decimals)
    const tokenAmount = ethers.utils.parseUnits(amount, 18);
    
    // Check if sender has enough balance
    if (senderBalance.lt(tokenAmount)) {
      console.error(`Error: Insufficient balance. You have ${formattedBalance} ${tokenSymbol}`);
      process.exit(1);
    }
    
    console.log(`Sending ${amount} ${tokenSymbol} to ${recipientAddress}...`);
    
    // Send tokens
    const tx = await ktcContract.transfer(recipientAddress, tokenAmount);
    console.log(`Transaction submitted: ${tx.hash}`);
    
    // Wait for transaction to be mined
    console.log("Waiting for confirmation...");
    const receipt = await tx.wait();
    
    console.log(`Transaction confirmed in block ${receipt.blockNumber}`);
    console.log(`Successfully sent ${amount} ${tokenSymbol} to ${recipientAddress}`);
    
    // Get updated balances
    const newSenderBalance = await ktcContract.balanceOf(deployer);
    const recipientBalance = await ktcContract.balanceOf(recipientAddress);
    
    console.log(`Your new balance: ${ethers.utils.formatUnits(newSenderBalance, 18)} ${tokenSymbol}`);
    console.log(`Recipient balance: ${ethers.utils.formatUnits(recipientBalance, 18)} ${tokenSymbol}`);
    
  } catch (error) {
    console.error("Error distributing tokens:", error.message);
    if (error.reason) {
      console.error("Reason:", error.reason);
    }
    process.exit(1);
  }
}

// Execute the function
distributeTokens().catch(console.error);