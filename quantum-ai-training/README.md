# Quantum-Enhanced AI Training Pipeline

This project demonstrates a complete, end-to-end example of connecting an AGI Orchestrator to a "QuantumBot AI Assistant" for hybrid classical–quantum model training.

## Components

1. **QuantumBotClient**: A Python client for submitting and polling quantum training jobs
2. **Quantum Trainer Service**: A FastAPI service that uses Qiskit to train quantum models
3. **AGI Orchestrator**: A FastAPI service that coordinates the quantum training process
4. **Frontend**: A simple HTML/JS interface to submit training jobs and view results

## Setup

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Configure the system:
   - Edit `config.yaml` with your QuantumBot API credentials
   - Or set environment variables:
     ```bash
     export QUANTUMBOT_API_URL="https://quantumbot.example.com/api"
     export QUANTUMBOT_API_KEY="your-api-key"
     ```

## Running the System

1. Start the Quantum Trainer service:
   ```bash
   uvicorn quantum_trainer:app --host 0.0.0.0 --port 8001 --reload
   ```

2. Start the AGI Orchestrator:
   ```bash
   uvicorn agi_orchestrator:app --host 0.0.0.0 --port 8000 --reload
   ```

3. Open the frontend:
   - Open `frontend/index.html` in your browser
   - Or serve it with a simple HTTP server:
     ```bash
     python -m http.server 8080 --directory frontend
     ```

## API Usage

### Submit a Quantum Training Job

```python
import requests

# Submit a new quantum training job
response = requests.post(
    "http://localhost:8000/train/quantum",
    json={
        "model_name": "quantum-xor",
        "model_spec": {
            "n_qubits": 2,
            "layers": 3
        },
        "training_data": {
            "X": [[0, 0], [0, 1], [1, 0], [1, 1]],
            "y": [0, 1, 1, 0]
        }
    }
)

job_id = response.json()["job_id"]
print(f"Job submitted with ID: {job_id}")

# Check job status
status_response = requests.get(f"http://localhost:8000/train/quantum/{job_id}")
print(status_response.json())
```

## Example Training Data

The system is designed to work with binary classification problems. Here's an example of training data for an XOR problem:

```json
{
  "X": [[0, 0], [0, 1], [1, 0], [1, 1]],
  "y": [0, 1, 1, 0]
}
```

## Architecture

```
┌─────────────┐     ┌─────────────────┐     ┌───────────────┐
│   Frontend  │────▶│ AGI Orchestrator │────▶│ QuantumBot   │
│  (Browser)  │◀────│   (FastAPI)      │◀────│    Client    │
└─────────────┘     └─────────────────┘     └───────┬───────┘
                                                   │
                                                   ▼
                                            ┌───────────────┐
                                            │Quantum Trainer│
                                            │   (Qiskit)    │
                                            └───────────────┘
```

## Notes

- This is a demonstration system and not intended for production use
- In a production environment, you would want to:
  - Add authentication and security measures
  - Use a database for job storage instead of in-memory dictionaries
  - Implement proper error handling and logging
  - Add more sophisticated quantum circuits and training methods