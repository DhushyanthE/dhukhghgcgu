// Script to deploy the KontourFaucet contract separately
// Usage: npx hardhat run scripts/deploy-faucet.js --network goerli

require("dotenv").config();
const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying KontourFaucet with", deployer.address);

  // Get KontourCoin address from .env
  const ktcAddress = process.env.KTC_ADDRESS;
  if (!ktcAddress) {
    console.error("Error: KTC_ADDRESS not found in .env file");
    process.exit(1);
  }

  // Get configuration from environment or use defaults
  const faucetAmount = process.env.FAUCET_AMOUNT || ethers.utils.parseUnits("10", 18);
  const faucetCooldown = process.env.FAUCET_COOLDOWN || 86400; // 24 hours in seconds
  const faucetFunding = process.env.FAUCET_FUNDING || ethers.utils.parseUnits("10000", 18);

  console.log(`KontourCoin Address: ${ktcAddress}`);
  console.log(`Faucet Amount: ${ethers.utils.formatUnits(faucetAmount, 18)} KTC per request`);
  console.log(`Faucet Cooldown: ${faucetCooldown} seconds`);
  console.log(`Initial Faucet Funding: ${ethers.utils.formatUnits(faucetFunding, 18)} KTC`);

  // Deploy KontourFaucet
  const Faucet = await ethers.getContractFactory("KontourFaucet");
  const faucet = await Faucet.deploy(ktcAddress, faucetAmount, faucetCooldown);
  
  console.log("Deploying...");
  await faucet.deployed();
  console.log("KontourFaucet deployed to:", faucet.address);

  // Fund the faucet with KTC
  console.log("\nFunding the faucet...");
  
  // Get KontourCoin contract instance
  const ktcAbi = [
    "function transfer(address to, uint256 amount) returns (bool)",
    "function approve(address spender, uint256 amount) returns (bool)"
  ];
  const ktc = new ethers.Contract(ktcAddress, ktcAbi, deployer);
  
  try {
    const fundTx = await ktc.transfer(faucet.address, faucetFunding);
    console.log(`Transaction submitted: ${fundTx.hash}`);
    
    await fundTx.wait();
    console.log(`Faucet funded with ${ethers.utils.formatUnits(faucetFunding, 18)} KTC`);
  } catch (error) {
    console.error("Error funding faucet:", error.message);
    console.log("Note: You can manually fund the faucet later by sending KTC tokens to the faucet address");
  }

  console.log("\n=== Deployment Summary ===");
  console.log(`KontourFaucet: ${faucet.address}`);
  console.log("\nTo verify on Etherscan:");
  console.log(`npx hardhat verify --network ${network.name} ${faucet.address} "${ktcAddress}" "${faucetAmount}" "${faucetCooldown}"`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });