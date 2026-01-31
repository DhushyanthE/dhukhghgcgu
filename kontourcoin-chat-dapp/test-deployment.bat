@echo off
echo ===================================================
echo KontourCoin ChatGPT dApp Testing Script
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
echo Testing Options
echo ===================================================
echo 1. Check deployment status
echo 2. Test quantum features
echo 3. Test token distribution
echo 4. Run contract tests
echo 5. Exit
echo.

set /p TEST_OPTION="Select an option (1-5): "

if "%TEST_OPTION%"=="1" (
    echo.
    echo ===================================================
    echo Checking deployment status...
    echo ===================================================
    echo.
    
    node scripts/check-deployment.js
    
    echo.
    echo Press any key to return to menu...
    pause > nul
    call %0
)

if "%TEST_OPTION%"=="2" (
    echo.
    echo ===================================================
    echo Testing quantum features...
    echo ===================================================
    echo.
    
    cd quantum
    python test_quantum_features.py --all
    cd ..
    
    echo.
    echo Press any key to return to menu...
    pause > nul
    call %0
)

if "%TEST_OPTION%"=="3" (
    echo.
    echo ===================================================
    echo Testing token distribution...
    echo ===================================================
    echo.
    
    set /p RECIPIENT="Enter recipient address: "
    set /p AMOUNT="Enter amount to send: "
    
    node scripts/distribute-tokens.js %RECIPIENT% %AMOUNT%
    
    echo.
    echo Press any key to return to menu...
    pause > nul
    call %0
)

if "%TEST_OPTION%"=="4" (
    echo.
    echo ===================================================
    echo Running contract tests...
    echo ===================================================
    echo.
    
    npx hardhat test
    
    echo.
    echo Press any key to return to menu...
    pause > nul
    call %0
)

if "%TEST_OPTION%"=="5" (
    echo Exiting...
    goto :EOF
)

:EOF