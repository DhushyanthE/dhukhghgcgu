# KontourCoin ChatGPT dApp with Quantum Enhancements

A medium-complexity ChatGPT-powered dApp on an EVM chain using KontourCoin (KTC), enhanced with quantum computing features for improved security and content safety.

## Architecture Overview

```
┌──────────────┐   1) requestChat()   ┌──────────────┐
│  User Wallet ├─────────────────────▶│ ChatService  │
└──────────────┘                      └─────┬────────┘
                                            │ Emits ChatRequested(requestId, user, prompt)
                                            ▼
                                ┌────────────────────────┐
                                │ Off-chain Worker       │
                                │ 1. QRNG seed           │
                                │ 2. QSC classify        │
                                │ 3. GPT call            │
                                │ 4. fulfillChat()       │
                                └──────┬─────────────────┘
                                       │ fulfillChat(requestId, answer)
                                       ▼
                                ┌──────┴─────────┐
                                │ ChatService    │
                                └──────┬─────────┘
                                       │ Emits ChatFulfilled(requestId, answer)
                                       ▼
                                ┌──────┴─────────┐
                                │ Frontend dApp  │
                                └────────────────┘
```

## Key Features

- **Token-Based Access**: Pay with KTC tokens to use ChatGPT
- **Quantum Random Number Generator (QRNG)**: True quantum entropy for enhanced security
- **Quantum Safety Classifier (QSC)**: Quantum circuit-based content safety verification
- **Blockchain Transparency**: All transactions and requests recorded on-chain
- **Decentralized Architecture**: Off-chain worker processes requests independently

## Components

1. **Solidity Contracts**
   - KontourCoin (ERC-20)
   - ChatService
   - KontourFaucet

2. **Quantum Microservices**
   - Quantum Random Number Generator
   - Quantum Safety Classifier
   - Quantum API Service

3. **Backend Off-chain Worker**
   - Listens for ChatRequested events
   - Integrates with quantum services
   - Calls OpenAI API
   - Fulfills requests on-chain

4. **React Frontend**
   - Connect wallet
   - Approve KTC tokens
   - Submit prompts
   - Display AI responses with quantum security indicators

## Setup Instructions

For detailed setup instructions, see [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md).

### Quick Start

```bash
# Install dependencies
npm install

# Deploy contracts to local Hardhat network
npm run deploy:local

# Start all services
npm run start:all
```

### Windows Users

We provide batch scripts for easy deployment:

- `deploy.bat` - Deploy the contracts
- `start-services.bat` - Start the services
- `test-deployment.bat` - Test the deployment

## Development Workspace

This project is set up as a VS Code workspace for easy development:

1. Open VS Code
2. File > Open Workspace from File...
3. Select `kontourcoin-chat-dapp.code-workspace`

## Testing

```bash
# Run contract tests
npm test

# Test quantum features
npm run quantum:test

# Check deployment status
npm run check
```

## Usage Flow

1. Connect your wallet to the dApp
2. Approve KTC tokens for the ChatService contract
3. Submit a prompt (costs 5 KTC per request)
4. The off-chain worker:
   - Gets a quantum random seed for the session
   - Checks prompt safety with the quantum classifier
   - Calls OpenAI API with the prompt
   - Returns the response to the blockchain
5. The quantum-secured response appears in the dApp interface

## Deployment

For detailed deployment instructions, see [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md).

## Documentation

- [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) - How to set up the development environment
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) - How to deploy the contracts and services
- [TESTING_GUIDE.md](./TESTING_GUIDE.md) - How to test the dApp
- [README.workspace.md](./README.workspace.md) - Detailed workspace documentation

## License

MIT