# KontourCoin ChatGPT dApp Testing Guide

This guide will help you test the KontourCoin ChatGPT dApp on the Goerli testnet.

## Prerequisites

1. **MetaMask Wallet**
   - Install the [MetaMask browser extension](https://metamask.io/download.html)
   - Create or import a wallet
   - Connect to Goerli testnet

2. **Goerli ETH**
   - Get Goerli ETH from a faucet like [goerlifaucet.com](https://goerlifaucet.com/)
   - You'll need ETH for gas fees

3. **KontourCoin (KTC)**
   - You'll need KTC tokens for testing
   - Contact the project admin to receive test tokens, or
   - Use the faucet at: `https://faucet.kontourcoin.example.com`

## Testing Steps

### 1. Access the dApp

- Open the dApp at: `https://chat.kontourcoin.example.com`
- Or run locally with: `cd frontend && npm start`

### 2. Connect Your Wallet

- Click the "Connect Wallet" button in the top-right corner
- Select your MetaMask wallet
- Approve the connection request in MetaMask
- Verify your wallet address appears in the UI

### 3. Check Your KTC Balance

- Your KTC balance should be displayed in the UI
- Ensure you have at least 5 KTC for testing
- If not, get test tokens from the faucet

### 4. Approve KTC Tokens

- Click the "Approve KTC" button
- MetaMask will prompt you to approve the transaction
- Set an appropriate gas price and confirm
- Wait for the transaction to be confirmed
- The UI should update to show the approval status

### 5. Submit a Test Prompt

- Type a test prompt in the input field, e.g., "What is KontourCoin?"
- Click the "Send Request" button
- MetaMask will prompt you to confirm the transaction
- Set an appropriate gas price and confirm
- The UI should show "Request submitted..." and the transaction hash

### 6. Wait for the Response

- The off-chain worker will detect your request
- It will process the prompt with OpenAI
- Then submit the response back to the blockchain
- This process typically takes 15-30 seconds

### 7. View the Response

- The UI should automatically update with the AI response
- The response will appear in the chat interface
- Your KTC balance should be reduced by 5 KTC

### 8. Test Error Handling

Try these scenarios to test error handling:

- **Insufficient KTC Balance**: Try to submit a prompt with less than 5 KTC
- **Insufficient Approval**: Reset your approval to 0 and try to submit a prompt
- **Network Issues**: Disconnect from the internet and try to submit a prompt
- **Long Prompts**: Test with a very long prompt (1000+ characters)

### 9. Check Transaction History

- Open MetaMask and check your transaction history
- You should see the approval and request transactions
- Verify the gas costs and token transfers

## Troubleshooting

### Common Issues

1. **Transaction Pending Too Long**
   - Your gas price might be too low
   - Try increasing the gas price and resubmitting

2. **Approval Failed**
   - Ensure you have enough ETH for gas
   - Check that you're connected to Goerli testnet

3. **Request Not Processing**
   - The off-chain worker might be offline
   - Check the worker status at: `https://status.kontourcoin.example.com`

4. **UI Not Updating**
   - Try refreshing the page
   - Check your internet connection
   - Ensure your wallet is connected to Goerli

### Getting Help

If you encounter issues not covered in this guide:

- Open an issue on GitHub: `https://github.com/kontourcoin/chat-dapp/issues`
- Join our Discord: `https://discord.gg/kontourcoin`
- Email support: `support@kontourcoin.example.com`

## Reporting Bugs

When reporting bugs, please include:

1. A clear description of the issue
2. Steps to reproduce the problem
3. Transaction hashes (if applicable)
4. Browser and MetaMask version
5. Screenshots (if relevant)

Your feedback helps improve the dApp for everyone!