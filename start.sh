#!/bin/bash
echo "Starting Kontour Coin Platform..."

echo ""
echo "Starting Quantum Service..."
cd services/quantum-service && npm install && npm run dev &

echo ""
echo "Starting Quantum Widget..."
cd frontend/quantum-widget && npm install && npm start &

echo ""
echo "Services are starting up. Please wait..."
echo "Quantum Service will be available at: http://localhost:6000"
echo "Quantum Widget will be available at: http://localhost:3000"#!/bin/bash
echo "Starting Kontour Coin Platform..."

echo ""
echo "Starting Quantum Service..."
cd services/quantum-service && npm install && npm run dev &

echo ""
echo "Starting Quantum Widget..."
cd frontend/quantum-widget && npm install && npm start &

echo ""
echo "Services are starting up. Please wait..."
echo "Quantum Service will be available at: http://localhost:6000"
echo "Quantum Widget will be available at: http://localhost:3000"#!/bin/bash
echo "Starting Kontour Coin Platform..."

echo ""
echo "Starting Quantum Service..."
cd services/quantum-service && npm install && npm run dev &

echo ""
echo "Starting Quantum Widget..."
cd frontend/quantum-widget && npm install && npm start &

echo ""
echo "Services are starting up. Please wait..."
echo "Quantum Service will be available at: http://localhost:6000"
echo "Quantum Widget will be available at: http://localhost:3000"