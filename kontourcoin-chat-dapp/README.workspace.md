# KontourCoin ChatGPT dApp Workspace

This workspace contains the complete implementation of the KontourCoin ChatGPT dApp with Quantum enhancements. The project combines blockchain technology, AI, and quantum computing to create a secure and advanced chat platform.

## Workspace Structure

```
kontourcoin-chat-dapp/
├── contracts/                  # Smart contracts
│   ├── KontourCoin.sol         # ERC-20 token contract
│   ├── ChatService.sol         # Chat service contract
│   └── KontourFaucet.sol       # Token faucet for testing
├── frontend/                   # React frontend application
│   ├── public/                 # Static assets
│   └── src/                    # React components and logic
│       ├── abis/               # Contract ABIs
│       └── components/         # React components
├── quantum/                    # Quantum computing services
│   ├── quantum_api.py          # API for quantum services
│   ├── quantum_random.py       # Quantum random number generator
│   └── quantum_safety_classifier.py # Quantum safety classifier
├── scripts/                    # Deployment and utility scripts
│   ├── deploy.js               # Contract deployment script
│   ├── deploy-faucet.js        # Faucet deployment script
│   ├── check-deployment.js     # Deployment verification script
│   └── distribute-tokens.js    # Token distribution script
├── worker/                     # Off-chain worker service
│   ├── index.js                # Main worker logic
│   └── monitor.js              # Worker monitoring script
├── .env                        # Environment variables
├── hardhat.config.js           # Hardhat configuration
├── deploy.bat                  # Deployment script for Windows
├── start-services.bat          # Service starter for Windows
├── test-deployment.bat         # Testing script for Windows
└── kontourcoin-chat-dapp.code-workspace # VS Code workspace configuration
```

## Getting Started

### Opening the Workspace in VS Code

1. Open VS Code
2. File > Open Workspace from File...
3. Select `kontourcoin-chat-dapp.code-workspace`

### Setting Up the Environment

1. Install prerequisites:
   - Node.js (v16+)
   - Python 3.9+
   - Git

2. Install dependencies:
   ```bash
   # Root project dependencies
   npm install
   
   # Worker dependencies
   cd worker && npm install && cd ..
   
   # Frontend dependencies
   cd frontend && npm install && cd ..
   
   # Quantum service dependencies
   cd quantum && pip install -r requirements.txt && cd ..
   ```

3. Configure environment variables:
   - Update the `.env` file with your configuration
   - Update `worker/.env` and `frontend/.env` as needed

### Deployment Options

#### Option 1: Using the Deployment Scripts

For Windows users, we provide batch scripts for easy deployment:

1. Run `deploy.bat` to deploy the contracts
2. Run `start-services.bat` to start the services
3. Run `test-deployment.bat` to test the deployment

#### Option 2: Manual Deployment

1. Deploy contracts:
   ```bash
   npx hardhat run scripts/deploy.js --network goerli
   ```

2. Start quantum services:
   ```bash
   cd quantum && python quantum_api.py
   ```

3. Start worker:
   ```bash
   cd worker && node index.js
   ```

4. Start frontend:
   ```bash
   cd frontend && npm start
   ```

#### Option 3: Docker Deployment

1. Make sure Docker is installed
2. Run:
   ```bash
   docker-compose up -d
   ```

## Development Workflow

### Smart Contracts

1. Edit contracts in the `contracts/` directory
2. Compile with:
   ```bash
   npx hardhat compile
   ```
3. Test with:
   ```bash
   npx hardhat test
   ```
4. Deploy with:
   ```bash
   npx hardhat run scripts/deploy.js --network <network-name>
   ```

### Quantum Services

1. Edit quantum services in the `quantum/` directory
2. Test with:
   ```bash
   cd quantum && python test_quantum_features.py --all
   ```
3. Run with:
   ```bash
   cd quantum && python quantum_api.py
   ```

### Worker Service

1. Edit worker code in the `worker/` directory
2. Run with:
   ```bash
   cd worker && node index.js
   ```
3. Monitor with:
   ```bash
   cd worker && node monitor.js
   ```

### Frontend

1. Edit frontend code in the `frontend/` directory
2. Run with:
   ```bash
   cd frontend && npm start
   ```
3. Build for production with:
   ```bash
   cd frontend && npm run build
   ```

## VS Code Features

This workspace includes:

1. **Launch Configurations**:
   - Deploy Contracts
   - Run Worker
   - Run Monitor
   - Quantum API
   - Test Quantum Features

2. **Recommended Extensions**:
   - Solidity
   - Python
   - ESLint
   - Prettier
   - DotENV
   - TypeScript
   - Docker

3. **Custom Settings**:
   - Formatting on save
   - Linting configuration
   - Solidity compiler settings
   - Python linting and formatting

## Troubleshooting

### Common Issues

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

### Getting Help

If you encounter issues not covered here:

1. Check the error logs
2. Consult the documentation
3. Open an issue on the GitHub repository

## License

This project is licensed under the MIT License - see the LICENSE file for details.