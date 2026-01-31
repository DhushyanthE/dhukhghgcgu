from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import qiskit
import numpy as np
import time
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class CircuitOptimizationRequest(BaseModel):
    circuit: dict
    technique: str = "transpile"
    model_id: str = None
    learning_rate: float = 0.001
    epochs: int = 100

class CircuitGenerationRequest(BaseModel):
    num_qubits: int
    complexity: int

class QuantumCircuitOptimizer:
    def __init__(self):
        logger.info("Initializing Quantum Circuit Optimizer")
        
        # Available deep learning models
        self.available_models = {
            'rl-qopt-1': {
                'name': 'RL Quantum Optimizer',
                'type': 'reinforcement',
                'parameters': {
                    'learning_rate': 0.001,
                    'batch_size': 32,
                    'hidden_layers': [128, 64],
                    'activation': 'relu'
                }
            },
            'qnn-optimizer': {
                'name': 'Quantum Neural Network',
                'type': 'hybrid',
                'parameters': {
                    'quantum_layers': 2,
                    'classical_layers': 3,
                    'qubits': 4,
                    'measurement_basis': 'z'
                }
            }
        }
    
    def optimize_circuit(self, circuit, technique="transpile", model_id=None, 
                         learning_rate=0.001, epochs=100):
        """
        Optimize a quantum circuit using various techniques
        """
        logger.info(f"Optimizing circuit with technique: {technique}")
        
        # Check if this is a deep learning optimization
        if technique.startswith('deep-learning'):
            if not model_id or model_id not in self.available_models:
                model_id = 'rl-qopt-1'  # Default model
                
            # Apply deep learning optimization
            optimized_circuit, metrics = self._optimize_with_deep_learning(
                circuit, model_id, learning_rate, epochs
            )
            
            return {
                "original_circuit": circuit,
                "optimized_circuit": optimized_circuit,
                "metrics": metrics,
                "model_used": model_id
            }
        
        # Apply standard Qiskit optimization
        qiskit_circuit = self._dict_to_qiskit_circuit(circuit)
        optimized_circuit = self._optimize_with_qiskit(qiskit_circuit, technique)
        
        return {
            "original_circuit": circuit,
            "optimized_circuit": self._qiskit_circuit_to_dict(optimized_circuit),
            "metrics": {
                "gate_count_before": self._count_gates(qiskit_circuit),
                "gate_count_after": self._count_gates(optimized_circuit),
                "depth_before": qiskit_circuit.depth(),
                "depth_after": optimized_circuit.depth()
            }
        }

# Initialize FastAPI app
app = FastAPI(title="Quantum Circuit Optimizer API")
circuit_optimizer = QuantumCircuitOptimizer()

@app.post("/optimize_circuit")
async def optimize_circuit(request: CircuitOptimizationRequest):
    try:
        result = circuit_optimizer.optimize_circuit(
            request.circuit,
            request.technique,
            request.model_id,
            request.learning_rate,
            request.epochs
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate_circuit")
async def generate_circuit(request: CircuitGenerationRequest):
    try:
        circuit = circuit_optimizer.generate_random_circuit(
            request.num_qubits,
            request.complexity
        )
        return {"circuit": circuit}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
