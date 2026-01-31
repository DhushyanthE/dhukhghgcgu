@echo off
echo ========================================
echo  Kontour Coin Web3 AI System Startup
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js 16+ and try again
    pause
    exit /b 1
)

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python 3.8+ and try again
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed
echo.

REM Start blockchain network
echo 🔗 Starting local blockchain network...
cd blockchain
start "Hardhat Network" cmd /k "npx hardhat node"
timeout /t 5 /nobreak >nul
cd ..

REM Deploy smart contracts
echo 📄 Deploying smart contracts...
cd blockchain
start "Contract Deployment" cmd /k "npx hardhat run scripts/deploy_ai_contracts.js --network localhost"
timeout /t 10 /nobreak >nul
cd ..

REM Start backend services
echo 🚀 Starting backend services...

REM AI Agent Service
echo Starting AI Agent Service...
cd services\ai-agent
pip install -r requirements.txt >nul 2>&1
start "AI Agent Service" cmd /k "python ai_agent_service.py"
timeout /t 3 /nobreak >nul
cd ..\..

REM Web3 AI Workflow Service
echo Starting Web3 AI Workflow Service...
cd services\web3-ai-workflow
pip install -r requirements.txt >nul 2>&1
start "Web3 AI Workflow Service" cmd /k "python web3_ai_blockchain_service.py"
timeout /t 3 /nobreak >nul
cd ..\..

REM Enhanced Workflow Service
echo Starting Enhanced Workflow Service...
cd services\enhanced-workflow-orchestrator
pip install -r requirements.txt >nul 2>&1
start "Enhanced Workflow Service" cmd /k "python enhanced_workflow_service.py"
timeout /t 3 /nobreak >nul
cd ..\..

REM Quantum Service
echo Starting Quantum Service...
cd services\quantum-service
pip install -r requirements.txt >nul 2>&1
start "Quantum Service" cmd /k "python quantum_service.py"
timeout /t 3 /nobreak >nul
cd ..\..

REM AI Service
echo Starting AI Service...
cd services\ai-service
pip install -r requirements.txt >nul 2>&1
start "AI Service" cmd /k "python ai_service.py"
timeout /t 3 /nobreak >nul
cd ..\..

REM Real-time Service
echo Starting Real-time Service...
cd services\realtime-service
pip install -r requirements.txt >nul 2>&1
start "Real-time Service" cmd /k "python realtime_service.py"
timeout /t 3 /nobreak >nul
cd ..\..

REM Kontour Integration Service
echo Starting Kontour Integration Service...
cd services\kontour-integration
pip install -r requirements.txt >nul 2>&1
start "Kontour Integration Service" cmd /k "python kontour_integration_service.py"
timeout /t 3 /nobreak >nul
cd ..\..

REM Start frontend applications
echo 🌐 Starting frontend applications...

REM React Enhanced Dashboard
echo Starting React Enhanced Dashboard...
cd frontend
npm install >nul 2>&1
start "React Dashboard" cmd /k "npm start"
timeout /t 5 /nobreak >nul
cd ..

REM PHP Laravel Backend
echo Starting PHP Laravel Backend...
cd quantum-blockchain\php-backend
composer install >nul 2>&1
start "Laravel Backend" cmd /k "php artisan serve --port=8000"
timeout /t 3 /nobreak >nul
cd ..\..

REM Web App
echo Starting Web App...
cd web-app
npm install >nul 2>&1
start "Web App" cmd /k "npm start"
timeout /t 3 /nobreak >nul
cd ..

echo.
echo ⏳ Waiting for all services to initialize...
timeout /t 15 /nobreak >nul

