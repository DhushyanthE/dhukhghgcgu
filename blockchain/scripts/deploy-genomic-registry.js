// Script to deploy the GenomicDataRegistry contract
const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying GenomicDataRegistry contract...");

  // Get the contract factory
  const GenomicDataRegistry = await ethers.getContractFactory("GenomicDataRegistry");
  
  // Deploy the contract
  const registry = await GenomicDataRegistry.deploy();
  
  // Wait for deployment to complete
  await registry.deployed();
  
  console.log(`GenomicDataRegistry deployed to: ${registry.address}`);
  
  // Update the .env file in the backend directory
  const envPath = path.join(__dirname, "../../quantum-blockchain/backend/.env");
  
  if (fs.existsSync(envPath)) {
    console.log(`Updating ${envPath} with contract address...`);
    
    let envContent = fs.readFileSync(envPath, "utf8");
    
    // Replace the REGISTRY_ADDR line
    envContent = envContent.replace(
      /REGISTRY_ADDR=0x.*/,
      `REGISTRY_ADDR=${registry.address}`
    );
    
    fs.writeFileSync(envPath, envContent);
    console.log("Updated .env file with contract address");
  } else {
    console.log(`Warning: ${envPath} not found. Please update manually.`);
  }
  
  // Write deployment info to a file
  const deploymentInfo = {
    network: network.name,
    registryAddress: registry.address,
    deploymentTime: new Date().toISOString(),
  };
  
  const deploymentPath = path.join(__dirname, "../deployments");
  
  if (!fs.existsSync(deploymentPath)) {
    fs.mkdirSync(deploymentPath);
  }
  
  fs.writeFileSync(
    path.join(deploymentPath, `genomic-registry-${network.name}.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("Deployment info saved to:", path.join(deploymentPath, `genomic-registry-${network.name}.json`));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });// Script to deploy the GenomicDataRegistry contract
const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying GenomicDataRegistry contract...");

  // Get the contract factory
  const GenomicDataRegistry = await ethers.getContractFactory("GenomicDataRegistry");
  
  // Deploy the contract
  const registry = await GenomicDataRegistry.deploy();
  
  // Wait for deployment to complete
  await registry.deployed();
  
  console.log(`GenomicDataRegistry deployed to: ${registry.address}`);
  
  // Update the .env file in the backend directory
  const envPath = path.join(__dirname, "../../quantum-blockchain/backend/.env");
  
  if (fs.existsSync(envPath)) {
    console.log(`Updating ${envPath} with contract address...`);
    
    let envContent = fs.readFileSync(envPath, "utf8");
    
    // Replace the REGISTRY_ADDR line
    envContent = envContent.replace(
      /REGISTRY_ADDR=0x.*/,
      `REGISTRY_ADDR=${registry.address}`
    );
    
    fs.writeFileSync(envPath, envContent);
    console.log("Updated .env file with contract address");
  } else {
    console.log(`Warning: ${envPath} not found. Please update manually.`);
  }
  
  // Write deployment info to a file
  const deploymentInfo = {
    network: network.name,
    registryAddress: registry.address,
    deploymentTime: new Date().toISOString(),
  };
  
  const deploymentPath = path.join(__dirname, "../deployments");
  
  if (!fs.existsSync(deploymentPath)) {
    fs.mkdirSync(deploymentPath);
  }
  
  fs.writeFileSync(
    path.join(deploymentPath, `genomic-registry-${network.name}.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("Deployment info saved to:", path.join(deploymentPath, `genomic-registry-${network.name}.json`));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });