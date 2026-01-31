python start_services.py
pip install -r requirements.txt
# quantum_trainer.py
from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
from qiskit import QuantumCircuit, Aer, execute
from qiskit.algorithms.optimizers import COBYLA
import numpy as np
import uuid
import time
from typing import Dict, List, Optional

app = FastAPI(title="Quantum Trainer")

# In-memory job storage (replace with database in production)
jobs = {}

class TrainingRequest(BaseModel):
    model_spec: dict        # e.g., {"n_qubits":2, "layers":3}
    training_data: dict     # {"X": [[...],[...]], "y": [0,1,...]}

class TrainingResponse(BaseModel):
    job_id: str

class JobStatus(BaseModel):
    status: str             # "pending", "running", "completed", "failed"
    result: Optional[dict] = None
    error: Optional[str] = None

class TrainingResult(BaseModel):
    params: List[float]     # trained circuit parameters
    loss_history: List[float]  # loss per iteration
    accuracy: float

def build_pqc(n_qubits, layers, params):
    """Build a parameterized quantum circuit"""
    qc = QuantumCircuit(n_qubits)
    idx = 0
    for _ in range(layers):
        for q in range(n_qubits):
            qc.ry(params[idx], q)
            idx += 1
        for q in range(n_qubits-1):
            qc.cz(q, q+1)
    return qc

def pqc_forward(params, X, n_qubits, layers):
    """Runs circuit on Aer simulator, returns expectation values as features"""
    qc = build_pqc(n_qubits, layers, params)
    
    # Add measurement to the circuit
    qc.measure_all()
    
    # Run on simulator
    backend = Aer.get_backend('qasm_simulator')
    job = execute(qc, backend, shots=1024)
    counts = job.result().get_counts()
    
    # Simple feature: probability of measuring |0...0>
    prob_zero = counts.get('0' * n_qubits, 0) / 1024
    return prob_zero

def compute_loss(params, X, y, n_qubits, layers):
    """Mean squared error loss function"""
    y_pred = np.array([pqc_forward(params, x, n_qubits, layers) for x in X])
    return np.mean((y_pred - y) ** 2)

def compute_accuracy(params, X, y, n_qubits, layers, threshold=0.5):
    """Binary classification accuracy"""
    y_pred = np.array([pqc_forward(params, x, n_qubits, layers) for x in X])
    y_pred_binary = (y_pred > threshold).astype(int)
    return np.mean(y_pred_binary == y)

async def run_training(job_id: str, request: TrainingRequest):
    """Background task to run the quantum training"""
    try:
        # Update job status
        jobs[job_id]["status"] = "running"
        
        # Extract data
        X = np.array(request.training_data["X"])
        y = np.array(request.training_data["y"])
        n_qubits = request.model_spec["n_qubits"]
        layers = request.model_spec["layers"]
        
        # Initialize parameters randomly
        num_params = n_qubits * layers
        initial_params = np.random.random(num_params) * 2 * np.pi
        
        # Track loss history
        loss_history = []
        
        # Define callback to track loss
        def callback(params):
            loss = compute_loss(params, X, y, n_qubits, layers)
            loss_history.append(float(loss))
            return loss
        
        # Run optimization
        optimizer = COBYLA(maxiter=100)
        result = optimizer.minimize(
            fun=callback,
            x0=initial_params
        )
        
        # Compute final accuracy
        final_accuracy = compute_accuracy(result.x, X, y, n_qubits, layers)
        
        # Update job with results
        jobs[job_id]["status"] = "completed"
        jobs[job_id]["result"] = {
            "params": result.x.tolist(),
            "loss_history": loss_history,
            "accuracy": float(final_accuracy)
        }
    except Exception as e:
        # Update job with error
        jobs[job_id]["status"] = "failed"
        jobs[job_id]["error"] = str(e)

@app.post("/train", response_model=TrainingResponse)
async def train(request: TrainingRequest, background_tasks: BackgroundTasks):
    """Submit a new quantum training job"""
    job_id = str(uuid.uuid4())
    jobs[job_id] = {"status": "pending"}
    
    # Start training in background
    background_tasks.add_task(run_training, job_id, request)
    
    return {"job_id": job_id}

@app.get("/train/{job_id}/status", response_model=JobStatus)
async def get_job_status(job_id: str):
    """Get the status of a training job"""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    
    return jobs[job_id]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)