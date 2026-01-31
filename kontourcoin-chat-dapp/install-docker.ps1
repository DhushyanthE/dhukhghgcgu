# PowerShell script to download and install Docker Desktop for Windows

# Check if running as administrator
if (-NOT ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Warning "Please run this script as Administrator"
    exit
}

# Define the Docker Desktop installer URL
$dockerUrl = "https://desktop.docker.com/win/stable/Docker%20Desktop%20Installer.exe"
$installerPath = "$env:TEMP\DockerDesktopInstaller.exe"

Write-Host "Downloading Docker Desktop for Windows..."
Invoke-WebRequest -Uri $dockerUrl -OutFile $installerPath

Write-Host "Installing Docker Desktop..."
Start-Process -FilePath $installerPath -ArgumentList "install", "--quiet" -Wait

Write-Host "Docker Desktop installation initiated."
Write-Host "Please restart your computer after installation completes."
Write-Host "After restart, make sure Docker Desktop is running before deploying the KontourCoin dApp."

# Instructions for deployment after Docker is installed
Write-Host "`nAfter Docker is installed and running, deploy the KontourCoin dApp with:"
Write-Host "1. Open PowerShell as Administrator"
Write-Host "2. Navigate to the project directory: cd d:\lib\kontourcoin-chat-dapp"
Write-Host "3. Run: docker-compose up -d"
Write-Host "4. Access the frontend at: http://localhost:3000"