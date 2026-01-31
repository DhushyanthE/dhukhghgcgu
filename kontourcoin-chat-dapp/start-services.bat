@echo off
echo ===================================================
echo KontourCoin ChatGPT dApp Services Starter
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

echo ===================================================
echo Service Options
echo ===================================================
echo 1. Start all services (Quantum API, Worker, Frontend)
echo 2. Start Quantum API only
echo 3. Start Worker only
echo 4. Start Frontend only
echo 5. Start monitoring
echo 6. Exit
echo.

set /p SERVICE_OPTION="Select an option (1-6): "

if "%SERVICE_OPTION%"=="1" (
    echo.
    echo ===================================================
    echo Starting all services...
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
    echo All services started in separate windows.
    echo.
    echo Press any key to exit...
    pause > nul
)

if "%SERVICE_OPTION%"=="2" (
    echo.
    echo ===================================================
    echo Starting Quantum API...
    echo ===================================================
    echo.
    
    cd quantum
    python quantum_api.py
)

if "%SERVICE_OPTION%"=="3" (
    echo.
    echo ===================================================
    echo Starting Worker...
    echo ===================================================
    echo.
    
    cd worker
    node index.js
)

if "%SERVICE_OPTION%"=="4" (
    echo.
    echo ===================================================
    echo Starting Frontend...
    echo ===================================================
    echo.
    
    cd frontend
    npm start
)

if "%SERVICE_OPTION%"=="5" (
    echo.
    echo ===================================================
    echo Starting Monitoring...
    echo ===================================================
    echo.
    
    cd worker
    node monitor.js
)

if "%SERVICE_OPTION%"=="6" (
    echo Exiting...
    goto :EOF
)

:EOF