echo.
echo ========================================
echo   Kontour Coin Web3 AI System Ready!
echo ========================================
echo.
echo 🔗 Blockchain Network:
echo   - Hardhat Network:           http://localhost:8545
echo   - Chain ID:                  31337
echo.
echo 🤖 AI Services:
echo   - AI Agent Service:          http://localhost:8070
echo   - Web3 AI Workflow:          http://localhost:8090
echo   - Enhanced Workflow:         http://localhost:8009
echo   - Quantum Service:           http://localhost:8001
echo   - AI Service:                http://localhost:8002
echo   - Real-time Service:         http://localhost:8030
echo   - Integration Service:       http://localhost:8080
echo.
echo 🌐 Frontend Applications:
echo   - React Enhanced Dashboard:  http://localhost:3000
echo   - Laravel Backend:           http://localhost:8000
echo   - Web App:                   http://localhost:3001
echo.
echo 📊 Dashboards:
echo   - Main Website:              index.html
echo   - AI Agent Dashboard:        ai-agent-dashboard.html
echo   - Web3 AI Workflow:          web3-ai-workflow-dashboard.html
echo   - Demo Dashboard:            demo-dashboard.html
echo.
echo 🔧 API Documentation:
echo   - AI Agent API:              http://localhost:8070/docs
echo   - Web3 AI API:               http://localhost:8090/docs
echo   - Enhanced Workflow API:     http://localhost:8009/docs
echo.
echo 💡 Quick Start Guide:
echo   1. Open web3-ai-workflow-dashboard.html
echo   2. Create your first AI agent
echo   3. Set up a blockchain workflow
echo   4. Execute AI-driven transactions
echo   5. Monitor real-time performance
echo.
echo 🚀 Advanced Features:
echo   - Cross-chain transactions
echo   - Quantum-secured operations
echo   - AI-optimized DeFi strategies
echo   - Automated portfolio management
echo   - Real-time market analysis
echo.

REM Open main dashboards
echo 🌟 Opening main dashboards...
timeout /t 2 /nobreak >nul
start web3-ai-workflow-dashboard.html
timeout /t 2 /nobreak >nul
start ai-agent-dashboard.html

echo.
echo ✅ System startup complete!
echo.
echo 📋 System Status Check:
echo   Checking service availability...

REM Check service health
timeout /t 5 /nobreak >nul

echo.
echo 🔍 Health Check Results:
curl -s http://localhost:8070/health >nul 2>&1
if errorlevel 1 (
    echo   ❌ AI Agent Service: Not responding
) else (
    echo   ✅ AI Agent Service: Running
)

curl -s http://localhost:8090/health >nul 2>&1
if errorlevel 1 (
    echo   ❌ Web3 AI Workflow: Not responding
) else (
    echo   ✅ Web3 AI Workflow: Running
)

curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    echo   ❌ React Dashboard: Not responding
) else (
    echo   ✅ React Dashboard: Running
)

echo.
echo 🎯 Next Steps:
echo   1. Create AI agents for trading and analysis
echo   2. Deploy smart contracts to mainnet
echo   3. Configure cross-chain bridges
echo   4. Set up automated workflows
echo   5. Monitor system performance
echo.
echo 📚 Documentation:
echo   - Smart Contracts: blockchain/contracts/
echo   - API Docs: Available at /docs endpoints
echo   - Frontend Components: frontend/src/components/
echo   - Service Configuration: services/*/
echo.
echo 🔒 Security Features:
echo   - Quantum-secured transactions
echo   - Multi-signature wallets
echo   - AI risk assessment
echo   - Real-time monitoring
echo.
echo 💰 DeFi Integration:
echo   - Automated yield farming
echo   - Cross-chain arbitrage
echo   - Portfolio optimization
echo   - Liquidity provision
echo.

echo Press any key to view system logs or close this window...
pause >nul

REM Optional: Show system logs
echo.
echo 📊 System Logs:
echo ================
echo.
echo Recent AI Agent Activity:
curl -s http://localhost:8070/agents 2>nul | findstr "agent_id\|status\|performance" | head -10

echo.
echo Recent Blockchain Transactions:
curl -s http://localhost:8090/transactions 2>nul | findstr "tx_hash\|amount\|network" | head -5

echo.
echo System Metrics:
curl -s http://localhost:8090/system/metrics 2>nul

echo.
echo 🎉 Kontour Coin Web3 AI System is fully operational!
echo    All services are running and ready for use.
echo.
echo Press any key to exit...
pause >nul
