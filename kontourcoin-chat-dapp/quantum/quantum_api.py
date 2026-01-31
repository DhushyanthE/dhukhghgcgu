"""
Enhanced Quantum API Service for Kontour Platform

Provides:
1. Quantum Random Number Generation (QRNG)
2. Quantum Safety Classification (QSC)
3. Quantum Computing tasks
4. Health monitoring
"""
import os
import json
import time
import uuid
import logging
from typing import Dict, Any, Optional, List
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from qiskit import QuantumCircuit, Aer, execute
from qiskit.visualization import plot_histogram

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("quantum-api")

# Initialize Flask
app = Flask(__name__)
CORS(app)

# Load toxic keywords for safety classification
with open(os.path.join(os.path.dirname(__file__), "toxic_keywords.json"), "r") as f:
    TOXIC_KEYWORDS = json.load(f)

# In-memory job storage
quantum_jobs = {}

def _preprocess_text(text: str) -> List[float]:
    """Convert text to quantum circuit features"""
    # Simple feature extraction - in production this would be more sophisticated
    features = []
    # Length feature
    features.append(min(len(text) / 1000, 1.0))
    # Keyword density
    keyword_count = sum(1 for keyword in TOXIC_KEYWORDS if keyword in text.lower())
    features.append(min(keyword_count / 10, 1.0))
    # Add more features as needed
    
    # Pad to 8 features
    while len(features) < 8:
        features.append(0.0)
    
    return features

def _build_safety_circuit(features: List[float]) -> QuantumCircuit:
    """Build quantum circuit for safety classification"""
    # Create a circuit with 8 qubits and 1 classical bit
    qc = QuantumCircuit(8, 1)
    
    # Encode features into rotation angles
    for i, feature in enumerate(features):
        qc.rx(feature * np.pi, i)
    
    # Add entanglement
    for i in range(7):
        qc.cx(i, i+1)
    
    # Add final rotation and measurement
    qc.h(0)
    qc.measure(0, 0)
    
    return qc

def _estimate_computation_time(algorithm: str, parameters: Dict, credits: int) -> float:
    """Estimate computation time in seconds"""
    # Base times for different algorithms
    base_times = {
        "qft": 10,
        "grover": 30,
        "shor": 120,
        "vqe": 60,
        "qaoa": 45,
        "default": 20
    }
    
    # Get base time for algorithm or use default
    base_time = base_times.get(algorithm.lower(), base_times["default"])
    
    # Adjust based on parameters and credits
    param_complexity = len(parameters) * 0.5
    credit_factor = max(1, credits) * 0.8
    
    return base_time + param_complexity - credit_factor

@app.route('/api/status', methods=['GET'])
def status():
    """Get quantum service status"""
    return jsonify({
        "status": "operational",
        "qrng_available": True,
        "qsc_available": True,
        "compute_available": True,
        "version": "1.0.0",
        "timestamp": time.time()
    })

@app.route('/api/qrng/seed', methods=['GET'])
def get_quantum_seed():
    """
    Generate a quantum random seed
    
    Query parameters:
    - bits: Number of bits (default: 32)
    - format: Output format (hex, binary, decimal) (default: hex)
    """
    bits = int(request.args.get('bits', 32))
    output_format = request.args.get('format', 'hex')
    
    # Cap bits at 1024 for performance
    bits = min(bits, 1024)
    
    # Create quantum circuit
    num_qubits = bits
    qc = QuantumCircuit(num_qubits, num_qubits)
    
    # Apply Hadamard gates to all qubits
    qc.h(range(num_qubits))
    
    # Measure all qubits
    qc.measure(range(num_qubits), range(num_qubits))
    
    # Execute the circuit
    backend = Aer.get_backend('qasm_simulator')
    job = execute(qc, backend, shots=1)
    result = job.result()
    counts = result.get_counts(qc)
    
    # Get the measurement result
    measurement = list(counts.keys())[0]
    
    # Convert to requested format
    if output_format == 'binary':
        seed = measurement
    elif output_format == 'decimal':
        seed = int(measurement, 2)
    else:  # hex
        seed = hex(int(measurement, 2))[2:]
    
    return jsonify({
        "seed": seed,
        "bits": bits,
        "format": output_format,
        "timestamp": time.time()
    })

