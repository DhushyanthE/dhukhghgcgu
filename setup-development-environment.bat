@echo off
setlocal enabledelayedexpansion

echo.
echo 🚀 Setting up Kontour Coin Development Environment
echo ================================================
echo.

REM Check if Node.js is installed
echo [INFO] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed. Please install Node.js first.
    echo [INFO] Download from: https://nodejs.org/
    pause
    exit /b 1
)
echo [SUCCESS] Node.js is installed

REM Check if Python is installed
echo [INFO] Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo [WARNING] Python is not installed. Some services may not work.
    echo [INFO] Download from: https://python.org/
) else (
    echo [SUCCESS] Python is installed
)

REM Install Node.js dependencies
echo [INFO] Installing Node.js dependencies...
if exist package.json (
    npm install
    if errorlevel 1 (
        echo [ERROR] Failed to install Node.js dependencies
        pause
        exit /b 1
    )
    echo [SUCCESS] Node.js dependencies installed
) else (
    echo [WARNING] package.json not found in current directory
)

REM Install API Gateway dependencies
echo [INFO] Installing API Gateway dependencies...
if exist services\api-gateway\package.json (
    cd services\api-gateway
    npm install
    if errorlevel 1 (
        echo [ERROR] Failed to install API Gateway dependencies
        cd ..\..
        pause
        exit /b 1
    )
    cd ..\..
    echo [SUCCESS] API Gateway dependencies installed
) else (
    echo [WARNING] API Gateway package.json not found
)

REM Create necessary directories
echo [INFO] Creating necessary directories...
if not exist "logs" mkdir "logs"
if not exist "data" mkdir "data"
if not exist "temp" mkdir "temp"
echo [SUCCESS] Directories created

REM Start the API Gateway in development mode
echo [INFO] Starting API Gateway in development mode...
echo [INFO] The API Gateway will be available at http://localhost:8080
echo [INFO] Press Ctrl+C to stop the service
echo.

cd services\api-gateway
start "Kontour API Gateway" cmd /k "npm run dev"
cd ..\..

REM Wait a moment for the service to start
timeout /t 5 /nobreak >nul

REM Check if the API Gateway is running
echo [INFO] Checking if API Gateway is running...
curl -s http://localhost:8080/health >nul 2>&1
if errorlevel 1 (
    echo [WARNING] API Gateway may not be running yet. Please wait a moment.
) else (
    echo [SUCCESS] API Gateway is running
)

echo.
echo 🎉 Development Environment Setup Complete!
echo ==========================================
echo.
echo 📊 Available Services:
echo   • API Gateway:           http://localhost:8080
echo   • API Documentation:     http://localhost:8080/api/docs
echo   • Health Check:          http://localhost:8080/health
echo.
echo 📝 Next Steps:
echo   1. Install Docker Desktop for full deployment
echo   2. Run the enhanced setup script after Docker installation
echo   3. Explore the API documentation
echo.
echo 🔧 Development Commands:
echo   • Start API Gateway: cd services\api-gateway && npm run dev
echo   • View logs: Check the opened terminal windows
echo   • Stop services: Close the terminal windows or press Ctrl+C
echo.
echo 📚 Documentation:
echo   • ENHANCED_ARCHITECTURE_README.md - Complete architecture guide
echo   • IMPLEMENTATION_SUMMARY.md - Implementation details
echo.
echo [INFO] Opening API documentation in browser...
timeout /t 3 /nobreak >nul
start http://localhost:8080/api/docs

echo.
echo Press any key to continue...
pause >nul

endlocal
