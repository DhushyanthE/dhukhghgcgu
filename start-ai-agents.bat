@echo off
echo Starting Kontour Coin AI Agent System...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python 3.8+ and try again
    pause
    exit /b 1
)

echo Installing dependencies for AI Agent Service...
cd services\ai-agent
pip install -r requirements.txt
if errorlevel 1 (
    echo Error: Failed to install AI Agent dependencies
    pause
    exit /b 1
)

echo.
echo Starting AI Agent Service on port 8070...
start "AI Agent Service" cmd /k "python ai_agent_service.py"

echo.
echo Installing dependencies for Enhanced Workflow Service...
cd ..\enhanced-workflow-orchestrator
pip install -r requirements.txt
if errorlevel 1 (
    echo Error: Failed to install Enhanced Workflow dependencies
    pause
    exit /b 1
)

echo.
echo Starting Enhanced Workflow Service on port 8009...
start "Enhanced Workflow Service" cmd /k "python enhanced_workflow_service.py"

echo.
echo Installing dependencies for Quantum Service...
cd ..\quantum-service
pip install -r requirements.txt
if errorlevel 1 (
    echo Error: Failed to install Quantum Service dependencies
    pause
    exit /b 1
)

echo.
echo Starting Quantum Service on port 8001...
start "Quantum Service" cmd /k "python quantum_service.py"

echo.
echo Installing dependencies for AI Service...
cd ..\ai-service
pip install -r requirements.txt
if errorlevel 1 (
    echo Error: Failed to install AI Service dependencies
    pause
    exit /b 1
)

echo.
echo Starting AI Service on port 8002...
start "AI Service" cmd /k "python ai_service.py"

echo.
echo Installing dependencies for Real-time Service...
cd ..\realtime-service
pip install -r requirements.txt
if errorlevel 1 (
    echo Error: Failed to install Real-time Service dependencies
    pause
    exit /b 1
)

echo.
echo Starting Real-time Service on port 8030...
start "Real-time Service" cmd /k "python realtime_service.py"

echo.
echo Installing dependencies for Kontour Integration Service...
cd ..\kontour-integration
pip install -r requirements.txt
if errorlevel 1 (
    echo Error: Failed to install Kontour Integration dependencies
    pause
    exit /b 1
)

echo.
echo Starting Kontour Integration Service on port 8080...
start "Kontour Integration Service" cmd /k "python kontour_integration_service.py"

cd ..\..

echo.
echo ========================================
echo  Kontour Coin AI Agent System Started
echo ========================================
echo.
echo Services running:
echo - AI Agent Service:           http://localhost:8070
echo - Enhanced Workflow Service:  http://localhost:8009
echo - Quantum Service:            http://localhost:8001
echo - AI Service:                 http://localhost:8002
echo - Real-time Service:          http://localhost:8030
echo - Integration Service:        http://localhost:8080
echo.
echo Web Interfaces:
echo - AI Agent Dashboard:         ai-agent-dashboard.html
echo - Main Website:               index.html
echo - Enhanced Dashboard:         http://localhost:3000
echo.
echo Press any key to open the AI Agent Dashboard...
pause >nul

start ai-agent-dashboard.html

echo.
echo All services are running! Check the individual terminal windows for logs.
echo Press any key to exit this script (services will continue running)...
pause >nul
