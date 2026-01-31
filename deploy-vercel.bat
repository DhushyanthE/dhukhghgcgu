@echo off
echo ========================================
echo  💎 Kontour Coin Vercel Deployment
echo ========================================
echo.
echo Deploying the complete Kontour Coin ecosystem to Vercel...
echo.

REM Check if Vercel CLI is installed
where vercel >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Installing Vercel CLI...
    npm install -g vercel
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Failed to install Vercel CLI
        pause
        exit /b 1
    )
)

REM Check if user is logged in to Vercel
echo Checking Vercel authentication...
vercel whoami >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Please log in to Vercel...
    vercel login
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Failed to authenticate with Vercel
        pause
        exit /b 1
    )
)

echo.
echo 🔧 Building the project...
echo.

REM Install dependencies
echo Installing root dependencies...
npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install root dependencies
    pause
    exit /b 1
)

REM Build frontend
echo Building React frontend...
cd frontend
npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install frontend dependencies
    cd ..
    pause
    exit /b 1
)

npm run build
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to build frontend
    cd ..
    pause
    exit /b 1
)
cd ..

REM Install backend dependencies
echo Installing backend dependencies...
cd backend
npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install backend dependencies
    cd ..
    pause
    exit /b 1
)
cd ..

echo.
echo 🚀 Deploying to Vercel...
echo.

REM Deploy to Vercel
vercel --prod --yes
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Deployment failed
    pause
    exit /b 1
)

echo.
echo ✅ Deployment successful!
echo.
echo 🌐 Your Kontour Coin platform is now live on Vercel!
echo.
echo 📊 Deployment Information:
echo    - Main Website: https://kontour-coin-platform.vercel.app
echo    - Trading Platform: https://kontour-coin-platform.vercel.app/trading-platform.html
echo    - React App: https://kontour-coin-platform.vercel.app/app
echo    - API Endpoints: https://kontour-coin-platform.vercel.app/api
echo.
echo 🔧 Useful Commands:
echo    - View logs: vercel logs
echo    - Check domains: vercel domains
echo    - Environment variables: vercel env
echo    - Redeploy: vercel --prod
echo.

REM Open the deployed website
echo Opening deployed website...
start https://kontour-coin-platform.vercel.app

echo.
echo 🎉 Kontour Coin deployment complete!
echo.
pause
