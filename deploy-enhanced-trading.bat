@echo off
setlocal enabledelayedexpansion

REM 🚀 Enhanced Trading System Deployment Script (Windows)
REM Deploy improved workflow functions and accuracy trading system

echo.
echo 🚀 Enhanced Trading System Deployment
echo ==========================================

REM Configuration
set TRADING_ENGINE_PORT=8090
set ACCURACY_MONITOR_PORT=8091
set FRONTEND_PORT=3000

REM Check for Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is required but not installed
    echo Please install Python from https://python.org
    pause
    exit /b 1
)

echo ✅ Python found

REM Install Enhanced Trading Engine dependencies
echo 📦 Installing Enhanced Trading Engine dependencies...
cd services\enhanced-trading-engine

if not exist "venv" (
    echo 🐍 Creating Python virtual environment...
    python -m venv venv
)

call venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
call venv\Scripts\deactivate

cd ..\..

REM Install Accuracy Monitor dependencies
echo 📦 Installing Accuracy Monitor dependencies...
cd services\accuracy-monitor

if not exist "venv" (
    echo 🐍 Creating Python virtual environment...
    python -m venv venv
)

call venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
call venv\Scripts\deactivate

cd ..\..

echo ✅ Python dependencies installed

REM Check for Node.js (optional)
node --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️ Node.js not found. Frontend will not be available.
    set NODE_AVAILABLE=false
) else (
    echo ✅ Node.js found
    set NODE_AVAILABLE=true
    
    REM Install Frontend dependencies
    if exist "frontend" (
        echo 📦 Installing Frontend dependencies...
        cd frontend
        npm install
        cd ..
        echo ✅ Frontend dependencies installed
    )
)

REM Start Enhanced Trading Engine
echo 🚀 Starting Enhanced Trading Engine...
cd services\enhanced-trading-engine
call venv\Scripts\activate

start "Enhanced Trading Engine" python advanced_trading_engine.py
timeout /t 3 /nobreak >nul

call venv\Scripts\deactivate
cd ..\..

REM Check if Enhanced Trading Engine is running
curl -s http://localhost:%TRADING_ENGINE_PORT%/health >nul 2>&1
if errorlevel 1 (
    echo ❌ Enhanced Trading Engine failed to start
) else (
    echo ✅ Enhanced Trading Engine is running on port %TRADING_ENGINE_PORT%
)

REM Start Accuracy Monitor
echo 📊 Starting Accuracy Monitor...
cd services\accuracy-monitor
call venv\Scripts\activate

start "Accuracy Monitor" python accuracy_monitor.py
timeout /t 3 /nobreak >nul

call venv\Scripts\deactivate
cd ..\..

REM Check if Accuracy Monitor is running
curl -s http://localhost:%ACCURACY_MONITOR_PORT%/health >nul 2>&1
if errorlevel 1 (
    echo ❌ Accuracy Monitor failed to start
) else (
    echo ✅ Accuracy Monitor is running on port %ACCURACY_MONITOR_PORT%
)

REM Start Frontend (if Node.js is available)
if "%NODE_AVAILABLE%"=="true" (
    if exist "frontend" (
        echo 🌐 Starting Frontend...
        cd frontend
        start "Frontend Dashboard" npm start
        cd ..
        echo ✅ Frontend is starting on port %FRONTEND_PORT%
    )
)

REM Initialize Trading Engine
echo ⚙️ Initializing Enhanced Trading Engine...
timeout /t 5 /nobreak >nul
curl -X POST http://localhost:%TRADING_ENGINE_PORT%/start >nul 2>&1
echo ✅ Trading Engine initialized

REM Create monitoring script
echo 📊 Creating monitoring script...
(
echo @echo off
echo echo 🔍 Enhanced Trading System Status
echo echo ==================================
echo.
echo REM Check Enhanced Trading Engine
echo curl -s http://localhost:%TRADING_ENGINE_PORT%/health ^>nul 2^>^&1
echo if errorlevel 1 ^(
echo     echo ❌ Enhanced Trading Engine: NOT RUNNING
echo ^) else ^(
echo     echo ✅ Enhanced Trading Engine: RUNNING
echo ^)
echo.
echo REM Check Accuracy Monitor
echo curl -s http://localhost:%ACCURACY_MONITOR_PORT%/health ^>nul 2^>^&1
echo if errorlevel 1 ^(
echo     echo ❌ Accuracy Monitor: NOT RUNNING
echo ^) else ^(
echo     echo ✅ Accuracy Monitor: RUNNING
echo ^)
echo.
echo echo 🔗 Access URLs:
echo echo    Enhanced Trading Engine: http://localhost:%TRADING_ENGINE_PORT%
echo echo    Accuracy Monitor: http://localhost:%ACCURACY_MONITOR_PORT%
echo pause
) > monitor_trading_system.bat

echo ✅ Monitoring script created: monitor_trading_system.bat

REM Display service URLs
echo.
echo ===========================================
echo 🌐 Enhanced Trading System URLs:
echo    • Enhanced Trading Engine:  http://localhost:%TRADING_ENGINE_PORT%
echo    • Trading Engine Health:    http://localhost:%TRADING_ENGINE_PORT%/health
echo    • Trading Engine API:       http://localhost:%TRADING_ENGINE_PORT%/docs
echo    • Accuracy Monitor:         http://localhost:%ACCURACY_MONITOR_PORT%
echo    • Accuracy Monitor Health:  http://localhost:%ACCURACY_MONITOR_PORT%/health
echo    • Accuracy Monitor API:     http://localhost:%ACCURACY_MONITOR_PORT%/docs
if "%NODE_AVAILABLE%"=="true" echo    • Frontend Dashboard:       http://localhost:%FRONTEND_PORT%
echo ===========================================
echo 📊 API Endpoints:
echo    • Portfolio Status:         GET  /portfolio
echo    • Trading Accuracy:         GET  /accuracy
echo    • Trading Signals:          GET  /signals
echo    • Recent Orders:            GET  /orders
echo    • Market Data:              GET  /market-data
echo    • Model Rankings:           GET  /model-rankings
echo    • Optimization Suggestions: GET  /optimization-suggestions
echo    • Real-time Accuracy:       GET  /real-time-accuracy
echo ===========================================

echo.
echo 🎉 Enhanced Trading System deployment completed!
echo 💎 Kontour Coin Enhanced Trading System is now running
echo 📊 Use monitor_trading_system.bat to check system status
echo.

REM Open browser to main services
echo 🌐 Opening Enhanced Trading System in browser...
start http://localhost:%TRADING_ENGINE_PORT%/docs
timeout /t 2 /nobreak >nul
start http://localhost:%ACCURACY_MONITOR_PORT%/docs

if "%NODE_AVAILABLE%"=="true" (
    timeout /t 3 /nobreak >nul
    start http://localhost:%FRONTEND_PORT%
)

echo.
echo ✅ Enhanced Trading System is now running!
echo Press any key to exit deployment script...
pause >nul
