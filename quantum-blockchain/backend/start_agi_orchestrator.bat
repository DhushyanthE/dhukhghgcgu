@echo off
echo Starting AGI Orchestrator for Genomics + Blockchain + Quantum Stack
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Python is not installed or not in PATH
    echo Please install Python 3.8 or higher
    exit /b 1
)

REM Check if requirements are installed
pip show fastapi >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Installing dependencies...
    pip install -r requirements.txt
)

REM Start the FastAPI server
echo Starting AGI Orchestrator service...
uvicorn agi_orchestrator:app --host 0.0.0.0 --port 8000 --reload

echo AGI Orchestrator stopped

@echo off

@echo off

@echo off

@echo off
echo Starting AGI Orchestrator for Genomics + Blockchain + Quantum Stack
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Python is not installed or not in PATH
    echo Please install Python 3.8 or higher
    exit /b 1
)

REM Check if requirements are installed
pip show fastapi >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Installing dependencies...
    pip install -r requirements.txt
)

REM Start the FastAPI server
echo Starting AGI Orchestrator service...
uvicorn agi_orchestrator:app --host 0.0.0.0 --port 8000 --reload

echo AGI Orchestrator stopped