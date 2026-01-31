@echo off
setlocal enabledelayedexpansion

echo.
echo 🚀 Quick Deploy Kontour Coin Backend Services
echo =============================================
echo.

REM Start with API Gateway first
echo [INFO] Starting API Gateway...
cd services\api-gateway
start "API Gateway" cmd /k "npm install && node server.js"
cd ..\..
timeout /t 3 /nobreak >nul

REM Start Integration Service
echo [INFO] Starting Integration Service...
cd services\kontour-integration
start "Integration Service" cmd /k "npm install && node server.js"
cd ..\..
timeout /t 2 /nobreak >nul

REM Start AI Service
echo [INFO] Starting AI Service...
cd services\ai-service
start "AI Service" cmd /k "npm install && node server.js"
cd ..\..
timeout /t 2 /nobreak >nul

REM Start Real-time Service
echo [INFO] Starting Real-time Service...
cd services\realtime-service
start "Real-time Service" cmd /k "npm install && node server.js"
cd ..\..
timeout /t 2 /nobreak >nul

REM Start Big Data Service (Python)
echo [INFO] Starting Big Data Service...
cd services\bigdata-service
start "Big Data Service" cmd /k "pip install -r requirements.txt && python bigdata_service.py"
cd ..\..
timeout /t 2 /nobreak >nul

REM Start Neural Network Service (Python)
echo [INFO] Starting Neural Network Service...
cd services\neural-network-service
start "Neural Network Service" cmd /k "pip install -r requirements.txt && python neural_network_service.py"
cd ..\..
timeout /t 2 /nobreak >nul

REM Start IoT Processing Service (Python)
echo [INFO] Starting IoT Processing Service...
cd services\iot-processing-service
start "IoT Processing Service" cmd /k "pip install -r requirements.txt && python iot_processing_service.py"
cd ..\..
timeout /t 2 /nobreak >nul

REM Start Agentic AI Service (Python)
echo [INFO] Starting Agentic AI Service...
cd services\agentic-ai-service
start "Agentic AI Service" cmd /k "pip install -r requirements.txt && python agentic_ai_service.py"
cd ..\..

echo.
echo [SUCCESS] All services are starting up!
echo.
echo Waiting for services to initialize...
timeout /t 15 /nobreak >nul

echo.
echo 🎉 Backend Services Deployment Complete!
echo ========================================
echo.
echo 📊 Service URLs:
echo   • API Gateway:           http://localhost:8080
echo   • Integration Service:    http://localhost:8010
echo   • AI Service:            http://localhost:8020
echo   • Real-time Service:     http://localhost:8030
echo   • Big Data Service:      http://localhost:8040
echo   • Neural Network Service: http://localhost:8050
echo   • IoT Processing Service: http://localhost:8060
echo   • Agentic AI Service:    http://localhost:8070
echo.
echo 🔧 Quick Links:
echo   • API Documentation:     http://localhost:8080/api/docs
echo   • Health Check:          http://localhost:8080/health
echo   • Enhanced Dashboard:    http://localhost:8080/api/dashboard/enhanced
echo.
echo [INFO] Opening API Gateway health check...
timeout /t 5 /nobreak >nul
start http://localhost:8080/health

echo.
echo Press any key to continue...
pause >nul

endlocal
