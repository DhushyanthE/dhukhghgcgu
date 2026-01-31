#!/bin/bash

echo "Starting AGI Orchestrator for Genomics + Blockchain + Quantum Stack"
echo

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Python is not installed or not in PATH"
    echo "Please install Python 3.8 or higher"
    exit 1
fi

# Check if requirements are installed
if ! python3 -c "import fastapi" &> /dev/null; then
    echo "Installing dependencies..."
    pip install -r requirements.txt
fi

# Start the FastAPI server
echo "Starting AGI Orchestrator service..."
uvicorn agi_orchestrator:app --host 0.0.0.0 --port 8000 --reload

echo "AGI Orchestrator stopped"#!/bin/bash

echo "Starting AGI Orchestrator for Genomics + Blockchain + Quantum Stack"
echo

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Python is not installed or not in PATH"
    echo "Please install Python 3.8 or higher"
    exit 1
fi

# Check if requirements are installed
if ! python3 -c "import fastapi" &> /dev/null; then
    echo "Installing dependencies..."
    pip install -r requirements.txt
fi

# Start the FastAPI server
echo "Starting AGI Orchestrator service..."
uvicorn agi_orchestrator:app --host 0.0.0.0 --port 8000 --reload

echo "AGI Orchestrator stopped"