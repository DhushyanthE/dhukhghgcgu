#!/bin/bash

# Kontour Coin Complete Platform Deployment Script
# This script deploys the entire enhanced Kontour Coin platform

set -e

echo " Starting Kontour Coin Complete Platform Deployment..."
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

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# Check dependencies
check_dependencies() {
    print_header "🔍 Checking Dependencies..."
    
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js first."
        exit 1
    fi
    
    if ! command -v python3 &> /dev/null; then
        print_error "Python 3 is not installed. Please install Python 3 first."
        exit 1
    fi
    
    print_success "All dependencies are installed ✅"
}

# Create directories
create_directories() {
    print_header "📁 Creating Directory Structure..."
    
    directories=(
        "logs"
        "data/postgres"
        "data/redis"
        "data/kafka"
        "data/elasticsearch"
        "ssl"
        "backups"
        "monitoring/grafana/data"
        "monitoring/prometheus/data"
    )
    
    for dir in "${directories[@]}"; do
        mkdir -p "$dir"
        print_status "Created directory: $dir"
    done
}

# Setup environment
setup_environment() {
    print_header "⚙️ Setting Up Environment Variables..."
    
    if [ ! -f ".env.production" ]; then
        cat > .env.production << EOF
# Kontour Coin Production Environment Configuration

# Database
DATABASE_URL=postgresql://postgres:kontour2024@postgres:5432/kontour_db
POSTGRES_DB=kontour_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=kontour2024

# Redis
REDIS_URL=redis://redis:6379
REDIS_PASSWORD=kontour2024

# Kafka
KAFKA_BROKERS=kafka:9092

# Security
JWT_SECRET=$(openssl rand -hex 32)
ENCRYPTION_KEY=$(openssl rand -hex 32)

# API Keys (Replace with your actual keys)
OPENAI_API_KEY=your-openai-api-key
ANTHROPIC_API_KEY=your-anthropic-api-key
GOOGLE_API_KEY=your-google-api-key
NEWS_API_KEY=your-news-api-key
TWITTER_BEARER_TOKEN=your-twitter-bearer-token

# Blockchain RPC URLs
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/your-project-id
POLYGON_RPC_URL=https://polygon-rpc.com
BSC_RPC_URL=https://bsc-dataseed.binance.org
AVALANCHE_RPC_URL=https://api.avax.network/ext/bc/C/rpc
ARBITRUM_RPC_URL=https://arb1.arbitrum.io/rpc
OPTIMISM_RPC_URL=https://mainnet.optimism.io

# Exchange API Keys
BINANCE_API_KEY=your-binance-api-key
BINANCE_SECRET=your-binance-secret
COINBASE_API_KEY=your-coinbase-api-key
COINBASE_SECRET=your-coinbase-secret
COINBASE_PASSPHRASE=your-coinbase-passphrase

# Contract Addresses
KONTOUR_TOKEN_ADDRESS=0x...
STAKING_CONTRACT_ADDRESS=0x...
GOVERNANCE_CONTRACT_ADDRESS=0x...

# Monitoring
GRAFANA_ADMIN_PASSWORD=kontour2024

# Frontend
REACT_APP_API_URL=https://api.kontourcoin.com
REACT_APP_WS_URL=wss://api.kontourcoin.com

# Domain
DOMAIN=kontourcoin.com
EOF
        print_success "Production environment file created ✅"
    else
        print_status "Production environment file already exists ✅"
    fi
}

# Install dependencies
install_dependencies() {
    print_header "📦 Installing Dependencies..."
    
    # Frontend dependencies
    if [ -d "frontend" ]; then
        print_status "Installing frontend dependencies..."
        cd frontend
        npm install --legacy-peer-deps
        cd ..
        print_success "Frontend dependencies installed ✅"
    fi
    
    # Backend service dependencies
    services=(
        "services/api-gateway"
        "services/trading-engine"
        "blockchain"
    )
    
    for service in "${services[@]}"; do
        if [ -d "$service" ] && [ -f "$service/package.json" ]; then
            print_status "Installing dependencies for $service..."
            cd "$service"
            npm install
            cd - > /dev/null
            print_success "Dependencies installed for $service ✅"
        fi
    done
    
    # Python service dependencies
    python_services=(
        "services/ai-agent-llm"
        "services/quantum-computing"
        "services/cybersecurity-monitoring"
        "services/real-time-data"
    )
    
    for service in "${python_services[@]}"; do
        if [ -d "$service" ] && [ -f "$service/requirements.txt" ]; then
            print_status "Installing Python dependencies for $service..."
            cd "$service"
            pip3 install -r requirements.txt
            cd - > /dev/null
            print_success "Python dependencies installed for $service ✅"
        fi
    done
}

# Build services
build_services() {
    print_header "🏗️ Building Services..."
    
    # Build frontend
    if [ -d "frontend" ]; then
        print_status "Building frontend..."
        cd frontend
        npm run build
        cd ..
        print_success "Frontend built ✅"
    fi
    
    # Build Docker images
    print_status "Building Docker images..."
    docker-compose -f docker-compose.production.yml build
    print_success "Docker images built ✅"
}

