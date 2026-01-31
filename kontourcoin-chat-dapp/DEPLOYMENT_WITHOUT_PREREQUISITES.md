# Deploying KontourCoin ChatGPT dApp Without Prerequisites

This guide provides instructions for deploying the KontourCoin ChatGPT dApp with Quantum enhancements when you don't have the prerequisites (Node.js, Python, Docker) installed on your system.

## Option 1: Install Prerequisites and Deploy

### Installing Node.js and npm

1. **Download Node.js**:
   - Go to [nodejs.org](https://nodejs.org/)
   - Download the LTS version (recommended)
   - Run the installer and follow the prompts
   - Make sure to check the option to add Node.js to your PATH

2. **Verify Installation**:
   - Open a new command prompt
   - Run `node -v` to verify Node.js is installed
   - Run `npm -v` to verify npm is installed

### Installing Python for Quantum Services

1. **Download Python**:
   - Go to [python.org/downloads](https://www.python.org/downloads/)
   - Download Python 3.9 or later
   - Run the installer
   - **Important**: Check "Add Python to PATH" during installation

2. **Verify Installation**:
   - Open a new command prompt
   - Run `python --version` to verify Python is installed
   - Run `pip --version` to verify pip is installed

### Deploy Using Batch Scripts

After installing the prerequisites:

1. Open a command prompt as Administrator
2. Navigate to the project directory:
   ```
   cd d:\lib\kontourcoin-chat-dapp
   ```
3. Run the deployment script:
   ```
   deploy.bat
   ```
4. Follow the prompts to deploy to your chosen network
5. After deployment, run the services:
   ```
   start-services.bat
   ```

## Option 2: Deploy Using Docker

Docker allows you to run the application without installing Node.js or Python directly on your system.

### Installing Docker Desktop

1. **Run the Docker installation script**:
   - Open PowerShell as Administrator
   - Navigate to the project directory:
     ```
     cd d:\lib\kontourcoin-chat-dapp
     ```
   - Run the installation script:
     ```
     .\install-docker.ps1
     ```
   - Follow the prompts to complete the installation
   - **Restart your computer** after installation

2. **Start Docker Desktop**:
   - Launch Docker Desktop from the Start menu
   - Wait for Docker to start (the whale icon in the system tray will stop animating)

### Configure Environment Variables

1. Edit the `.env` file in the project root directory:
   - Set `RPC_URL` to your Ethereum RPC endpoint
   - Set `PRIVATE_KEY` to your deployment wallet's private key
   - Set `OPENAI_API_KEY` to your OpenAI API key

### Deploy Using Docker Compose

1. **Deploy the contracts**:
   - Since this step requires Node.js, you have two options:
     
     a) **Use a temporary Node.js container**:
     ```
     docker run --rm -v ${PWD}:/app -w /app node:16 npm install && npx hardhat run scripts/deploy.js --network localhost
     ```
     
     b) **Deploy on a service like Remix** and update the contract addresses in your `.env` file

2. **Start the services**:
   - Open PowerShell as Administrator
   - Navigate to the project directory:
     ```
     cd d:\lib\kontourcoin-chat-dapp
     ```
   - Run Docker Compose:
     ```
     docker-compose up -d
     ```

3. **Access the application**:
   - Open a web browser
   - Navigate to http://localhost:3000

## Option 3: Deploy to a Cloud Provider

If you prefer not to install anything locally, you can deploy to a cloud provider:

1. **Create a Virtual Machine**:
   - AWS EC2, Google Cloud Compute Engine, or Azure VM
   - Choose Ubuntu 20.04 or later
   - Ensure it has at least 2GB RAM and 1 CPU

2. **Install Docker on the VM**:
   ```bash
   sudo apt update
   sudo apt install -y docker.io docker-compose
   sudo systemctl enable --now docker
   ```

3. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/kontourcoin-chat-dapp.git
   cd kontourcoin-chat-dapp
   ```

4. **Configure environment variables**:
   ```bash
   cp .env.example .env
   nano .env  # Edit with your values
   ```

5. **Deploy using Docker Compose**:
   ```bash
   docker-compose up -d
   ```

6. **Access the application**:
   - Open a web browser
   - Navigate to http://YOUR_VM_IP:3000

## Troubleshooting

### Node.js Installation Issues

- **Error**: 'node' is not recognized as an internal or external command
  - **Solution**: Restart your command prompt or computer after installation
  - **Alternative**: Add Node.js installation directory to your PATH manually

### Python Installation Issues

- **Error**: 'python' is not recognized as an internal or external command
  - **Solution**: Ensure "Add Python to PATH" was checked during installation
  - **Alternative**: Add Python installation directory to your PATH manually

### Docker Installation Issues

- **Error**: Docker Desktop requires Windows 10 Pro/Enterprise
  - **Solution**: Upgrade to Windows 10 Pro/Enterprise or use Docker Toolbox
  
- **Error**: Hardware virtualization not enabled
  - **Solution**: Enable virtualization in BIOS/UEFI settings

### Deployment Issues

- **Error**: Contract deployment fails
  - **Solution**: Ensure your wallet has sufficient ETH for gas
  - **Alternative**: Use a local Hardhat network for testing

- **Error**: Services can't connect to each other
  - **Solution**: Check that all services are running (`docker ps`)
  - **Alternative**: Check logs with `docker-compose logs`