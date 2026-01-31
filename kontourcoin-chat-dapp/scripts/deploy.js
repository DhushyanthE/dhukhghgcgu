async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with", deployer.address);

  // Get configuration from environment or use defaults
  const initialSupply = process.env.INITIAL_SUPPLY || ethers.utils.parseUnits("1000000", 18);
  const pricePerRequest = process.env.PRICE_PER_REQUEST || ethers.utils.parseUnits("5", 18);
  const faucetAmount = process.env.FAUCET_AMOUNT || ethers.utils.parseUnits("10", 18);
  const faucetCooldown = process.env.FAUCET_COOLDOWN || 86400; // 24 hours in seconds

  console.log(`Initial Supply: ${ethers.utils.formatUnits(initialSupply, 18)} KTC`);
  console.log(`Price Per Request: ${ethers.utils.formatUnits(pricePerRequest, 18)} KTC`);
  console.log(`Faucet Amount: ${ethers.utils.formatUnits(faucetAmount, 18)} KTC`);
  console.log(`Faucet Cooldown: ${faucetCooldown} seconds`);

  // Deploy KontourCoin (KTC)
  console.log("\nDeploying KontourCoin...");
  const KTC = await ethers.getContractFactory("KontourCoin");
  const ktc = await KTC.deploy(initialSupply);
  await ktc.deployed();
  console.log("KontourCoin deployed to:", ktc.address);

  // Deploy ChatService
  console.log("\nDeploying ChatService...");
  const Chat = await ethers.getContractFactory("ChatService");
  const chat = await Chat.deploy(ktc.address, pricePerRequest);
  await chat.deployed();
  console.log("ChatService deployed to:", chat.address);

  // Deploy KontourFaucet
  console.log("\nDeploying KontourFaucet...");
  const Faucet = await ethers.getContractFactory("KontourFaucet");
  const faucet = await Faucet.deploy(ktc.address, faucetAmount, faucetCooldown);
  await faucet.deployed();
  console.log("KontourFaucet deployed to:", faucet.address);

  // Fund the faucet with KTC
  console.log("\nFunding the faucet...");
  const faucetFunding = process.env.FAUCET_FUNDING || ethers.utils.parseUnits("10000", 18);
  console.log(`Sending ${ethers.utils.formatUnits(faucetFunding, 18)} KTC to faucet`);
  
  const fundTx = await ktc.transfer(faucet.address, faucetFunding);
  await fundTx.wait();
  console.log(`Faucet funded in transaction: ${fundTx.hash}`);

  // Log deployment summary
  console.log("\n=== Deployment Summary ===");
  console.log(`Network: ${network.name}`);
  console.log(`KontourCoin (KTC): ${ktc.address}`);
  console.log(`ChatService: ${chat.address}`);
  console.log(`KontourFaucet: ${faucet.address}`);
  console.log("\nNext steps:");
  console.log("1. Update .env files with the deployed addresses");
  console.log("2. Verify contracts on Etherscan");
  console.log("3. Start the off-chain worker and frontend");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });