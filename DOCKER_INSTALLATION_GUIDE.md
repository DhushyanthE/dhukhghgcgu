# Docker Installation Guide for Kontour Coin

## Overview
To run the complete Kontour Coin Enhanced Architecture, you need Docker Desktop installed on your system. This guide will help you install Docker and get the full platform running.

## Step 1: Install Docker Desktop

### For Windows:

1. **Download Docker Desktop**
   - Visit: https://www.docker.com/products/docker-desktop/
   - Click "Download for Windows"
   - Download the installer (Docker Desktop Installer.exe)

2. **System Requirements**
   - Windows 10 64-bit: Pro, Enterprise, or Education (Build 19041 or higher)
   - OR Windows 11 64-bit: Home or Pro version 21H2 or higher
   - WSL 2 feature enabled
   - At least 4GB RAM (8GB recommended)

3. **Installation Steps**
   - Run the Docker Desktop Installer.exe
   - Follow the installation wizard
   - Enable "Use WSL 2 instead of Hyper-V" option
   - Complete the installation and restart your computer

4. **Post-Installation**
   - Start Docker Desktop from the Start menu
   - Wait for Docker to start (you'll see the Docker icon in the system tray)
   - Open PowerShell and run: `docker --version` to verify installation

### For macOS:

1. **Download Docker Desktop**
   - Visit: https://www.docker.com/products/docker-desktop/
   - Choose the appropriate version for your Mac (Intel or Apple Silicon)

2. **Installation**
   - Open the downloaded .dmg file
   - Drag Docker to the Applications folder
   - Launch Docker from Applications
   - Follow the setup wizard

### For Linux:

1. **Ubuntu/Debian**
   ```bash
   # Update package index
   sudo apt-get update
   
   # Install Docker
   sudo apt-get install docker.io docker-compose
   
   # Start Docker service
   sudo systemctl start docker
   sudo systemctl enable docker
   
   # Add user to docker group
   sudo usermod -aG docker $USER
   ```

2. **CentOS/RHEL**
   ```bash
   # Install Docker
   sudo yum install docker docker-compose
   
   # Start Docker service
   sudo systemctl start docker
   sudo systemctl enable docker
   
   # Add user to docker group
   sudo usermod -aG docker $USER
   ```

## Step 2: Verify Docker Installation

Open a terminal/command prompt and run:

```bash
# Check Docker version
docker --version

# Check Docker Compose version
docker-compose --version

# Test Docker installation
docker run hello-world
```

You should see output confirming Docker is working correctly.

## Step 3: Configure Docker Resources

### Recommended Settings:
- **Memory**: 8GB minimum (16GB recommended)
- **CPU**: 4 cores minimum (8 cores recommended)
- **Disk**: 20GB minimum (50GB recommended)

### To Configure:
1. Open Docker Desktop
2. Go to Settings (gear icon)
3. Navigate to "Resources"
4. Adjust Memory, CPU, and Disk settings
5. Click "Apply & Restart"

## Step 4: Deploy Kontour Coin

Once Docker is installed and running:

### Windows:
```cmd
cd d:\lib
.\start-enhanced-kontour.bat
```

### Linux/macOS:
```bash
cd /path/to/kontour-coin
chmod +x start-enhanced-kontour.sh
./start-enhanced-kontour.sh
```

## Step 5: Access the Platform

After successful deployment, you can access:

- **Enhanced Dashboard**: http://localhost:3000
- **API Gateway**: http://localhost:8080
- **API Documentation**: http://localhost:8080/api/docs
- **Prometheus Metrics**: http://localhost:9090
- **Grafana Dashboards**: http://localhost:3000 (admin/kontour-admin)
- **ArangoDB**: http://localhost:8529 (root/kontour-admin)

## Troubleshooting

### Common Issues:

1. **Docker not starting**
   - Ensure virtualization is enabled in BIOS
   - Check Windows features: Hyper-V or WSL 2
   - Restart Docker Desktop

2. **Port conflicts**
   - Check if ports 3000, 8080, 9090 are available
   - Stop other services using these ports

3. **Memory issues**
   - Increase Docker memory allocation
   - Close unnecessary applications

4. **Permission issues (Linux)**
   - Add user to docker group: `sudo usermod -aG docker $USER`
   - Logout and login again

### Getting Help:

1. **Docker Documentation**: https://docs.docker.com/
2. **Docker Desktop Troubleshooting**: https://docs.docker.com/desktop/troubleshoot/
3. **Kontour Coin Issues**: Check the logs with `docker-compose logs -f`

## Alternative: Development Mode

If you can't install Docker immediately, you can run a limited version in development mode:

```cmd
# Windows
.\setup-development-environment.bat

# This will start the API Gateway and basic services
```

## Next Steps

1. **Install Docker Desktop** using the links above
2. **Configure resources** as recommended
3. **Run the deployment script** to start all services
4. **Explore the platform** using the provided URLs
5. **Read the documentation** for detailed usage instructions

## Support

For additional help:
- Check ENHANCED_ARCHITECTURE_README.md for detailed documentation
- Review IMPLEMENTATION_SUMMARY.md for technical details
- Monitor service logs for troubleshooting
