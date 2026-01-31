# KontourCoin Workspace Setup Instructions

This guide will help you set up the development environment for the KontourCoin ChatGPT dApp with Quantum enhancements.

## Prerequisites Installation

### 1. Install Node.js and npm

1. Download Node.js LTS version (16.x or later) from [nodejs.org](https://nodejs.org/)
2. Run the installer and follow the installation wizard
3. Verify installation by opening a new command prompt and running:
   ```
   node -v
   npm -v
   ```

### 2. Install Python for Quantum Services

1. Download Python 3.9+ from [python.org](https://www.python.org/downloads/)
2. During installation, check "Add Python to PATH"
3. Verify installation:
   ```
   python --version
   pip --version
   ```

### 3. Install Git (if not already installed)

1. Download Git from [git-scm.com](https://git-scm.com/downloads)
2. Install with default options
3. Verify installation:
   ```
   git --version
   ```

## Project Setup

### 1. Install Project Dependencies

Open a command prompt in the project root directory and run:

```bash
# Install root project dependencies
npm install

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

1. Update the `.env` file in the root directory:
   ```
   RPC_URL=https://goerli.infura.io/v3/YOUR_INFURA_KEY
   PRIVATE_KEY=0xYOUR_PRIVATE_KEY_FOR_DEPLOYMENT
   KTC_ADDRESS=
   CHAT_ADDRESS=
   FAUCET_ADDRESS=
   ```

2. Update the `worker/.env` file:
   ```
   RPC_URL=https://goerli.infura.io/v3/YOUR_INFURA_KEY
   PRIVATE_KEY=0xYOUR_PRIVATE_KEY_FOR_WORKER
   CHAT_ADDRESS=
   OPENAI_API_KEY=sk-YOUR_OPENAI_API_KEY
   QUANTUM_API_URL=http://localhost:5000/api
   ```

3. Update the `frontend/.env` file:
   ```
   REACT_APP_KTC_ADDRESS=
   REACT_APP_CHAT_ADDRESS=
   REACT_APP_FAUCET_ADDRESS=
   ```

## Deployment Steps

### 1. Deploy Smart Contracts

```bash
# Compile contracts
npx hardhat compile

# Deploy to Goerli testnet
npx hardhat run scripts/deploy.js --network goerli
```

After deployment, update all `.env` files with the deployed contract addresses.

### 2. Start Quantum Services

```bash
cd quantum
python quantum_api.py
```

### 3. Start Worker

In a new command prompt:
```bash
cd worker
node index.js
```

### 4. Start Frontend

In a new command prompt:
```bash
cd frontend
npm start
```

## Docker Deployment (Alternative)

If you prefer using Docker:

1. Install Docker Desktop from [docker.com](https://www.docker.com/products/docker-desktop)

2. Update all `.env` files with your configuration

3. Build and start the containers:
   ```bash
   docker-compose up -d
   ```

## Testing

1. Test quantum features:
   ```bash
   cd quantum
   python test_quantum_features.py --all
   ```

2. Check deployment status:
   ```bash
   node scripts/check-deployment.js
   ```

3. Monitor the worker:
   ```bash
   cd worker
   node monitor.js
   ```

## Troubleshooting

If you encounter issues:

1. Ensure all environment variables are correctly set
2. Check that you have sufficient ETH in your wallet for deployments
3. Verify that all services are running (quantum API, worker, frontend)
4. Check the logs for each service for specific error messages