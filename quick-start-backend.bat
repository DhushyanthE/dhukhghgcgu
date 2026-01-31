@echo off
setlocal enabledelayedexpansion

echo.
echo 🚀 Quick Start Kontour Coin Backend Services
echo ============================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

echo [SUCCESS] Node.js is installed

REM Create logs directory
if not exist "logs" mkdir "logs"

echo [INFO] Starting core services...

REM Start API Gateway (already has dependencies)
echo [INFO] Starting API Gateway on port 8080...
start "API Gateway" cmd /k "cd /d %CD%\services\api-gateway && node server.js"
timeout /t 3 /nobreak >nul

REM Start a simple test service to verify the setup
echo [INFO] Creating and starting a test service...

REM Create a simple test service
if not exist "services\test-service" mkdir "services\test-service"

(
echo const express = require('express'^);
echo const app = express(^);
echo const PORT = 8090;
echo.
echo app.use(express.json(^)^);
echo.
echo app.get('/health', (req, res^) =^> {
echo   res.json({
echo     status: 'healthy',
echo     service: 'test-service',
echo     timestamp: new Date(^).toISOString(^),
echo     message: 'Kontour backend is running!'
echo   }^);
echo }^);
echo.
echo app.get('/api/status', (req, res^) =^> {
echo   res.json({
echo     backend: 'operational',
echo     services: {
echo       'api-gateway': 'http://localhost:8080',
echo       'test-service': 'http://localhost:8090'
echo     },
echo     timestamp: new Date(^).toISOString(^)
echo   }^);
echo }^);
echo.
echo app.listen(PORT, (^) =^> {
echo   console.log(`Test Service running on port ${PORT}`^);
echo }^);
) > services\test-service\server.js

echo [INFO] Starting Test Service on port 8090...
start "Test Service" cmd /k "cd /d %CD%\services\test-service && node server.js"
timeout /t 3 /nobreak >nul

echo.
echo [INFO] Waiting for services to start...
timeout /t 5 /nobreak >nul

echo.
echo 🎉 Backend Services Started!
echo ============================
echo.
echo 📊 Available Services:
echo   • API Gateway:    http://localhost:8080/health
echo   • Test Service:   http://localhost:8090/health
echo   • Status Check:   http://localhost:8090/api/status
echo.
echo 🔧 API Endpoints:
echo   • Health Check:   http://localhost:8080/health
echo   • API Docs:       http://localhost:8080/api/docs
echo   • Dashboard API:  http://localhost:8080/api/dashboard/enhanced
echo.
echo [INFO] Testing API Gateway...
timeout /t 2 /nobreak >nul

powershell -Command "try { $response = Invoke-WebRequest -Uri http://localhost:8080/health -UseBasicParsing; Write-Host '[SUCCESS] API Gateway is responding'; Write-Host $response.Content } catch { Write-Host '[WARNING] API Gateway may still be starting up' }"

echo.
echo [INFO] Testing Test Service...
powershell -Command "try { $response = Invoke-WebRequest -Uri http://localhost:8090/health -UseBasicParsing; Write-Host '[SUCCESS] Test Service is responding'; Write-Host $response.Content } catch { Write-Host '[WARNING] Test Service may still be starting up' }"

echo.
echo 📝 Next Steps:
echo   1. Open http://localhost:8080/health to check API Gateway
echo   2. Open http://localhost:8090/api/status to see backend status
echo   3. Install Docker for full deployment with all services
echo   4. Run start-enhanced-kontour.bat after Docker installation
echo.
echo [INFO] Opening backend status in browser...
start http://localhost:8090/api/status

echo.
echo Press any key to continue...
pause >nul

endlocal