# Start services
start_services() {
    print_header "🚀 Starting All Services..."
    
    # Start infrastructure services first
    print_status "Starting infrastructure services..."
    docker-compose -f docker-compose.production.yml up -d postgres redis kafka zookeeper elasticsearch
    
    # Wait for infrastructure
    print_status "Waiting for infrastructure to be ready..."
    sleep 30
    
    # Start application services
    print_status "Starting application services..."
    docker-compose -f docker-compose.production.yml up -d
    
    # Wait for services to start
    print_status "Waiting for services to start..."
    sleep 20
    
    print_success "All services started ✅"
}

# Verify deployment
verify_deployment() {
    print_header "✅ Verifying Deployment..."
    
    services=(
        "frontend:3000"
        "api-gateway:8000"
        "trading-engine:8085"
        "ai-agent:8025"
        "quantum-service:8090"
        "blockchain-service:8089"
        "cybersecurity-service:8093"
        "realtime-processor:8094"
    )
    
    for service in "${services[@]}"; do
        service_name=$(echo $service | cut -d':' -f1)
        port=$(echo $service | cut -d':' -f2)
        
        if curl -f -s "http://localhost:$port/health" > /dev/null 2>&1; then
            print_success "$service_name is healthy ✅"
        else
            print_warning "$service_name health check failed ⚠️"
        fi
    done
}

# Setup monitoring
setup_monitoring() {
    print_header "📊 Setting Up Monitoring..."
    
    # Start monitoring services
    docker-compose -f docker-compose.production.yml up -d prometheus grafana
    
    print_success "Monitoring services started ✅"
}

# Display final information
display_final_info() {
    print_header "🎉 Deployment Complete!"
    echo ""
    echo -e "${CYAN}🌟 Kontour Coin Platform URLs:${NC}"
    echo -e "${GREEN}Frontend:${NC} http://localhost:3000"
    echo -e "${GREEN}API Gateway:${NC} http://localhost:8000"
    echo -e "${GREEN}Trading Engine:${NC} http://localhost:8085"
    echo -e "${GREEN}AI Agent Service:${NC} http://localhost:8025"
    echo -e "${GREEN}Quantum Computing:${NC} http://localhost:8090"
    echo -e "${GREEN}Blockchain Service:${NC} http://localhost:8089"
    echo -e "${GREEN}Cybersecurity Service:${NC} http://localhost:8093"
    echo -e "${GREEN}Real-time Data Processor:${NC} http://localhost:8094"
    echo ""
    echo -e "${CYAN}📊 Monitoring & Analytics:${NC}"
    echo -e "${GREEN}Grafana Dashboard:${NC} http://localhost:3001 (admin/kontour2024)"
    echo -e "${GREEN}Prometheus Metrics:${NC} http://localhost:9090"
    echo -e "${GREEN}Kibana Logs:${NC} http://localhost:5601"
    echo ""
    echo -e "${CYAN}🗄️ Database Access:${NC}"
    echo -e "${GREEN}PostgreSQL:${NC} localhost:5432 (postgres/kontour2024)"
    echo -e "${GREEN}Redis Cache:${NC} localhost:6379"
    echo ""
    echo -e "${CYAN}🔧 Management Commands:${NC}"
    echo -e "${GREEN}View Logs:${NC} docker-compose -f docker-compose.production.yml logs -f"
    echo -e "${GREEN}Service Status:${NC} docker-compose -f docker-compose.production.yml ps"
    echo -e "${GREEN}Stop Services:${NC} docker-compose -f docker-compose.production.yml down"
    echo -e "${GREEN}Restart Services:${NC} docker-compose -f docker-compose.production.yml restart"
    echo ""
    echo -e "${YELLOW}⚠️ Important Notes:${NC}"
    echo -e "${YELLOW}1. Update API keys in .env.production for full functionality${NC}"
    echo -e "${YELLOW}2. Configure SSL certificates for production deployment${NC}"
    echo -e "${YELLOW}3. Set up proper domain DNS for kontourcoin.com${NC}"
    echo -e "${YELLOW}4. Configure firewall rules for production security${NC}"
    echo ""
    echo -e "${PURPLE}🎊 Welcome to Kontour Coin - The Future of Professional Cryptocurrency Trading! 🎊${NC}"
    echo -e "${PURPLE}💎 Enhanced with AI, Quantum Computing, Advanced Security, and Real-time Analytics! 💎${NC}"
}

# Main deployment function
main() {
    print_header "🚀 Kontour Coin Complete Platform Deployment"
    echo ""
    
    check_dependencies
    create_directories
    setup_environment
    install_dependencies
    build_services
    start_services
    setup_monitoring
    verify_deployment
    display_final_info
    
    echo ""
    print_success "🎉 Complete deployment finished successfully! 🎉"
}

# Handle script arguments
case "${1:-}" in
    "clean")
        print_header "🧹 Cleaning Up..."
        docker-compose -f docker-compose.production.yml down -v
        docker system prune -f
        print_success "Cleanup completed ✅"
        ;;
    "restart")
        print_header "🔄 Restarting Services..."
        docker-compose -f docker-compose.production.yml restart
        print_success "Services restarted ✅"
        ;;
    "logs")
        print_header "📋 Showing Logs..."
        docker-compose -f docker-compose.production.yml logs -f
        ;;
    "status")
        print_header "📊 Service Status..."
        docker-compose -f docker-compose.production.yml ps
        ;;
    "stop")
        print_header "🛑 Stopping Services..."
        docker-compose -f docker-compose.production.yml down
        print_success "Services stopped ✅"
        ;;
    "build")
        print_header "🏗️ Building Services..."
        build_services
        ;;
    *)
        main
        ;;
esac
