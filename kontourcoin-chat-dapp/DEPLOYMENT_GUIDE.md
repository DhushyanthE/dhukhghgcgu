# KontourCoin Deployment Guide

This guide provides step-by-step instructions for deploying the KontourCoin contracts and setting up the entire quantum-enhanced ChatGPT dApp.

## Prerequisites

- Node.js (v14+) and npm
- Python 3.9+ (for quantum services)
- MetaMask wallet with Goerli ETH (for testnet deployment)
- Infura or Alchemy API key (for RPC access)
- OpenAI API key

## 1. Project Setup

First, clone the repository and install dependencies:

```bash
# Clone the repository (if you're starting from a GitHub repo)
git clone https://github.com/yourusername/kontourcoin-chat-dapp.git
cd kontourcoin-chat-dapp

# Install root project dependencies
npm install
```

## 2. Configure Environment Variables

Create a `.env` file in the root directory:

```
# Network
RPC_URL=https://goerli.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=0xYOUR_PRIVATE_KEY_FOR_DEPLOYMENT

# Contract parameters
INITIAL_SUPPLY=1000000000000000000000000
PRICE_PER_REQUEST=5000000000000000000
```

## 3. Deploy KontourCoin and ChatService Contracts

Run the deployment script:

```bash
npx hardhat run scripts/deploy.js --network goerli
```

This will:
1. Deploy the KontourCoin (KTC) ERC-20 token
2. Deploy the ChatService contract
3. Output the contract addresses

Example output:
```
Deploying with 0x8A456e8A663D1FB34b18A7D0B3c56d7b2Fd0e8B7
KontourCoin deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
ChatService deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

## 4. Verify Contracts on Etherscan

Verify your contracts on Etherscan for transparency:

```bash
# Verify KontourCoin
npx hardhat verify --network goerli 0x5FbDB2315678afecb367f032d93F642f64180aa3 "1000000000000000000000000"

# Verify ChatService
npx hardhat verify --network goerli 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512 "0x5FbDB2315678afecb367f032d93F642f64180aa3" "5000000000000000000"
```

## 5. Set Up Quantum Services

Install Python dependencies and start the quantum services:

```bash
# Navigate to quantum directory
cd quantum

# Install dependencies
pip install -r requirements.txt

# Start the quantum API service
python quantum_api.py
```

For production, use Gunicorn:
```bash
gunicorn --bind 0.0.0.0:5000 quantum_api:app
```

## 6. Configure Off-Chain Worker

Create a `.env` file in the worker directory:

```
RPC_URL=https://goerli.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=0xYOUR_PRIVATE_KEY_FOR_WORKER
CHAT_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
OPENAI_API_KEY=sk-YOUR_OPENAI_API_KEY
QUANTUM_API_URL=http://localhost:5000/api
```

Install dependencies and start the worker:

```bash
# Navigate to worker directory
cd worker

# Install dependencies
npm install

# Start the worker
node index.js
```

## 7. Configure and Deploy Frontend

Create a `.env` file in the frontend directory:

```
REACT_APP_KTC_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
REACT_APP_CHAT_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

Build and deploy the frontend:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Build for production
npm run build

# Serve the build (for testing)
npx serve -s build
```

## 8. Docker Deployment (Optional)

For a containerized deployment, use Docker Compose:

```bash
# Create a .env file in the root directory with all required variables
# Then run:
docker-compose up -d
```

This will start:
- Quantum API service
- Off-chain worker
- Frontend web server

## 9. Distribute KTC Tokens

After deployment, you'll need to distribute KTC tokens to users:

1. Connect to the deployed KontourCoin contract using MetaMask and Etherscan
2. Use the `transfer` function to send tokens to user addresses
3. Alternatively, set up a faucet contract for testnet usage

Example transfer using ethers.js:
```javascript
const { ethers } = require("ethers");
require("dotenv").config();

async function distributeTokens() {
  const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
  
  const ktcAbi = [
    "function transfer(address to, uint256 amount) returns (bool)"
  ];
  
  const ktcContract = new ethers.Contract(
    "0x5FbDB2315678afecb367f032d93F642f64180aa3", 
    ktcAbi, 
    wallet
  );
  
  // Send 100 KTC to a user
  const tx = await ktcContract.transfer(
    "0xUserAddress", 
    ethers.utils.parseUnits("100", 18)
  );
  
  console.log(`Transaction hash: ${tx.hash}`);
  await tx.wait();
  console.log("Transfer complete!");
}

distributeTokens().catch(console.error);
```

## 10. Testing the Deployment

1. Visit your frontend URL
2. Connect your MetaMask wallet
3. Approve KTC tokens for the ChatService
4. Submit a test prompt
5. Verify that the quantum-enhanced response is received

## 11. Monitoring and Maintenance

Set up monitoring for your services:

1. Use PM2 for the Node.js worker:
   ```bash
   npm install -g pm2
   pm2 start worker/index.js --name kontour-worker
   ```

2. Use Supervisor for the Python quantum service:
   ```bash
   apt-get install supervisor
   # Create a config file in /etc/supervisor/conf.d/
   ```

3. Set up logging and alerts:
   - Configure log rotation
   - Set up error notifications
   - Implement health checks

## Troubleshooting

### Common Issues

1. **Transaction Reverted**
   - Check that you have enough ETH for gas
   - Verify contract addresses are correct
   - Ensure proper token approvals

2. **Worker Not Processing Requests**
   - Check RPC connection
   - Verify private key has access
   - Check OpenAI API key validity

3. **Quantum API Service Errors**
   - Ensure Python dependencies are installed
   - Check port availability
   - Verify API endpoints are accessible

4. **Frontend Connection Issues**
   - Check contract addresses in .env
   - Verify MetaMask is connected to correct network
   - Clear browser cache if needed

## Security Considerations

1. **Private Key Management**
   - Use environment variables, never hardcode keys
   - Consider using a hardware wallet for production
   - Implement key rotation policies

2. **Rate Limiting**
   - Implement rate limiting on the API
   - Consider adding request quotas per user

3. **Contract Security**
   - Consider a security audit before mainnet deployment
   - Implement emergency pause functionality
   - Test thoroughly on testnet before mainnet

## Mainnet Deployment

For mainnet deployment, follow the same steps but:

1. Use mainnet RPC URLs
2. Use a secure, funded wallet for deployment
3. Adjust gas prices accordingly
4. Consider professional security audits
5. Implement more robust monitoring