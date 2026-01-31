#!/bin/bash

# 💎 Kontour Coin Enhanced System Startup Script
# This script starts the complete enhanced real-time workflow system

set -e

echo "🚀 Starting Kontour Coin Enhanced Real-Time Workflow System..."
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${PURPLE}$1${NC}"
}

# Check prerequisites
print_header "🔍 Checking Prerequisites..."

# Check Docker
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check Docker Compose
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Check Node.js
if ! command -v node &> /dev/null; then
    print_warning "Node.js is not installed. Frontend may not work properly."
fi

# Check Python
if ! command -v python3 &> /dev/null; then
    print_warning "Python 3 is not installed. Backend services may not work properly."
fi

print_status "Prerequisites check completed."

# Create necessary directories
print_header "📁 Creating Directories..."

mkdir -p config
mkdir -p models
mkdir -p data
mkdir -p logs

# Create Mosquitto configuration
cat > config/mosquitto.conf << EOF
listener 1883
allow_anonymous true
listener 9001
protocol websockets
allow_anonymous true
EOF

# Create Prometheus configuration
cat > config/prometheus.yml << EOF
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'enhanced-workflow-orchestrator'
    static_configs:
      - targets: ['enhanced-workflow-orchestrator:8009']
  
  - job_name: 'quantum-service'
    static_configs:
      - targets: ['quantum-service:8001']
  
  - job_name: 'ai-service'
    static_configs:
      - targets: ['ai-service:8002']
  
  - job_name: 'blockchain-service'
    static_configs:
      - targets: ['blockchain-service:8003']
  
  - job_name: 'realtime-service'
    static_configs:
      - targets: ['realtime-service:8030']
EOF

print_status "Configuration files created."

# Stop any existing containers
print_header "🛑 Stopping Existing Containers..."
docker-compose -f docker-compose.enhanced.yml down --remove-orphans || true

# Pull latest images
print_header "📥 Pulling Latest Images..."
docker-compose -f docker-compose.enhanced.yml pull

# Build custom images
print_header "🔨 Building Custom Images..."
docker-compose -f docker-compose.enhanced.yml build

# Start infrastructure services first
print_header "🏗️ Starting Infrastructure Services..."
docker-compose -f docker-compose.enhanced.yml up -d redis kafka zookeeper arangodb mosquitto

# Wait for infrastructure to be ready
print_status "Waiting for infrastructure services to be ready..."
sleep 30

# Start core services
print_header "⚙️ Starting Core Services..."
docker-compose -f docker-compose.enhanced.yml up -d \
    enhanced-workflow-orchestrator \
    quantum-service \
    ai-service \
    blockchain-service \
    iot-service \
    genomics-service \
    neural-network-service \
    big-data-service \
    deep-learning-service \
    realtime-service \
    kontour-integration

# Wait for core services to be ready
print_status "Waiting for core services to be ready..."
sleep 45

# Start supporting services
print_header "🔧 Starting Supporting Services..."
docker-compose -f docker-compose.enhanced.yml up -d \
    spark-master \
    spark-worker \
    tensorflow-serving \
    prometheus \
    grafana \
    jaeger

# Wait for supporting services
print_status "Waiting for supporting services to be ready..."
sleep 30

# Start frontend
print_header "🎨 Starting Frontend..."
docker-compose -f docker-compose.enhanced.yml up -d frontend

# Wait for frontend to be ready
print_status "Waiting for frontend to be ready..."
sleep 20

# Health checks
print_header "🏥 Performing Health Checks..."

services=(
    "http://localhost:8009/health:Enhanced Workflow Orchestrator"
    "http://localhost:8030/health:Real-time Service"
    "http://localhost:8080/health:Kontour Integration"
    "http://localhost:3000:Frontend Dashboard"
    "http://localhost:9090:Prometheus"
    "http://localhost:3001:Grafana"
)

for service in "${services[@]}"; do
    url=$(echo $service | cut -d: -f1-2)
    name=$(echo $service | cut -d: -f3)
    
    if curl -s "$url" > /dev/null 2>&1; then
        print_status "$name is healthy ✅"
    else
        print_warning "$name is not responding ⚠️"
    fi
done

# Display service URLs
print_header "🌐 Service URLs"
echo ""
echo -e "${CYAN}Enhanced Dashboard:${NC}        http://localhost:3000"
echo -e "${CYAN}Enhanced Workflow API:${NC}     http://localhost:8009"
echo -e "${CYAN}Real-time WebSocket:${NC}       ws://localhost:8030"
echo -e "${CYAN}Kontour Integration:${NC}       http://localhost:8080"
echo -e "${CYAN}Grafana Monitoring:${NC}        http://localhost:3001 (admin/kontour123)"
echo -e "${CYAN}Prometheus Metrics:${NC}        http://localhost:9090"
echo -e "${CYAN}Jaeger Tracing:${NC}            http://localhost:16686"
echo ""

# Display workflow examples
print_header "🔬 Example Workflows"
echo ""
echo "Execute a Quantum Lab Experiment:"
echo "curl -X POST http://localhost:8009/quantum-lab \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"experiment_type\": \"quantum_supremacy\", \"qubits\": 8, \"circuit_depth\": 4, \"measurement_shots\": 1024}'"
echo ""
echo "Execute AI Lab Training:"
echo "curl -X POST http://localhost:8009/ai-lab \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"model_type\": \"neural_network\", \"training_data\": {}, \"hyperparameters\": {\"epochs\": 100}}'"
echo ""
echo "Start Network Mining:"
echo "curl -X POST http://localhost:8009/network-mining \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"mining_algorithm\": \"proof_of_work\", \"difficulty_level\": 4, \"quantum_enhanced\": true}'"
echo ""

# Display logs command
print_header "📋 Useful Commands"
echo ""
echo "View all service logs:"
echo "docker-compose -f docker-compose.enhanced.yml logs -f"
echo ""
echo "View specific service logs:"
echo "docker-compose -f docker-compose.enhanced.yml logs -f enhanced-workflow-orchestrator"
echo ""
echo "Stop all services:"
echo "docker-compose -f docker-compose.enhanced.yml down"
echo ""
echo "Restart a specific service:"
echo "docker-compose -f docker-compose.enhanced.yml restart enhanced-workflow-orchestrator"
echo ""

# Final status
print_header "✅ System Startup Complete!"
echo ""
print_status "The Kontour Coin Enhanced Real-Time Workflow System is now running!"
print_status "Access the enhanced dashboard at: http://localhost:3000"
print_status "Check system logs with: docker-compose -f docker-compose.enhanced.yml logs -f"
echo ""
echo -e "${GREEN}🎉 Welcome to the future of decentralized technology! 💎${NC}"
echo ""

# Optional: Open browser
if command -v xdg-open &> /dev/null; then
    read -p "Would you like to open the dashboard in your browser? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        xdg-open http://localhost:3000
    fi
elif command -v open &> /dev/null; then
    read -p "Would you like to open the dashboard in your browser? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        open http://localhost:3000
    fi
fi

exit 0
