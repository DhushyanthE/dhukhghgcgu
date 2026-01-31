@echo off
setlocal enabledelayedexpansion

echo.
echo 🚀 Deploying Kontour Coin Full Stack Backend Services
echo ====================================================
echo.

REM Colors for output
set "GREEN=[92m"
set "YELLOW=[93m"
set "RED=[91m"
set "BLUE=[94m"
set "NC=[0m"

echo %BLUE%[INFO]%NC% Starting comprehensive backend deployment...

REM Check prerequisites
echo %BLUE%[INFO]%NC% Checking prerequisites...

REM Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo %RED%[ERROR]%NC% Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)
echo %GREEN%[SUCCESS]%NC% Node.js is installed

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%[WARNING]%NC% Python is not installed. Some services may not work.
) else (
    echo %GREEN%[SUCCESS]%NC% Python is installed
)

REM Create logs directory
if not exist "logs" mkdir "logs"
if not exist "data" mkdir "data"
if not exist "temp" mkdir "temp"

echo %BLUE%[INFO]%NC% Installing dependencies for all services...

REM Install API Gateway dependencies
echo %BLUE%[INFO]%NC% Installing API Gateway dependencies...
cd services\api-gateway
if exist package.json (
    npm install
    if errorlevel 1 (
        echo %RED%[ERROR]%NC% Failed to install API Gateway dependencies
        cd ..\..
        pause
        exit /b 1
    )
)
cd ..\..

REM Install Integration Service dependencies
echo %BLUE%[INFO]%NC% Installing Integration Service dependencies...
cd services\kontour-integration
if exist package.json (
    npm install
    if errorlevel 1 (
        echo %YELLOW%[WARNING]%NC% Failed to install Integration Service dependencies
    )
)
cd ..\..

REM Install AI Service dependencies
echo %BLUE%[INFO]%NC% Installing AI Service dependencies...
cd services\ai-service
if exist package.json (
    npm install
    if errorlevel 1 (
        echo %YELLOW%[WARNING]%NC% Failed to install AI Service dependencies
    )
)
cd ..\..

REM Install Real-time Service dependencies
echo %BLUE%[INFO]%NC% Installing Real-time Service dependencies...
cd services\realtime-service
if exist package.json (
    npm install
    if errorlevel 1 (
        echo %YELLOW%[WARNING]%NC% Failed to install Real-time Service dependencies
    )
)
cd ..\..

REM Install Workflow Orchestrator dependencies
echo %BLUE%[INFO]%NC% Installing Workflow Orchestrator dependencies...
cd services\workflow-orchestrator
if exist package.json (
    npm install
    if errorlevel 1 (
        echo %YELLOW%[WARNING]%NC% Failed to install Workflow Orchestrator dependencies
    )
)
cd ..\..

REM Install AGI Orchestrator dependencies
echo %BLUE%[INFO]%NC% Installing AGI Orchestrator dependencies...
cd services\agi-orchestrator
if exist package.json (
    npm install
    if errorlevel 1 (
        echo %YELLOW%[WARNING]%NC% Failed to install AGI Orchestrator dependencies
    )
)
cd ..\..

REM Install Quantum Utilities dependencies
echo %BLUE%[INFO]%NC% Installing Quantum Utilities dependencies...
cd services\quantum-utilities
if exist package.json (
    npm install
    if errorlevel 1 (
        echo %YELLOW%[WARNING]%NC% Failed to install Quantum Utilities dependencies
    )
)
cd ..\..

REM Install Wallet Service dependencies
echo %BLUE%[INFO]%NC% Installing Wallet Service dependencies...
cd services\wallet-service
if exist package.json (
    npm install
    if errorlevel 1 (
        echo %YELLOW%[WARNING]%NC% Failed to install Wallet Service dependencies
    )
)
cd ..\..

REM Install Python dependencies for enhanced services
echo %BLUE%[INFO]%NC% Installing Python dependencies for enhanced services...

REM Big Data Service
cd services\bigdata-service
if exist requirements.txt (
    pip install -r requirements.txt
    if errorlevel 1 (
        echo %YELLOW%[WARNING]%NC% Failed to install Big Data Service dependencies
    )
)
cd ..\..

REM Neural Network Service
cd services\neural-network-service
if exist requirements.txt (
    pip install -r requirements.txt
    if errorlevel 1 (
        echo %YELLOW%[WARNING]%NC% Failed to install Neural Network Service dependencies
    )
)
cd ..\..

REM IoT Processing Service
cd services\iot-processing-service
if exist requirements.txt (
    pip install -r requirements.txt
    if errorlevel 1 (
        echo %YELLOW%[WARNING]%NC% Failed to install IoT Processing Service dependencies
    )
)
cd ..\..

REM Agentic AI Service
cd services\agentic-ai-service
if exist requirements.txt (
    pip install -r requirements.txt
    if errorlevel 1 (
        echo %YELLOW%[WARNING]%NC% Failed to install Agentic AI Service dependencies
    )
)
cd ..\..

echo %GREEN%[SUCCESS]%NC% All dependencies installed

