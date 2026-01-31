# KontourCoin ChatGPT dApp Deployment Simulation

This document simulates the deployment process for the KontourCoin ChatGPT dApp with Quantum enhancements. Follow these steps after installing the prerequisites.

## Prerequisites Installation

Before deploying, you need to install:

1. **Node.js and npm**:
   - Download from [nodejs.org](https://nodejs.org/) (LTS version recommended)
   - Run the installer and follow the prompts
   - Verify installation with `node -v` and `npm -v`

2. **Python for Quantum Services**:
   - Download Python 3.9+ from [python.org](https://www.python.org/downloads/)
   - During installation, check "Add Python to PATH"
   - Verify installation with `python --version` and `pip --version`

## Deployment Process Simulation

### 1. Install Project Dependencies

```bash
# Navigate to the project directory
cd d:\lib\kontourcoin-chat-dapp

# Install root project dependencies
npm install

# Output would show:
# added X packages, and audited Y packages in Z seconds
# found 0 vulnerabilities

# Install worker dependencies
cd worker
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..

# Install Python dependencies for quantum services
cd quantum
pip install -r requirements.txt
cd ..
```

### 2. Configure Environment Variables

Update the `.env` file in the root directory with your configuration:

```
# Network Configuration
RPC_URL=https://goerli.infura.io/v3/YOUR_INFURA_KEY
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
MAINNET_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY

# Deployment Account
PRIVATE_KEY=0xYOUR_PRIVATE_KEY

# Etherscan Verification
ETHERSCAN_API_KEY=YOUR_ETHERSCAN_API_KEY

# Contract Parameters
INITIAL_SUPPLY=1000000000000000000000000
PRICE_PER_REQUEST=5000000000000000000
FAUCET_AMOUNT=10000000000000000000
FAUCET_COOLDOWN=86400
FAUCET_FUNDING=10000000000000000000000

# OpenAI Configuration
OPENAI_API_KEY=sk-YOUR_OPENAI_API_KEY
```

### 3. Deploy Smart Contracts

```bash
# Compile contracts
npx hardhat compile

# Output would show:
# Compiling X Solidity files
# Compilation finished successfully

# Deploy to local Hardhat network for testing
npx hardhat node
# In a new terminal:
npx hardhat run scripts/deploy.js --network localhost

# Output would show:
# Deploying with 0x8A456e8A663D1FB34b18A7D0B3c56d7b2Fd0e8B7
# Initial Supply: 1000000 KTC
# Price Per Request: 5 KTC
# Faucet Amount: 10 KTC
# Faucet Cooldown: 86400 seconds
# 
# Deploying KontourCoin...
# KontourCoin deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
# 
# Deploying ChatService...
# ChatService deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
# 
# Deploying KontourFaucet...
# KontourFaucet deployed to: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
# 
# Funding the faucet...
# Sending 10000 KTC to faucet
# Faucet funded in transaction: 0x...
# 
# === Deployment Summary ===
# Network: localhost
# KontourCoin (KTC): 0x5FbDB2315678afecb367f032d93F642f64180aa3
# ChatService: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
# KontourFaucet: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

### 4. Update Environment Variables with Contract Addresses

Update the `.env` file with the deployed contract addresses:

```
# Deployed Contract Addresses
KTC_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
CHAT_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
FAUCET_ADDRESS=0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

Also update the `worker/.env` and `frontend/.env` files with these addresses.

### 5. Start Quantum Services

```bash
cd quantum
python quantum_api.py

# Output would show:
# Quantum API server starting...
# Loading quantum models...
# Quantum Random Number Generator initialized
# Quantum Safety Classifier initialized
# Quantum API server running on http://localhost:5000
```

### 6. Start Worker Service

In a new terminal:

```bash
cd worker
node index.js

# Output would show:
# KontourCoin ChatGPT dApp Worker starting...
# Connected to network: localhost
# Listening for ChatRequested events on contract: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
# Quantum API connected: http://localhost:5000/api
# Worker ready to process requests
```

### 7. Start Frontend

In a new terminal:

```bash
cd frontend
npm start

# Output would show:
# Starting the development server...
# Compiled successfully!
# 
# You can now view kontourcoin-chat-dapp in the browser.
# 
#   Local:            http://localhost:3000
#   On Your Network:  http://192.168.1.x:3000
```

### 8. Test the Deployment

1. Open a web browser and navigate to http://localhost:3000
2. Connect your wallet (MetaMask)
3. Get test tokens from the faucet
4. Approve KTC tokens for the ChatService
5. Submit a test prompt
6. Verify that the quantum-enhanced response is received

### 9. Monitor the Services

In a new terminal:

```bash
cd worker
node monitor.js

# Output would show:
# KontourCoin ChatGPT dApp Worker Monitor starting...
# Monitoring contract at: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
# Quantum API at: http://localhost:5000/api
# Monitoring interval: 60000ms
# === Starting monitoring cycle ===
# Current block: 12345, age: 2s
# Next request ID: 0
# Quantum API is healthy: {"status":"healthy","uptime":"00:05:23"}
# QRNG test successful: seed=157
# QSC test successful: is_unsafe=false
# Overall status: HEALTHY
# === Monitoring cycle complete ===
```

## Testnet Deployment (Goerli)

For deploying to Goerli testnet, you would:

1. Ensure your `.env` file has:
   - A valid Goerli RPC URL
   - A private key with Goerli ETH
   - An Etherscan API key for verification

2. Run the deployment:
   ```bash
   npx hardhat run scripts/deploy.js --network goerli
   ```

3. Verify the contracts on Etherscan:
   ```bash
   npx hardhat verify --network goerli 0xYourKTCAddress "1000000000000000000000000"
   npx hardhat verify --network goerli 0xYourChatAddress "0xYourKTCAddress" "5000000000000000000"
   npx hardhat verify --network goerli 0xYourFaucetAddress "0xYourKTCAddress" "10000000000000000000" "86400"
   ```

4. Update all `.env` files with the Goerli contract addresses
5. Start the quantum services, worker, and frontend as described above

## Docker Deployment

For a containerized deployment:

1. Ensure Docker is installed
2. Update all `.env` files with your configuration
3. Run:
   ```bash
   docker-compose up -d
   ```

4. This will start:
   - Quantum API service
   - Off-chain worker
   - Frontend web server

## Troubleshooting Common Issues

1. **Node.js or npm errors**:
   - Make sure Node.js (v16+) is installed
   - Try deleting `node_modules` and running `npm install` again

2. **Python errors**:
   - Ensure Python 3.9+ is installed
   - Check that all dependencies are installed with `pip install -r requirements.txt`

3. **Contract deployment failures**:
   - Check that your `.env` file has the correct RPC URL and private key
   - Ensure your wallet has sufficient ETH for gas

4. **Worker connection issues**:
   - Verify that contract addresses in `worker/.env` are correct
   - Check that the RPC URL is accessible

5. **Quantum API errors**:
   - Ensure all Python dependencies are installed
   - Check port availability (default: 5000)