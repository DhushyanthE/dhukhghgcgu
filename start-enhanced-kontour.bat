@echo off
setlocal enabledelayedexpansion

REM Kontour Coin Enhanced Architecture Startup Script for Windows
REM This script starts the complete real-time workflow architecture

echo.
echo 🚀 Starting Kontour Coin Enhanced Real-Time Workflow Architecture
echo ==================================================================
echo.

REM Check if Docker is running
echo [INFO] Checking Docker installation...
docker --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker is not running. Please start Docker Desktop first.
    pause
    exit /b 1
)
echo [SUCCESS] Docker is running

REM Check if Docker Compose is available
echo [INFO] Checking Docker Compose...
docker-compose --version >nul 2>&1
if errorlevel 1 (
    docker compose version >nul 2>&1
    if errorlevel 1 (
        echo [ERROR] Docker Compose is not available. Please install Docker Compose.
        pause
        exit /b 1
    )
    set COMPOSE_CMD=docker compose
) else (
    set COMPOSE_CMD=docker-compose
)
echo [SUCCESS] Docker Compose is available

REM Create necessary directories
echo [INFO] Creating necessary directories...
if not exist "monitoring\prometheus" mkdir "monitoring\prometheus"
if not exist "monitoring\grafana\provisioning\datasources" mkdir "monitoring\grafana\provisioning\datasources"
if not exist "monitoring\grafana\provisioning\dashboards" mkdir "monitoring\grafana\provisioning\dashboards"
if not exist "data\arangodb" mkdir "data\arangodb"
if not exist "data\kafka" mkdir "data\kafka"
if not exist "data\redis" mkdir "data\redis"
if not exist "logs" mkdir "logs"
echo [SUCCESS] All directories created

REM Create Prometheus configuration
echo [INFO] Creating Prometheus configuration...
(
echo global:
echo   scrape_interval: 15s
echo   evaluation_interval: 15s
echo.
echo rule_files:
echo   # - "first_rules.yml"
echo   # - "second_rules.yml"
echo.
echo scrape_configs:
echo   - job_name: 'prometheus'
echo     static_configs:
echo       - targets: ['localhost:9090']
echo.
echo   - job_name: 'api-gateway'
echo     static_configs:
echo       - targets: ['api-gateway:8080']
echo.
echo   - job_name: 'kontour-integration'
echo     static_configs:
echo       - targets: ['kontour-integration:8010']
echo.
echo   - job_name: 'ai-service'
echo     static_configs:
echo       - targets: ['ai-service:8020']
echo.
echo   - job_name: 'realtime-service'
echo     static_configs:
echo       - targets: ['realtime-service:8030']
echo.
echo   - job_name: 'bigdata-service'
echo     static_configs:
echo       - targets: ['bigdata-service:8040']
echo.
echo   - job_name: 'neural-network-service'
echo     static_configs:
echo       - targets: ['neural-network-service:8050']
echo.
echo   - job_name: 'iot-processing-service'
echo     static_configs:
echo       - targets: ['iot-processing-service:8060']
echo.
echo   - job_name: 'agentic-ai-service'
echo     static_configs:
echo       - targets: ['agentic-ai-service:8070']
echo.
echo   - job_name: 'spark-master'
echo     static_configs:
echo       - targets: ['spark-master:8080']
) > monitoring\prometheus\prometheus.yml
echo [SUCCESS] Prometheus configuration created

REM Create Grafana datasource configuration
echo [INFO] Creating Grafana configuration...
(
echo apiVersion: 1
echo.
echo datasources:
echo   - name: Prometheus
echo     type: prometheus
echo     access: proxy
echo     url: http://prometheus:9090
echo     isDefault: true
) > monitoring\grafana\provisioning\datasources\prometheus.yml
echo [SUCCESS] Grafana configuration created

REM Pull required Docker images
echo [INFO] Pulling required Docker images...
echo [INFO] Pulling arangodb:latest...
docker pull arangodb:latest
echo [INFO] Pulling bitnami/spark:latest...
docker pull bitnami/spark:latest
echo [INFO] Pulling confluentinc/cp-kafka:latest...
docker pull confluentinc/cp-kafka:latest
echo [INFO] Pulling confluentinc/cp-zookeeper:latest...
docker pull confluentinc/cp-zookeeper:latest
echo [INFO] Pulling redis:7-alpine...
docker pull redis:7-alpine
echo [INFO] Pulling prometheus/prometheus:latest...
docker pull prom/prometheus:latest
echo [INFO] Pulling grafana/grafana:latest...
docker pull grafana/grafana:latest
echo [INFO] Pulling ethereum/client-go:latest...
docker pull ethereum/client-go:latest
echo [SUCCESS] All Docker images pulled

REM Start the services
echo [INFO] Starting Kontour Coin Enhanced Architecture...
echo [INFO] Building and starting services...
%COMPOSE_CMD% up -d --build
if errorlevel 1 (
    echo [ERROR] Failed to start services
    pause
    exit /b 1
)
echo [SUCCESS] All services started

REM Wait for services to be ready
echo [INFO] Waiting for services to be ready...
echo [INFO] This may take a few minutes...

REM Wait for API Gateway
echo [INFO] Waiting for API Gateway...
:wait_api_gateway
timeout /t 5 /nobreak >nul
curl -s http://localhost:8080/health >nul 2>&1
if errorlevel 1 goto wait_api_gateway
echo [SUCCESS] API Gateway is ready

REM Wait for other key services
echo [INFO] Waiting for other services to start...
timeout /t 30 /nobreak >nul

echo.
echo 🎉 Kontour Coin Enhanced Architecture is now running!
echo =====================================================
echo.
echo 📊 Service URLs:
echo   • Enhanced Dashboard:     http://localhost:3000
echo   • API Gateway:           http://localhost:8080
echo   • API Documentation:     http://localhost:8080/api/docs
echo   • Enhanced Dashboard API: http://localhost:8080/api/dashboard/enhanced
echo.
echo 🔧 Management Interfaces:
echo   • Prometheus:            http://localhost:9090
echo   • Grafana:               http://localhost:3000 (admin/kontour-admin)
echo   • ArangoDB:              http://localhost:8529 (root/kontour-admin)
echo   • Spark Master:          http://localhost:8080
echo.
echo 🚀 Microservices:
echo   • Integration Service:    http://localhost:8010
echo   • AI Service:            http://localhost:8020
echo   • Real-time Service:     http://localhost:8030
echo   • Big Data Service:      http://localhost:8040
echo   • Neural Network Service: http://localhost:8050
echo   • IoT Processing Service: http://localhost:8060
echo   • Agentic AI Service:    http://localhost:8070
echo.
echo 📝 Management Commands:
echo   • View logs: %COMPOSE_CMD% logs -f [service-name]
echo   • Stop services: %COMPOSE_CMD% down
echo   • Restart services: %COMPOSE_CMD% restart
echo.
echo 🔍 Health Checks:
echo   • All services: curl http://localhost:8080/health
echo.
echo [SUCCESS] Setup completed successfully!
echo.
echo 🎯 Next Steps:
echo   1. Open http://localhost:3000 to access the Enhanced Dashboard
echo   2. Explore the API documentation at http://localhost:8080/api/docs
echo   3. Monitor system metrics at http://localhost:9090
echo   4. Check the ENHANCED_ARCHITECTURE_README.md for detailed documentation
echo.
echo Press any key to open the Enhanced Dashboard in your browser...
pause >nul
start http://localhost:3000

endlocal
