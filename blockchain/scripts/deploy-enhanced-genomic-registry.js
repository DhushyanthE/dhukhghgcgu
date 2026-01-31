// Script to deploy the EnhancedGenomicDataRegistry contract
const { ethers, upgrades } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying EnhancedGenomicDataRegistry contract...");

  // Get the contract factory
  const EnhancedGenomicDataRegistry = await ethers.getContractFactory("EnhancedGenomicDataRegistry");
  
  // Get deployer address
  const [deployer] = await ethers.getSigners();
  console.log(`Deploying with account: ${deployer.address}`);
  
  // Deploy as upgradeable contract (UUPS proxy pattern)
  const registry = await upgrades.deployProxy(
    EnhancedGenomicDataRegistry, 
    [deployer.address], // Admin address
    { 
      kind: 'uups',
      initializer: 'initialize'
    }
  );
  
  // Wait for deployment to complete
  await registry.deployed();
  
  console.log(`EnhancedGenomicDataRegistry proxy deployed to: ${registry.address}`);
  console.log(`EnhancedGenomicDataRegistry implementation deployed to: ${await upgrades.erc1967.getImplementationAddress(registry.address)}`);
  
  // Set up roles
  console.log("Setting up roles...");
  
  // Get role constants
  const AGI_ORACLE_ROLE = await registry.AGI_ORACLE_ROLE();
  const WORKER_ROLE = await registry.WORKER_ROLE();
  
  // Set AGI Oracle role to deployer for testing
  await registry.grantRole(AGI_ORACLE_ROLE, deployer.address);
  console.log(`Granted AGI_ORACLE_ROLE to ${deployer.address}`);
  
  // Update the .env files in the service directories
  const envPaths = [
    path.join(__dirname, "../../quantum-blockchain/services/agi-orchestrator/.env"),
    path.join(__dirname, "../../quantum-blockchain/services/access-manager/.env"),
    path.join(__dirname, "../../quantum-blockchain/services/indexing-cache/.env")
  ];
  
  for (const envPath of envPaths) {
    const envDir = path.dirname(envPath);
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(envDir)) {
      fs.mkdirSync(envDir, { recursive: true });
    }
    
    // Create or update .env file
    const envContent = `RPC_URL=https://goerli.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=0xYOUR_OWNER_KEY
REGISTRY_ADDR=${registry.address}
OPENAI_API_KEY=sk-YOUR_OPENAI_API_KEY
OPENAI_MODEL=gpt-4o-mini
IPFS_API=/ip4/127.0.0.1/tcp/5001/http
ABI_PATH=../../../blockchain/contracts/EnhancedGenomicDataRegistry.abi.json
EVENT_BUS_HOST=localhost
EVENT_BUS_PORT=9092
`;
    
    fs.writeFileSync(envPath, envContent);
    console.log(`Created/updated ${envPath}`);
  }
  
  // Write deployment info to a file
  const deploymentInfo = {
    network: network.name,
    registryAddress: registry.address,
    implementationAddress: await upgrades.erc1967.getImplementationAddress(registry.address),
    adminAddress: await upgrades.erc1967.getAdminAddress(registry.address),
    deploymentTime: new Date().toISOString(),
    deployer: deployer.address
  };
  
  const deploymentPath = path.join(__dirname, "../deployments");
  
  if (!fs.existsSync(deploymentPath)) {
    fs.mkdirSync(deploymentPath, { recursive: true });
  }
  
  fs.writeFileSync(
    path.join(deploymentPath, `enhanced-genomic-registry-${network.name}.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("Deployment info saved to:", path.join(deploymentPath, `enhanced-genomic-registry-${network.name}.json`));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });