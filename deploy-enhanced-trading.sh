#!/bin/bash

#  Enhanced Trading System Deployment Script
# Deploy improved workflow functions and accuracy trading system

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${PURPLE}🚀 Enhanced Trading System Deployment${NC}"
echo -e "${CYAN}===========================================${NC}"

# Configuration
TRADING_ENGINE_PORT=8090
ACCURACY_MONITOR_PORT=8091
FRONTEND_PORT=3000

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if port is available
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 1
    else
        return 0
    fi
}

# Function to install Python dependencies
install_python_dependencies() {
    echo -e "${BLUE}📦 Installing Python dependencies...${NC}"
    
    # Check for Python
    if ! command_exists python3; then
        echo -e "${RED}❌ Python 3 is required but not installed${NC}"
        exit 1
    fi
    
    # Enhanced Trading Engine
    echo -e "${BLUE}   Installing Enhanced Trading Engine dependencies...${NC}"
    cd services/enhanced-trading-engine
    
    if [ ! -d "venv" ]; then
        python3 -m venv venv
    fi
    
    source venv/bin/activate
    pip install --upgrade pip
    pip install -r requirements.txt
    deactivate
    cd ../..
    
    # Accuracy Monitor
    echo -e "${BLUE}   Installing Accuracy Monitor dependencies...${NC}"
    cd services/accuracy-monitor
    
    if [ ! -d "venv" ]; then
        python3 -m venv venv
    fi
    
    source venv/bin/activate
    pip install --upgrade pip
    pip install -r requirements.txt
    deactivate
    cd ../..
    
    echo -e "${GREEN}✅ Python dependencies installed${NC}"
}

# Function to install Node.js dependencies
install_node_dependencies() {
    echo -e "${BLUE}📦 Installing Node.js dependencies...${NC}"
    
    # Check for Node.js
    if ! command_exists node; then
        echo -e "${YELLOW}⚠️  Node.js not found. Please install Node.js to run the frontend.${NC}"
        return
    fi
    
    # Frontend dependencies
    if [ -d "frontend" ]; then
        echo -e "${BLUE}   Installing Frontend dependencies...${NC}"
        cd frontend
        npm install
        cd ..
    fi
    
    echo -e "${GREEN}✅ Node.js dependencies installed${NC}"
}

# Function to start Enhanced Trading Engine
start_trading_engine() {
    echo -e "${BLUE}🚀 Starting Enhanced Trading Engine...${NC}"
    
    if ! check_port $TRADING_ENGINE_PORT; then
        echo -e "${YELLOW}⚠️  Port $TRADING_ENGINE_PORT is already in use${NC}"
        return
    fi
    
    cd services/enhanced-trading-engine
    source venv/bin/activate
    
    echo -e "${GREEN}✅ Enhanced Trading Engine starting on port $TRADING_ENGINE_PORT${NC}"
    python advanced_trading_engine.py &
    TRADING_ENGINE_PID=$!
    echo $TRADING_ENGINE_PID > trading_engine.pid
    
    deactivate
    cd ../..
    
    # Wait for service to start
    sleep 3
    
    # Check if service is running
    if curl -s http://localhost:$TRADING_ENGINE_PORT/health > /dev/null; then
        echo -e "${GREEN}✅ Enhanced Trading Engine is running${NC}"
    else
        echo -e "${RED}❌ Enhanced Trading Engine failed to start${NC}"
    fi
}

# Function to start Accuracy Monitor
start_accuracy_monitor() {
    echo -e "${BLUE}📊 Starting Accuracy Monitor...${NC}"
    
    if ! check_port $ACCURACY_MONITOR_PORT; then
        echo -e "${YELLOW}⚠️  Port $ACCURACY_MONITOR_PORT is already in use${NC}"
        return
    fi
    
    cd services/accuracy-monitor
    source venv/bin/activate
    
    echo -e "${GREEN}✅ Accuracy Monitor starting on port $ACCURACY_MONITOR_PORT${NC}"
    python accuracy_monitor.py &
    ACCURACY_MONITOR_PID=$!
    echo $ACCURACY_MONITOR_PID > accuracy_monitor.pid
    
    deactivate
    cd ../..
    
    # Wait for service to start
    sleep 3
    
    # Check if service is running
    if curl -s http://localhost:$ACCURACY_MONITOR_PORT/health > /dev/null; then
        echo -e "${GREEN}✅ Accuracy Monitor is running${NC}"
    else
        echo -e "${RED}❌ Accuracy Monitor failed to start${NC}"
    fi
}

# Function to start Frontend
start_frontend() {
    echo -e "${BLUE}🌐 Starting Frontend...${NC}"
    
    if ! command_exists node; then
        echo -e "${YELLOW}⚠️  Node.js not found. Skipping frontend startup.${NC}"
        return
    fi
    
    if [ ! -d "frontend" ]; then
        echo -e "${YELLOW}⚠️  Frontend directory not found. Skipping frontend startup.${NC}"
        return
    fi
    
    if ! check_port $FRONTEND_PORT; then
        echo -e "${YELLOW}⚠️  Port $FRONTEND_PORT is already in use${NC}"
        return
    fi
    
    cd frontend
    echo -e "${GREEN}✅ Frontend starting on port $FRONTEND_PORT${NC}"
    npm start &
    FRONTEND_PID=$!
    echo $FRONTEND_PID > frontend.pid
    cd ..
    
    # Wait for service to start
    sleep 5
    
    echo -e "${GREEN}✅ Frontend is starting up${NC}"
}

# Function to initialize trading engine
initialize_trading_engine() {
    echo -e "${BLUE}⚙️  Initializing Enhanced Trading Engine...${NC}"
    
    # Start the trading engine
    curl -X POST http://localhost:$TRADING_ENGINE_PORT/start > /dev/null 2>&1
    
    echo -e "${GREEN}✅ Trading Engine initialized and started${NC}"
}

# Function to display service URLs
display_service_urls() {
    echo -e "\n${CYAN}===========================================${NC}"
    echo -e "${BLUE}🌐 Enhanced Trading System URLs:${NC}"
    echo -e "${GREEN}   • Enhanced Trading Engine:  http://localhost:$TRADING_ENGINE_PORT${NC}"
    echo -e "${GREEN}   • Trading Engine Health:    http://localhost:$TRADING_ENGINE_PORT/health${NC}"
    echo -e "${GREEN}   • Trading Engine API:       http://localhost:$TRADING_ENGINE_PORT/docs${NC}"
    echo -e "${GREEN}   • Accuracy Monitor:         http://localhost:$ACCURACY_MONITOR_PORT${NC}"
    echo -e "${GREEN}   • Accuracy Monitor Health:  http://localhost:$ACCURACY_MONITOR_PORT/health${NC}"
    echo -e "${GREEN}   • Accuracy Monitor API:     http://localhost:$ACCURACY_MONITOR_PORT/docs${NC}"
    if command_exists node && [ -d "frontend" ]; then
        echo -e "${GREEN}   • Frontend Dashboard:       http://localhost:$FRONTEND_PORT${NC}"
    fi
    echo -e "${CYAN}===========================================${NC}"
    echo -e "${BLUE}📊 API Endpoints:${NC}"
    echo -e "${GREEN}   • Portfolio Status:         GET  /portfolio${NC}"
    echo -e "${GREEN}   • Trading Accuracy:         GET  /accuracy${NC}"
    echo -e "${GREEN}   • Trading Signals:          GET  /signals${NC}"
    echo -e "${GREEN}   • Recent Orders:            GET  /orders${NC}"
    echo -e "${GREEN}   • Market Data:              GET  /market-data${NC}"
    echo -e "${GREEN}   • Model Rankings:           GET  /model-rankings${NC}"
    echo -e "${GREEN}   • Optimization Suggestions: GET  /optimization-suggestions${NC}"
    echo -e "${GREEN}   • Real-time Accuracy:       GET  /real-time-accuracy${NC}"
    echo -e "${CYAN}===========================================${NC}"
}

# Function to create monitoring script
create_monitoring_script() {
    echo -e "${BLUE}📊 Creating monitoring script...${NC}"
    
    cat > monitor_trading_system.sh << 'EOF'
#!/bin/bash

# Enhanced Trading System Monitor
echo "🔍 Enhanced Trading System Status"
echo "=================================="

# Check Enhanced Trading Engine
if curl -s http://localhost:8090/health > /dev/null; then
    echo "✅ Enhanced Trading Engine: RUNNING"
    PORTFOLIO=$(curl -s http://localhost:8090/portfolio | jq -r '.total_value // "N/A"')
    ACCURACY=$(curl -s http://localhost:8090/accuracy | jq -r '.accuracy_rate // "N/A"')
    echo "   Portfolio Value: $PORTFOLIO"
    echo "   Accuracy Rate: $ACCURACY"
else
    echo "❌ Enhanced Trading Engine: NOT RUNNING"
fi

# Check Accuracy Monitor
if curl -s http://localhost:8091/health > /dev/null; then
    echo "✅ Accuracy Monitor: RUNNING"
    REAL_TIME_ACCURACY=$(curl -s http://localhost:8091/real-time-accuracy | jq -r '.accuracy_24h // "N/A"')
    echo "   24h Accuracy: $REAL_TIME_ACCURACY"
else
    echo "❌ Accuracy Monitor: NOT RUNNING"
fi

# Check Frontend
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend: RUNNING"
else
    echo "❌ Frontend: NOT RUNNING"
fi

echo ""
echo "📈 Quick Stats:"
curl -s http://localhost:8090/portfolio | jq -r '"Total Value: $" + (.total_value | tostring)' 2>/dev/null || echo "Portfolio data unavailable"
curl -s http://localhost:8090/accuracy | jq -r '"Accuracy Rate: " + ((.accuracy_rate * 100) | tostring) + "%"' 2>/dev/null || echo "Accuracy data unavailable"
curl -s http://localhost:8091/real-time-accuracy | jq -r '"24h Accuracy: " + ((.accuracy_24h * 100) | tostring) + "%"' 2>/dev/null || echo "Real-time accuracy unavailable"

echo ""
echo "🔗 Access URLs:"
echo "   Enhanced Trading Engine: http://localhost:8090"
echo "   Accuracy Monitor: http://localhost:8091"
echo "   Frontend Dashboard: http://localhost:3000"
EOF
    
    chmod +x monitor_trading_system.sh
    echo -e "${GREEN}✅ Monitoring script created: ./monitor_trading_system.sh${NC}"
}

# Function to stop services
stop_services() {
    echo -e "\n${YELLOW}🛑 Stopping Enhanced Trading System...${NC}"
    
    # Stop Enhanced Trading Engine
    if [ -f "services/enhanced-trading-engine/trading_engine.pid" ]; then
        TRADING_ENGINE_PID=$(cat services/enhanced-trading-engine/trading_engine.pid)
        if kill -0 $TRADING_ENGINE_PID 2>/dev/null; then
            kill $TRADING_ENGINE_PID
            echo -e "${GREEN}✅ Enhanced Trading Engine stopped${NC}"
        fi
        rm -f services/enhanced-trading-engine/trading_engine.pid
    fi
    
    # Stop Accuracy Monitor
    if [ -f "services/accuracy-monitor/accuracy_monitor.pid" ]; then
        ACCURACY_MONITOR_PID=$(cat services/accuracy-monitor/accuracy_monitor.pid)
        if kill -0 $ACCURACY_MONITOR_PID 2>/dev/null; then
            kill $ACCURACY_MONITOR_PID
            echo -e "${GREEN}✅ Accuracy Monitor stopped${NC}"
        fi
        rm -f services/accuracy-monitor/accuracy_monitor.pid
    fi
    
    # Stop Frontend
    if [ -f "frontend/frontend.pid" ]; then
        FRONTEND_PID=$(cat frontend/frontend.pid)
        if kill -0 $FRONTEND_PID 2>/dev/null; then
            kill $FRONTEND_PID
            echo -e "${GREEN}✅ Frontend stopped${NC}"
        fi
        rm -f frontend/frontend.pid
    fi
    
    echo -e "${GREEN}✅ All services stopped${NC}"
    exit 0
}

# Set up signal handlers
trap stop_services SIGINT SIGTERM

# Main execution
main() {
    echo -e "${BLUE}🔧 Initializing Enhanced Trading System deployment...${NC}"
    
    # Install dependencies
    install_python_dependencies
    install_node_dependencies
    
    # Start services
    start_trading_engine
    start_accuracy_monitor
    start_frontend
    
    # Initialize trading engine
    sleep 5
    initialize_trading_engine
    
    # Create monitoring script
    create_monitoring_script
    
    # Display service URLs
    display_service_urls
    
    echo -e "\n${GREEN}🎉 Enhanced Trading System deployment completed!${NC}"
    echo -e "${PURPLE}💎 Kontour Coin Enhanced Trading System is now running${NC}"
    echo -e "${BLUE}📊 Use ./monitor_trading_system.sh to check system status${NC}"
    echo -e "${YELLOW}⚠️  Press Ctrl+C to stop all services${NC}"
    
    # Keep script running
    while true; do
        sleep 30
        
        # Health check
        if ! curl -s http://localhost:$TRADING_ENGINE_PORT/health > /dev/null; then
            echo -e "${RED}❌ Enhanced Trading Engine health check failed${NC}"
        fi
        
        if ! curl -s http://localhost:$ACCURACY_MONITOR_PORT/health > /dev/null; then
            echo -e "${RED}❌ Accuracy Monitor health check failed${NC}"
        fi
    done
}

# Run main function
main "$@"
