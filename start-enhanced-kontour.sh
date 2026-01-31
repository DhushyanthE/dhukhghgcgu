#!/bin/bash

# Kontour Coin Enhanced Architecture Startup Script
# This script starts the complete real-time workflow architecture

set -e

echo "🚀 Starting Kontour Coin Enhanced Real-Time Workflow Architecture"
echo "=================================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is running
check_docker() {
    print_status "Checking Docker installation..."
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! docker info &> /dev/null; then
        print_error "Docker is not running. Please start Docker first."
        exit 1
    fi
    
    print_success "Docker is running"
}

# Check if Docker Compose is available
check_docker_compose() {
    print_status "Checking Docker Compose..."
    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        print_error "Docker Compose is not available. Please install Docker Compose."
        exit 1
    fi
    print_success "Docker Compose is available"
}

# Create necessary directories
create_directories() {
    print_status "Creating necessary directories..."
    
    directories=(
        "monitoring/prometheus"
        "monitoring/grafana/provisioning"
        "data/arangodb"
        "data/kafka"
        "data/redis"
        "logs"
    )
    
    for dir in "${directories[@]}"; do
        mkdir -p "$dir"
        print_status "Created directory: $dir"
    done
    
    print_success "All directories created"
}

# Create Prometheus configuration
create_prometheus_config() {
    print_status "Creating Prometheus configuration..."
    
    cat > monitoring/prometheus/prometheus.yml << EOF
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  # - "first_rules.yml"
  # - "second_rules.yml"

scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']

  - job_name: 'api-gateway'
    static_configs:
      - targets: ['api-gateway:8080']

  - job_name: 'kontour-integration'
    static_configs:
      - targets: ['kontour-integration:8010']

  - job_name: 'ai-service'
    static_configs:
      - targets: ['ai-service:8020']

  - job_name: 'realtime-service'
    static_configs:
      - targets: ['realtime-service:8030']

  - job_name: 'bigdata-service'
    static_configs:
      - targets: ['bigdata-service:8040']

  - job_name: 'neural-network-service'
    static_configs:
      - targets: ['neural-network-service:8050']

  - job_name: 'iot-processing-service'
    static_configs:
      - targets: ['iot-processing-service:8060']

  - job_name: 'agentic-ai-service'
    static_configs:
      - targets: ['agentic-ai-service:8070']

  - job_name: 'spark-master'
    static_configs:
      - targets: ['spark-master:8080']
EOF
    
    print_success "Prometheus configuration created"
}

# Create Grafana provisioning
create_grafana_config() {
    print_status "Creating Grafana configuration..."
    
    mkdir -p monitoring/grafana/provisioning/datasources
    mkdir -p monitoring/grafana/provisioning/dashboards
    
    cat > monitoring/grafana/provisioning/datasources/prometheus.yml << EOF
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
EOF
    
    print_success "Grafana configuration created"
}

# Check system resources
check_system_resources() {
    print_status "Checking system resources..."
    
    # Check available memory (at least 8GB recommended)
    available_memory=$(free -g | awk '/^Mem:/{print $7}')
    if [ "$available_memory" -lt 4 ]; then
        print_warning "Available memory is less than 4GB. The system may run slowly."
        print_warning "Recommended: At least 8GB of available memory"
    else
        print_success "Sufficient memory available: ${available_memory}GB"
    fi
    
    # Check available disk space (at least 10GB recommended)
    available_disk=$(df -BG . | awk 'NR==2 {print $4}' | sed 's/G//')
    if [ "$available_disk" -lt 10 ]; then
        print_warning "Available disk space is less than 10GB"
        print_warning "Recommended: At least 20GB of available disk space"
    else
        print_success "Sufficient disk space available: ${available_disk}GB"
    fi
}

# Pull Docker images
pull_images() {
    print_status "Pulling required Docker images..."
    
    images=(
        "arangodb:latest"
        "bitnami/spark:latest"
        "confluentinc/cp-kafka:latest"
        "confluentinc/cp-zookeeper:latest"
        "redis:7-alpine"
        "prometheus/prometheus:latest"
        "grafana/grafana:latest"
        "ethereum/client-go:latest"
    )
    
    for image in "${images[@]}"; do
        print_status "Pulling $image..."
        docker pull "$image"
    done
    
    print_success "All Docker images pulled"
}