echo.
echo %BLUE%[INFO]%NC% Starting backend services...

REM Start API Gateway
echo %BLUE%[INFO]%NC% Starting API Gateway on port 8080...
start "Kontour API Gateway" cmd /k "cd /d %CD%\services\api-gateway && node server.js"
timeout /t 3 /nobreak >nul

REM Start Integration Service
echo %BLUE%[INFO]%NC% Starting Integration Service on port 8010...
start "Kontour Integration Service" cmd /k "cd /d %CD%\services\kontour-integration && npm start"
timeout /t 2 /nobreak >nul

REM Start AI Service
echo %BLUE%[INFO]%NC% Starting AI Service on port 8020...
start "Kontour AI Service" cmd /k "cd /d %CD%\services\ai-service && npm start"
timeout /t 2 /nobreak >nul

REM Start Real-time Service
echo %BLUE%[INFO]%NC% Starting Real-time Service on port 8030...
start "Kontour Real-time Service" cmd /k "cd /d %CD%\services\realtime-service && npm start"
timeout /t 2 /nobreak >nul

REM Start Workflow Orchestrator
echo %BLUE%[INFO]%NC% Starting Workflow Orchestrator on port 8000...
start "Kontour Workflow Orchestrator" cmd /k "cd /d %CD%\services\workflow-orchestrator && npm start"
timeout /t 2 /nobreak >nul

REM Start AGI Orchestrator
echo %BLUE%[INFO]%NC% Starting AGI Orchestrator on port 8001...
start "Kontour AGI Orchestrator" cmd /k "cd /d %CD%\services\agi-orchestrator && npm start"
timeout /t 2 /nobreak >nul

REM Start Quantum Utilities
echo %BLUE%[INFO]%NC% Starting Quantum Utilities on port 8002...
start "Kontour Quantum Utilities" cmd /k "cd /d %CD%\services\quantum-utilities && npm start"
timeout /t 2 /nobreak >nul

REM Start Wallet Service
echo %BLUE%[INFO]%NC% Starting Wallet Service on port 3001...
start "Kontour Wallet Service" cmd /k "cd /d %CD%\services\wallet-service && npm start"
timeout /t 2 /nobreak >nul

REM Start Enhanced Python Services
echo %BLUE%[INFO]%NC% Starting Enhanced Python Services...

REM Start Big Data Service
echo %BLUE%[INFO]%NC% Starting Big Data Service on port 8040...
start "Kontour Big Data Service" cmd /k "cd /d %CD%\services\bigdata-service && python bigdata_service.py"
timeout /t 2 /nobreak >nul

REM Start Neural Network Service
echo %BLUE%[INFO]%NC% Starting Neural Network Service on port 8050...
start "Kontour Neural Network Service" cmd /k "cd /d %CD%\services\neural-network-service && python neural_network_service.py"
timeout /t 2 /nobreak >nul

REM Start IoT Processing Service
echo %BLUE%[INFO]%NC% Starting IoT Processing Service on port 8060...
start "Kontour IoT Processing Service" cmd /k "cd /d %CD%\services\iot-processing-service && python iot_processing_service.py"
timeout /t 2 /nobreak >nul

REM Start Agentic AI Service
echo %BLUE%[INFO]%NC% Starting Agentic AI Service on port 8070...
start "Kontour Agentic AI Service" cmd /k "cd /d %CD%\services\agentic-ai-service && python agentic_ai_service.py"
timeout /t 2 /nobreak >nul

echo.
echo %GREEN%[SUCCESS]%NC% All backend services are starting up!
echo.
echo %BLUE%[INFO]%NC% Waiting for services to initialize...
timeout /t 15 /nobreak >nul

echo.
echo 🎉 Kontour Coin Full Stack Backend Deployment Complete!
echo ========================================================
echo.
echo 📊 Service URLs:
echo   • API Gateway:           http://localhost:8080
echo   • Integration Service:    http://localhost:8010
echo   • AI Service:            http://localhost:8020
echo   • Real-time Service:     http://localhost:8030
echo   • Workflow Orchestrator: http://localhost:8000
echo   • AGI Orchestrator:      http://localhost:8001
echo   • Quantum Utilities:     http://localhost:8002
echo   • Wallet Service:        http://localhost:3001
echo   • Big Data Service:      http://localhost:8040
echo   • Neural Network Service: http://localhost:8050
echo   • IoT Processing Service: http://localhost:8060
echo   • Agentic AI Service:    http://localhost:8070
echo.
echo 🔧 Management:
echo   • API Documentation:     http://localhost:8080/api/docs
echo   • Health Check:          http://localhost:8080/health
echo   • Enhanced Dashboard:    http://localhost:8080/api/dashboard/enhanced
echo.
echo 📝 Logs: Check individual terminal windows for service logs
echo 🛑 Stop: Close terminal windows or press Ctrl+C in each
echo.
echo %BLUE%[INFO]%NC% Opening API documentation...
start http://localhost:8080/api/docs

echo.
echo Press any key to continue...
pause >nul

endlocal
