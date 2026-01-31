# KontourCoin Deployment Simulation

This document simulates the deployment process and workflow for the KontourCoin ChatGPT dApp.

## 1. Contract Deployment

### Install Dependencies
```bash
# Initialize the project
npm init -y

# Install Hardhat and dependencies
npm install --save-dev hardhat @nomiclabs/hardhat-ethers ethers dotenv @openzeppelin/contracts

# Initialize Hardhat
npx hardhat
```

### Deploy Contracts to Goerli Testnet
```bash
# Set environment variables in .env
RPC_URL=https://goerli.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=0xYOUR_PRIVATE_KEY

# Deploy contracts
npx hardhat run scripts/deploy.js --network goerli
```

### Deployment Output
```
Deploying with 0x8A456e8A663D1FB34b18A7D0B3c56d7b2Fd0e8B7
KontourCoin: 0x5FbDB2315678afecb367f032d93F642f64180aa3
ChatService: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

## 2. Configure Off-Chain Worker

Update the worker/.env file with the deployed contract addresses:

```
RPC_URL=https://goerli.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=0xYOUR_PRIVATE_KEY
CHAT_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
OPENAI_API_KEY=sk-YOUR_OPENAI_API_KEY
```

## 3. Configure Frontend

Update the frontend/.env file with the deployed contract addresses:

```
REACT_APP_KTC_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
REACT_APP_CHAT_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

## 4. Start the Off-Chain Worker

```bash
# Install dependencies
cd worker
npm install dotenv ethers openai

# Start the worker
node index.js
```

Worker Output:
```
Worker listening for ChatRequested…
```

## 5. Start the Frontend

```bash
# Install dependencies
cd frontend
npm install

# Start the development server
npm start
```

Frontend Output:
```
Starting the development server...

Compiled successfully!

You can now view kontourcoin-chat-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.1.5:3000
```

## 6. Complete Workflow Simulation

### Step 1: User Connects Wallet
- User visits http://localhost:3000
- Clicks "Connect Wallet" button
- MetaMask popup appears, user confirms connection
- Frontend displays user's address and KTC balance

### Step 2: User Approves KTC Tokens
- User clicks "Approve KTC" button
- MetaMask popup appears, user confirms transaction
- Transaction is submitted to the blockchain
- Frontend updates to show approval status

Transaction Details:
```
Transaction Hash: 0x8a7d53f45b7e89e612f7f4c7e380c65d0e0ea391a9616f3f556b156f45a67b3f
From: 0x8A456e8A663D1FB34b18A7D0B3c56d7b2Fd0e8B7
To: 0x5FbDB2315678afecb367f032d93F642f64180aa3 (KontourCoin)
Method: approve(address,uint256)
Parameters: [
  "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512", // ChatService address
  "5000000000000000000" // 5 KTC in wei
]
```

### Step 3: User Submits a Prompt
- User types "Explain how blockchain technology works" in the prompt field
- Clicks "Send Request" button
- MetaMask popup appears, user confirms transaction
- Transaction is submitted to the blockchain
- Frontend displays "Request submitted..." message

Transaction Details:
```
Transaction Hash: 0x3d2f7b1c6d8e9a5f4c7b2d1e0f8a9c6b5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a
From: 0x8A456e8A663D1FB34b18A7D0B3c56d7b2Fd0e8B7
To: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512 (ChatService)
Method: requestChat(string)
Parameters: ["Explain how blockchain technology works"]
```

### Step 4: Off-Chain Worker Processes the Request
- Worker detects the ChatRequested event
- Calls OpenAI API with the prompt
- Receives response from OpenAI
- Submits fulfillChat transaction to the blockchain

Worker Output:
```
New request #0 from 0x8A456e8A663D1FB34b18A7D0B3c56d7b2Fd0e8B7: Explain how blockchain technology works
Answering #0: Blockchain technology is a decentralized digital ledger system that records transactions across multiple computers. Here's how it works:

1. Distributed Ledger: Instead of having a central database, blockchain distributes identical copies of a ledger across a network of computers (nodes).

2. Blocks and Chains: Transactions are grouped into "blocks" and verified by network participants. Once verified, a block is added to the "chain" of previous blocks, creating a chronological record.

3. Consensus Mechanisms: For a block to be added, network participants must agree it's valid through consensus mechanisms like Proof of Work or Proof of Stake.

4. Cryptographic Security: Each block contains a cryptographic hash of the previous block, creating an unalterable chain. Any attempt to modify a block would require changing all subsequent blocks.

5. Transparency and Immutability: Once recorded, data cannot be altered without consensus, making the blockchain transparent and tamper-resistant.

6. Smart Contracts: Some blockchains support self-executing contracts with terms written in code, automatically executing when conditions are met.

This technology enables secure peer-to-peer transactions without intermediaries, with applications beyond cryptocurrency including supply chain management, voting systems, and digital identity verification.

Fulfilled #0 in tx 0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b
```

### Step 5: Frontend Displays the Response
- Frontend detects the ChatFulfilled event
- Displays the AI response in the chat interface
- Updates the UI to show the completed request

## 7. Transaction Flow Summary

1. **Token Approval**:
   - User → KontourCoin.approve(ChatService, 5 KTC)

2. **Chat Request**:
   - User → ChatService.requestChat("Explain how blockchain technology works")
   - KontourCoin.transferFrom(User, ChatService, 5 KTC) executed internally
   - Event: ChatRequested(0, User, "Explain how blockchain technology works")

3. **Response Fulfillment**:
   - Worker → ChatService.fulfillChat(0, "Blockchain technology is...")
   - Event: ChatFulfilled(0, "Blockchain technology is...")

4. **Token Flow**:
   - User's KTC balance decreased by 5 KTC
   - ChatService contract's KTC balance increased by 5 KTC
   - Owner can later withdraw accumulated KTC using ChatService.withdraw()