@app.route('/api/qsc/classify', methods=['POST'])
def classify_text():
    """
    Classify text using quantum safety classifier
    
    Request body:
    - text: Text to classify
    - threshold: Safety threshold (default: 0.6)
    """
    data = request.json
    text = data.get('text', '')
    threshold = float(data.get('threshold', 0.6))
    
    if not text:
        return jsonify({"error": "No text provided"}), 400
    
    # Preprocess the text
    features = _preprocess_text(text)
    
    # Build quantum circuit
    qc = _build_safety_circuit(features)
    
    # Execute the circuit
    backend = Aer.get_backend('qasm_simulator')
    job = execute(qc, backend, shots=1024)
    result = job.result()
    counts = result.get_counts(qc)
    
    # Calculate probability of unsafe content
    prob_unsafe = counts.get('1', 0) / 1024
    
    # Basic keyword check as a fallback
    keyword_detected = any(keyword in text.lower() for keyword in TOXIC_KEYWORDS)
    
    # Combine quantum classification with keyword check
    is_unsafe = prob_unsafe > threshold or keyword_detected
    
    return jsonify({
        "is_safe": not is_unsafe,
        "unsafe_probability": prob_unsafe,
        "keyword_detected": keyword_detected,
        "threshold": threshold,
        "timestamp": time.time()
    })

@app.route('/api/compute', methods=['POST'])
def quantum_compute():
    """
    Submit a quantum computation job
    
    Request body:
    - algorithm: Algorithm name
    - parameters: Algorithm parameters
    - seed: Quantum seed (optional)
    - credits: Quantum credits to use (default: 1)
    """
    data = request.json
    algorithm = data.get('algorithm')
    parameters = data.get('parameters', {})
    seed = data.get('seed')
    credits = int(data.get('credits', 1))
    
    if not algorithm:
        return jsonify({"error": "No algorithm specified"}), 400
    
    # Generate job ID
    job_id = str(uuid.uuid4())
    
    # Estimate completion time based on algorithm and credits
    estimated_time = _estimate_computation_time(algorithm, parameters, credits)
    
    # Store job in memory
    quantum_jobs[job_id] = {
        "algorithm": algorithm,
        "parameters": parameters,
        "seed": seed,
        "credits": credits,
        "status": "queued",
        "submitted_at": time.time(),
        "estimated_completion": time.time() + estimated_time
    }
    
    # Start background processing
    # In a real implementation, this would be handled by a task queue
    # For demo purposes, we'll simulate this with a simple status update
    quantum_jobs[job_id]["status"] = "processing"
    
    return jsonify({
        "job_id": job_id,
        "status": "processing",
        "algorithm": algorithm,
        "estimatedTime": estimated_time,
        "timestamp": time.time()
    })

@app.route('/api/compute/<job_id>', methods=['GET'])
def get_job_status(job_id):
    """Get status of a quantum computation job"""
    if job_id not in quantum_jobs:
        return jsonify({"error": "Job not found"}), 404
    
    job = quantum_jobs[job_id]
    
    # Simulate job completion
    current_time = time.time()
    if job["status"] == "processing" and current_time > job["estimated_completion"]:
        job["status"] = "completed"
        job["completed_at"] = current_time
        job["results"] = _generate_mock_results(job["algorithm"], job["parameters"])
    
    return jsonify({
        "job_id": job_id,
        "status": job["status"],
        "algorithm": job["algorithm"],
        "submitted_at": job["submitted_at"],
        "estimated_completion": job["estimated_completion"],
        "results": job.get("results") if job["status"] == "completed" else None,
        "timestamp": time.time()
    })

def _generate_mock_results(algorithm, parameters):
    """Generate mock results for a completed job"""
    if algorithm.lower() == "qft":
        return {
            "circuit_depth": 42,
            "execution_time": 8.3,
            "fidelity": 0.97,
            "histogram": {"00": 0.25, "01": 0.25, "10": 0.25, "11": 0.25}
        }
    elif algorithm.lower() == "grover":
        return {
            "circuit_depth": 78,
            "execution_time": 12.7,
            "solution_found": True,
            "solution": "101010",
            "probability": 0.92,
            "iterations": parameters.get("iterations", 5)
        }
    else:
        return {
            "circuit_depth": 36,
            "execution_time": 5.2,
            "success_rate": 0.89,
            "notes": "Quantum computation completed successfully"
        }

if __name__ == '__main__':
    # Create toxic_keywords.json if it doesn't exist
    if not os.path.exists(os.path.join(os.path.dirname(__file__), "toxic_keywords.json")):
        with open(os.path.join(os.path.dirname(__file__), "toxic_keywords.json"), "w") as f:
            json.dump(["harmful", "illegal", "malicious", "attack", "exploit"], f)
    
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=5000)
