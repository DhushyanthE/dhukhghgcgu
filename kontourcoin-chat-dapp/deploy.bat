@echo off
echo ===================================================
echo KontourCoin ChatGPT dApp Deployment Script
echo ===================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    echo Then run this script again.
    goto :EOF
)

REM Check if Python is installed
where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python from https://www.python.org/downloads/
    echo Then run this script again.
    goto :EOF
)

echo Node.js version:
node -v
echo.

echo npm version:
npm -v
echo.

echo Python version:
python --version
echo.

REM Check if .env file exists
if not exist .env (
    echo ERROR: .env file not found
    echo Please create a .env file with your configuration
    echo See SETUP_INSTRUCTIONS.md for details
    goto :EOF
)

echo ===================================================
echo Installing dependencies...
echo ===================================================
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to install dependencies
    goto :EOF
)
echo.

echo ===================================================
echo Compiling contracts...
echo ===================================================
call npx hardhat compile
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to compile contracts
    goto :EOF
)
echo.

echo ===================================================
echo Deployment Options
echo ===================================================
echo 1. Deploy to local Hardhat network
echo 2. Deploy to Goerli testnet
echo 3. Deploy to Mainnet (CAUTION!)
echo 4. Exit
echo.

set /p DEPLOY_OPTION="Select an option (1-4): "

if "%DEPLOY_OPTION%"=="1" (
    echo.
    echo ===================================================
    echo Starting local Hardhat node...
    echo ===================================================
    start "Hardhat Node" cmd /c "npx hardhat node"
    timeout /t 5 /nobreak > nul
    
    echo.
    echo ===================================================
    echo Deploying to local Hardhat network...
    echo ===================================================
    call npx hardhat run scripts/deploy.js --network localhost
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: Deployment failed
        goto :EOF
    )
    
    echo.
    echo ===================================================
    echo Checking deployment...
    echo ===================================================
    call node scripts/check-deployment.js
    
    echo.
    echo ===================================================
    echo Starting services...
    echo ===================================================
    echo.
    
    echo Starting Quantum API...
    start "Quantum API" cmd /c "cd quantum && python quantum_api.py"
    timeout /t 3 /nobreak > nul
    
    echo Starting Worker...
    start "Worker" cmd /c "cd worker && node index.js"
    timeout /t 3 /nobreak > nul
    
    echo Starting Frontend...
    start "Frontend" cmd /c "cd frontend && npm start"
    
    echo.
    echo ===================================================
    echo Deployment complete!
    echo ===================================================
    echo Local Hardhat node is running in a separate window
    echo Quantum API is running in a separate window
    echo Worker is running in a separate window
    echo Frontend is starting in a separate window
    echo.
    echo Press any key to exit...
    pause > nul
)

if "%DEPLOY_OPTION%"=="2" (
    echo.
    echo ===================================================
    echo Deploying to Goerli testnet...
    echo ===================================================
    echo.
    echo IMPORTANT: Make sure your .env file contains:
    echo - RPC_URL for Goerli
    echo - PRIVATE_KEY with sufficient Goerli ETH
    echo.
    set /p CONFIRM="Are you sure you want to deploy to Goerli? (y/n): "
    if /i not "%CONFIRM%"=="y" goto :EOF
    
    call npx hardhat run scripts/deploy.js --network goerli
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: Deployment failed
        goto :EOF
    )
    
    echo.
    echo ===================================================
    echo Checking deployment...
    echo ===================================================
    call node scripts/check-deployment.js
    
    echo.
    echo ===================================================
    echo IMPORTANT: Update your .env files with the deployed addresses
    echo ===================================================
    echo.
    echo Press any key to exit...
    pause > nul
)

if "%DEPLOY_OPTION%"=="3" (
    echo.
    echo ===================================================
    echo CAUTION: Mainnet Deployment
    echo ===================================================
    echo.
    echo WARNING: You are about to deploy to Ethereum Mainnet
    echo This will use REAL ETH and deploy REAL contracts
    echo.
    echo IMPORTANT: Make sure your .env file contains:
    echo - RPC_URL for Mainnet
    echo - PRIVATE_KEY with sufficient ETH
    echo.
    set /p CONFIRM="Are you ABSOLUTELY SURE you want to deploy to Mainnet? (yes/no): "
    if /i not "%CONFIRM%"=="yes" goto :EOF
    
    echo.
    set /p CONFIRM_AGAIN="Type 'CONFIRM' to proceed with Mainnet deployment: "
    if /i not "%CONFIRM_AGAIN%"=="CONFIRM" goto :EOF
    
    call npx hardhat run scripts/deploy.js --network mainnet
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: Deployment failed
        goto :EOF
    )
    
    echo.
    echo ===================================================
    echo Checking deployment...
    echo ===================================================
    call node scripts/check-deployment.js
    
    echo.
    echo ===================================================
    echo IMPORTANT: Update your .env files with the deployed addresses
    echo ===================================================
    echo.
    echo Press any key to exit...
    pause > nul
)

if "%DEPLOY_OPTION%"=="4" (
    echo Exiting...
    goto :EOF
)

:EOF