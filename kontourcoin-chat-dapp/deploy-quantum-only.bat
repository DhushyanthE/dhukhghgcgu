@echo off
echo ===================================================
echo KontourCoin ChatGPT dApp - Quantum Services Deployment
echo ===================================================
echo.

REM Check if Python is installed
where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python from https://www.python.org/downloads/
    echo Then run this script again.
    goto :EOF
)

echo Python version:
python --version
echo.

echo ===================================================
echo Installing Python dependencies for quantum services
echo ===================================================
cd quantum
pip install -r requirements.txt
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to install Python dependencies
    goto :EOF
)
echo.

echo ===================================================
echo Testing quantum features
echo ===================================================
python test_quantum_features.py --all
echo.

echo ===================================================
echo Starting Quantum API Service
echo ===================================================
echo The Quantum API service will start in a new window.
echo.
echo NOTE: Since Node.js is not installed, the blockchain
echo components (contracts and worker) cannot be deployed.
echo Please install Node.js to deploy the full application.
echo.
echo Press any key to start the Quantum API service...
pause > nul

start "Quantum API" cmd /c "cd quantum && python quantum_api.py"

echo.
echo ===================================================
echo Quantum API service started in a new window
echo ===================================================
echo.
echo To deploy the full application:
echo 1. Install Node.js from https://nodejs.org/
echo 2. Run deploy.bat to deploy the contracts
echo 3. Run start-services.bat to start all services
echo.
echo Or use Docker:
echo 1. Install Docker Desktop
echo 2. Run docker-compose up -d
echo.
echo Press any key to exit...
pause > nul