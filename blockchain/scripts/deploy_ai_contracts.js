const { ethers } = require("hardhat");

async function main() {
    console.log("🚀 Deploying Kontour Coin Web3 AI Contracts...");
    
    // Get deployer account
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with account:", deployer.address);
    console.log("Account balance:", (await deployer.getBalance()).toString());

    // Deploy KontourCoin token first
    console.log("\n📄 Deploying KontourCoin token...");
    const KontourCoin = await ethers.getContractFactory("KontourCoin");
    const kontourCoin = await KontourCoin.deploy();
    await kontourCoin.deployed();
    console.log("✅ KontourCoin deployed to:", kontourCoin.address);

    // Deploy AI Agent contract
    console.log("\n🤖 Deploying KontourAIAgent contract...");
    const KontourAIAgent = await ethers.getContractFactory("KontourAIAgent");
    const aiAgent = await KontourAIAgent.deploy(kontourCoin.address);
    await aiAgent.deployed();
    console.log("✅ KontourAIAgent deployed to:", aiAgent.address);

    // Deploy Cross-Chain Bridge contract
    console.log("\n🌉 Deploying CrossChainBridge contract...");
    const CrossChainBridge = await ethers.getContractFactory("CrossChainBridge");
    const bridge = await CrossChainBridge.deploy(kontourCoin.address);
    await bridge.deployed();
    console.log("✅ CrossChainBridge deployed to:", bridge.address);

    // Deploy DeFi Vault contract
    console.log("\n🏦 Deploying DeFiVault contract...");
    const DeFiVault = await ethers.getContractFactory("DeFiVault");
    const vault = await DeFiVault.deploy(kontourCoin.address);
    await vault.deployed();
    console.log("✅ DeFiVault deployed to:", vault.address);

    // Deploy NFT contract
    console.log("\n🎨 Deploying KontourNFT contract...");
    const KontourNFT = await ethers.getContractFactory("KontourNFT");
    const nft = await KontourNFT.deploy();
    await nft.deployed();
    console.log("✅ KontourNFT deployed to:", nft.address);

    // Deploy Quantum Security contract
    console.log("\n⚛️ Deploying QuantumSecurity contract...");
    const QuantumSecurity = await ethers.getContractFactory("QuantumSecurity");
    const quantum = await QuantumSecurity.deploy();
    await quantum.deployed();
    console.log("✅ QuantumSecurity deployed to:", quantum.address);

    // Setup initial configuration
    console.log("\n⚙️ Setting up initial configuration...");
    
    // Register AI agents
    const aiAgentIds = [
        "trading_agent_001",
        "analysis_agent_001", 
        "optimization_agent_001",
        "security_agent_001"
    ];
    
    const agentTypes = [
        "trading",
        "analysis",
        "optimization", 
        "security"
    ];

    for (let i = 0; i < aiAgentIds.length; i++) {
        const agentAddress = ethers.Wallet.createRandom().address;
        await aiAgent.registerAIAgent(aiAgentIds[i], agentTypes[i], agentAddress);
        console.log(`✅ Registered ${agentTypes[i]} agent: ${agentAddress}`);
    }

    // Mint initial tokens for testing
    console.log("\n💰 Minting initial tokens...");
    const initialSupply = ethers.utils.parseEther("1000000"); // 1M tokens
    await kontourCoin.mint(deployer.address, initialSupply);
    console.log("✅ Minted 1,000,000 KTR tokens to deployer");

    // Setup bridge networks
    console.log("\n🌐 Setting up bridge networks...");
    const networks = [
        { name: "Ethereum", chainId: 1 },
        { name: "Polygon", chainId: 137 },
        { name: "Solana", chainId: 999 } // Custom chain ID for Solana
    ];

    for (const network of networks) {
        await bridge.addSupportedNetwork(network.chainId, network.name);
        console.log(`✅ Added ${network.name} network (Chain ID: ${network.chainId})`);
    }

    // Create deployment summary
    const deploymentInfo = {
        network: "Kontour Mainnet",
        deployer: deployer.address,
        timestamp: new Date().toISOString(),
        contracts: {
            KontourCoin: kontourCoin.address,
            KontourAIAgent: aiAgent.address,
            CrossChainBridge: bridge.address,
            DeFiVault: vault.address,
            KontourNFT: nft.address,
            QuantumSecurity: quantum.address
        },
        aiAgents: aiAgentIds.map((id, index) => ({
            id,
            type: agentTypes[index],
            registered: true
        })),
        configuration: {
            initialSupply: "1,000,000 KTR",
            supportedNetworks: networks.length,
            quantumSecurityEnabled: true
        }
    };

    // Save deployment info
    const fs = require('fs');
    const path = require('path');
    
    const deploymentPath = path.join(__dirname, '../deployments');
    if (!fs.existsSync(deploymentPath)) {
        fs.mkdirSync(deploymentPath, { recursive: true });
    }
    
    fs.writeFileSync(
        path.join(deploymentPath, 'ai_contracts_deployment.json'),
        JSON.stringify(deploymentInfo, null, 2)
    );

    console.log("\n📋 Deployment Summary:");
    console.log("=".repeat(50));
    console.log(`Network: ${deploymentInfo.network}`);
    console.log(`Deployer: ${deploymentInfo.deployer}`);
    console.log(`Timestamp: ${deploymentInfo.timestamp}`);
    console.log("\n📄 Contract Addresses:");
    Object.entries(deploymentInfo.contracts).forEach(([name, address]) => {
        console.log(`${name}: ${address}`);
    });
    console.log("\n🤖 AI Agents Registered:");
    deploymentInfo.aiAgents.forEach(agent => {
        console.log(`${agent.type}: ${agent.id}`);
    });
    console.log("\n✅ Deployment completed successfully!");
    console.log(`📁 Deployment info saved to: ${path.join(deploymentPath, 'ai_contracts_deployment.json')}`);

    // Verify contracts (optional)
    if (process.env.ETHERSCAN_API_KEY) {
        console.log("\n🔍 Verifying contracts on Etherscan...");
        try {
            await hre.run("verify:verify", {
                address: kontourCoin.address,
                constructorArguments: [],
            });
            console.log("✅ KontourCoin verified");

            await hre.run("verify:verify", {
                address: aiAgent.address,
                constructorArguments: [kontourCoin.address],
            });
            console.log("✅ KontourAIAgent verified");

            await hre.run("verify:verify", {
                address: bridge.address,
                constructorArguments: [kontourCoin.address],
            });
            console.log("✅ CrossChainBridge verified");

        } catch (error) {
            console.log("⚠️ Verification failed:", error.message);
        }
    }

    return deploymentInfo;
}

// Error handling
main()
    .then((deploymentInfo) => {
        console.log("\n🎉 All contracts deployed and configured successfully!");
        process.exit(0);
    })
    .catch((error) => {
        console.error("\n❌ Deployment failed:");
        console.error(error);
        process.exit(1);
    });
