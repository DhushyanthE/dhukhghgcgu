@echo off
echo ===================================================
echo KontourCoin ChatGPT dApp Prerequisites Checker
echo ===================================================
echo.

set NODE_INSTALLED=0
set PYTHON_INSTALLED=0
set DOCKER_INSTALLED=0

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Node.js is installed:
    node -v
    set NODE_INSTALLED=1
) else (
    echo Node.js is NOT installed
)

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo npm is installed:
    npm -v
) else (
    echo npm is NOT installed
)

echo.

REM Check if Python is installed
where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Python is installed:
    python --version
    set PYTHON_INSTALLED=1
) else (
    echo Python is NOT installed
)

REM Check if pip is installed
where pip >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo pip is installed:
    pip --version
) else (
    echo pip is NOT installed
)

echo.

REM Check if Docker is installed
where docker >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Docker is installed:
    docker --version
    set DOCKER_INSTALLED=1
) else (
    echo Docker is NOT installed
)

echo.
echo ===================================================
echo Deployment Options
echo ===================================================

if %NODE_INSTALLED% EQU 1 (
    if %PYTHON_INSTALLED% EQU 1 (
        echo Option 1: Deploy using Node.js and Python
        echo   - Run deploy.bat to deploy the contracts
        echo   - Run start-services.bat to start the services
    ) else (
        echo Option 1: Deploy using Node.js (Python missing)
        echo   - Install Python first: https://www.python.org/downloads/
        echo   - Or use Docker deployment option
    )
) else (
    echo Option 1: Deploy using Node.js and Python (prerequisites missing)
    echo   - Install Node.js first: https://nodejs.org/
    echo   - Install Python first: https://www.python.org/downloads/
    echo   - Or use Docker deployment option
)

echo.

if %DOCKER_INSTALLED% EQU 1 (
    echo Option 2: Deploy using Docker
    echo   - Make sure Docker Desktop is running
    echo   - Run: docker-compose up -d
) else (
    echo Option 2: Deploy using Docker (Docker not installed)
    echo   - Run install-docker.ps1 as Administrator to install Docker
    echo   - After installation and restart, run: docker-compose up -d
)

echo.

echo Option 3: Deploy to a cloud provider
echo   - See DEPLOYMENT_WITHOUT_PREREQUISITES.md for instructions

echo.
echo ===================================================
echo Recommended Next Steps
echo ===================================================

if %NODE_INSTALLED% EQU 0 (
    echo 1. Install Node.js from https://nodejs.org/
) else (
    if %PYTHON_INSTALLED% EQU 0 (
        echo 1. Install Python from https://www.python.org/downloads/
    ) else (
        echo 1. Run deploy.bat to deploy the contracts
    )
)

if %DOCKER_INSTALLED% EQU 0 (
    echo 2. Or install Docker using install-docker.ps1 (run as Administrator)
) else (
    echo 2. Or use docker-compose up -d to deploy with Docker
)

echo 3. See DEPLOYMENT_SIMULATION.md for a walkthrough of the deployment process
echo 4. See DEPLOYMENT_WITHOUT_PREREQUISITES.md for alternative deployment options

echo.
echo Press any key to exit...
pause > nul