# Start the services
start_services() {
    print_status "Starting Kontour Coin Enhanced Architecture..."
    
    # Use docker-compose or docker compose based on availability
    if command -v docker-compose &> /dev/null; then
        COMPOSE_CMD="docker-compose"
    else
        COMPOSE_CMD="docker compose"
    fi
    
    print_status "Building and starting services..."
    $COMPOSE_CMD up -d --build
    
    print_success "All services started"
}

# Wait for services to be ready
wait_for_services() {
    print_status "Waiting for services to be ready..."
    
    services=(
        "http://localhost:8080/health:API Gateway"
        "http://localhost:8010/health:Integration Service"
        "http://localhost:8020/health:AI Service"
        "http://localhost:8030/health:Real-time Service"
        "http://localhost:8040/health:Big Data Service"
        "http://localhost:8050/health:Neural Network Service"
        "http://localhost:8060/health:IoT Processing Service"
        "http://localhost:8070/health:Agentic AI Service"
        "http://localhost:8529:ArangoDB"
        "http://localhost:9090:Prometheus"
        "http://localhost:3000:Grafana"
    )
    
    for service in "${services[@]}"; do
        url=$(echo "$service" | cut -d: -f1-2)
        name=$(echo "$service" | cut -d: -f3)
        
        print_status "Waiting for $name..."
        
        max_attempts=30
        attempt=1
        
        while [ $attempt -le $max_attempts ]; do
            if curl -s "$url" > /dev/null 2>&1; then
                print_success "$name is ready"
                break
            fi
            
            if [ $attempt -eq $max_attempts ]; then
                print_warning "$name is not responding after $max_attempts attempts"
                break
            fi
            
            sleep 2
            attempt=$((attempt + 1))
        done
    done
}

# Display service URLs
display_urls() {
    echo ""
    echo "🎉 Kontour Coin Enhanced Architecture is now running!"
    echo "====================================================="
    echo ""
    echo "📊 Service URLs:"
    echo "  • Enhanced Dashboard:     http://localhost:3000"
    echo "  • API Gateway:           http://localhost:8080"
    echo "  • API Documentation:     http://localhost:8080/api/docs"
    echo "  • Enhanced Dashboard API: http://localhost:8080/api/dashboard/enhanced"
    echo ""
    echo "🔧 Management Interfaces:"
    echo "  • Prometheus:            http://localhost:9090"
    echo "  • Grafana:               http://localhost:3000 (admin/kontour-admin)"
    echo "  • ArangoDB:              http://localhost:8529 (root/kontour-admin)"
    echo "  • Spark Master:          http://localhost:8080"
    echo ""
    echo "🚀 Microservices:"
    echo "  • Integration Service:    http://localhost:8010"
    echo "  • AI Service:            http://localhost:8020"
    echo "  • Real-time Service:     http://localhost:8030"
    echo "  • Big Data Service:      http://localhost:8040"
    echo "  • Neural Network Service: http://localhost:8050"
    echo "  • IoT Processing Service: http://localhost:8060"
    echo "  • Agentic AI Service:    http://localhost:8070"
    echo ""
    echo "📝 Logs:"
    echo "  • View logs: docker-compose logs -f [service-name]"
    echo "  • Stop services: docker-compose down"
    echo "  • Restart services: docker-compose restart"
    echo ""
    echo "🔍 Health Checks:"
    echo "  • All services: curl http://localhost:8080/health"
    echo ""
}

# Main execution
main() {
    echo "Starting Kontour Coin Enhanced Architecture setup..."
    echo ""
    
    check_docker
    check_docker_compose
    check_system_resources
    create_directories
    create_prometheus_config
    create_grafana_config
    pull_images
    start_services
    wait_for_services
    display_urls
    
    print_success "Setup completed successfully!"
    echo ""
    echo "🎯 Next Steps:"
    echo "  1. Open http://localhost:3000 to access the Enhanced Dashboard"
    echo "  2. Explore the API documentation at http://localhost:8080/api/docs"
    echo "  3. Monitor system metrics at http://localhost:9090"
    echo "  4. Check the ENHANCED_ARCHITECTURE_README.md for detailed documentation"
    echo ""
}

# Run main function
main "$@"
