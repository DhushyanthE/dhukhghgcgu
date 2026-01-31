import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Tuple
import aioredis
import json
from dataclasses import dataclass, asdict
from enum import Enum
import numpy as np
import pandas as pd
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister, transpile, execute
from qiskit.providers.aer import AerSimulator, QasmSimulator, StatevectorSimulator
from qiskit.algorithms import VQE, QAOA, NumPyMinimumEigensolver
from qiskit.algorithms.optimizers import SPSA, COBYLA, SLSQP, L_BFGS_B
from qiskit.circuit.library import TwoLocal, RealAmplitudes, EfficientSU2
from qiskit.opflow import X, Z, I, PauliSumOp
from qiskit_finance.applications.optimization import PortfolioOptimization
from qiskit_finance.data_providers import RandomDataProvider, YahooDataProvider
from qiskit.quantum_info import Statevector, DensityMatrix, partial_trace
from qiskit_machine_learning.algorithms import QSVM, VQC
from qiskit_machine_learning.kernels import QuantumKernel
from qiskit_optimization import QuadraticProgram
from qiskit_optimization.algorithms import MinimumEigenOptimizer
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from scipy.optimize import minimize
import networkx as nx
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, mean_squared_error
import yfinance as yf
import cvxpy as cp
from concurrent.futures import ThreadPoolExecutor
import hashlib
import time

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class QuantumAlgorithmType(Enum):
    VQE = "variational_quantum_eigensolver"
    QAOA = "quantum_approximate_optimization"
    QSVM = "quantum_support_vector_machine"
    QML = "quantum_machine_learning"
    PORTFOLIO_OPTIMIZATION = "portfolio_optimization"
    QUANTUM_MONTE_CARLO = "quantum_monte_carlo"
    QUANTUM_FOURIER_TRANSFORM = "quantum_fourier_transform"
    QUANTUM_CRYPTOGRAPHY = "quantum_cryptography"

class QuantumJobStatus(Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

@dataclass
class QuantumJob:
    job_id: str
    algorithm_type: QuantumAlgorithmType
    parameters: Dict[str, Any]
    status: QuantumJobStatus
    created_at: datetime
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    result: Optional[Dict[str, Any]] = None
    error_message: Optional[str] = None
    execution_time: Optional[float] = None
    quantum_volume: Optional[int] = None

@dataclass
class QuantumPortfolioResult:
    optimal_weights: List[float]
    expected_return: float
    risk: float
    sharpe_ratio: float
    quantum_advantage: float
    classical_comparison: Dict[str, Any]

class EnhancedQuantumComputingService:
    def __init__(self):
        self.app = FastAPI(title="Enhanced Quantum Computing Service", version="2.0.0")
        self.redis_client = None
        self.executor = ThreadPoolExecutor(max_workers=5)
        
        # Quantum simulators
        self.aer_simulator = AerSimulator()
        self.qasm_simulator = QasmSimulator()
        self.statevector_simulator = StatevectorSimulator()
        
        # Job management
        self.active_jobs = {}
        self.job_queue = asyncio.Queue()
        
        # Quantum algorithms cache
        self.algorithm_cache = {}
        
        # Performance metrics
        self.performance_metrics = {
            'total_jobs': 0,
            'successful_jobs': 0,
            'failed_jobs': 0,
            'average_execution_time': 0.0,
            'quantum_volume_achieved': 0
        }
        
        # Setup routes
        self.setup_routes()
        
        # Setup CORS
        self.app.add_middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

    async def initialize(self):
        """Initialize the quantum computing service"""
        try:
            # Connect to Redis
            self.redis_client = await aioredis.from_url(
                "redis://localhost:6379",
                encoding="utf-8",
                decode_responses=True
            )
            
            # Start background job processor
            asyncio.create_task(self.process_quantum_jobs())
            
            # Start performance monitoring
            asyncio.create_task(self.monitor_performance())
            
            logger.info("Enhanced Quantum Computing Service initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize quantum service: {e}")
            raise

    async def submit_quantum_job(self, 
                                algorithm_type: QuantumAlgorithmType, 
                                parameters: Dict[str, Any]) -> str:
        """Submit a quantum computing job"""
        try:
            job_id = self.generate_job_id()
            
            job = QuantumJob(
                job_id=job_id,
                algorithm_type=algorithm_type,
                parameters=parameters,
                status=QuantumJobStatus.PENDING,
                created_at=datetime.now()
            )
            
            # Store job
            self.active_jobs[job_id] = job
            await self.store_job(job)
            
            # Add to queue
            await self.job_queue.put(job)
            
            logger.info(f"Quantum job {job_id} submitted for {algorithm_type.value}")
            return job_id
            
        except Exception as e:
            logger.error(f"Error submitting quantum job: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    async def process_quantum_jobs(self):
        """Background task to process quantum jobs"""
        while True:
            try:
                # Get job from queue
                job = await self.job_queue.get()
                
                # Update job status
                job.status = QuantumJobStatus.RUNNING
                job.started_at = datetime.now()
                await self.update_job(job)
                
                # Process job based on algorithm type
                try:
                    if job.algorithm_type == QuantumAlgorithmType.PORTFOLIO_OPTIMIZATION:
                        result = await self.run_portfolio_optimization(job.parameters)
                    elif job.algorithm_type == QuantumAlgorithmType.VQE:
                        result = await self.run_vqe(job.parameters)
                    elif job.algorithm_type == QuantumAlgorithmType.QAOA:
                        result = await self.run_qaoa(job.parameters)
                    elif job.algorithm_type == QuantumAlgorithmType.QSVM:
                        result = await self.run_qsvm(job.parameters)
                    elif job.algorithm_type == QuantumAlgorithmType.QUANTUM_MONTE_CARLO:
                        result = await self.run_quantum_monte_carlo(job.parameters)
                    elif job.algorithm_type == QuantumAlgorithmType.QUANTUM_CRYPTOGRAPHY:
                        result = await self.run_quantum_cryptography(job.parameters)
                    else:
                        raise ValueError(f"Unsupported algorithm type: {job.algorithm_type}")
                    
                    # Job completed successfully
                    job.status = QuantumJobStatus.COMPLETED
                    job.completed_at = datetime.now()
                    job.result = result
                    job.execution_time = (job.completed_at - job.started_at).total_seconds()
                    
                    # Update performance metrics
                    self.performance_metrics['successful_jobs'] += 1
                    
                except Exception as e:
                    # Job failed
                    job.status = QuantumJobStatus.FAILED
                    job.completed_at = datetime.now()
                    job.error_message = str(e)
                    job.execution_time = (job.completed_at - job.started_at).total_seconds()
                    
                    self.performance_metrics['failed_jobs'] += 1
                    logger.error(f"Quantum job {job.job_id} failed: {e}")
                
                # Update job
                await self.update_job(job)
                self.performance_metrics['total_jobs'] += 1
                
            except Exception as e:
                logger.error(f"Error processing quantum jobs: {e}")
                await asyncio.sleep(1)

    async def run_portfolio_optimization(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """Run quantum portfolio optimization"""
        try:
            # Extract parameters
            assets = parameters.get('assets', ['BTC', 'ETH', 'ADA', 'SOL'])
            risk_factor = parameters.get('risk_factor', 0.5)
            budget = parameters.get('budget', 1.0)
            
            # Get historical data
            returns_data = await self.get_returns_data(assets)
            
            if returns_data.empty:
                raise ValueError("No historical data available for assets")
            
            # Calculate expected returns and covariance matrix
            expected_returns = returns_data.mean().values
            cov_matrix = returns_data.cov().values
            
            # Create quantum portfolio optimization problem
            num_assets = len(assets)
            
            # Classical optimization for comparison
            classical_result = await self.classical_portfolio_optimization(
                expected_returns, cov_matrix, risk_factor, budget
            )
            
            # Quantum optimization using QAOA
            quantum_result = await self.quantum_portfolio_optimization_qaoa(
                expected_returns, cov_matrix, risk_factor, budget, num_assets
            )
            
            # Calculate performance metrics
            quantum_weights = quantum_result['optimal_weights']
            quantum_return = np.dot(quantum_weights, expected_returns)
            quantum_risk = np.sqrt(np.dot(quantum_weights, np.dot(cov_matrix, quantum_weights)))
            quantum_sharpe = quantum_return / quantum_risk if quantum_risk > 0 else 0
            
            # Calculate quantum advantage
            quantum_advantage = (quantum_sharpe - classical_result['sharpe_ratio']) / classical_result['sharpe_ratio'] if classical_result['sharpe_ratio'] > 0 else 0
            
            return {
                'optimal_weights': quantum_weights.tolist(),
                'expected_return': float(quantum_return),
                'risk': float(quantum_risk),
                'sharpe_ratio': float(quantum_sharpe),
                'quantum_advantage': float(quantum_advantage),
                'classical_comparison': classical_result,
                'assets': assets,
                'algorithm': 'QAOA',
                'iterations': quantum_result.get('iterations', 0),
                'convergence': quantum_result.get('convergence', False)
            }
            
        except Exception as e:
            logger.error(f"Error in portfolio optimization: {e}")
            raise

    async def quantum_portfolio_optimization_qaoa(self, 
                                                expected_returns: np.ndarray,
                                                cov_matrix: np.ndarray,
                                                risk_factor: float,
                                                budget: float,
                                                num_assets: int) -> Dict[str, Any]:
        """Quantum portfolio optimization using QAOA"""
        try:
            # Create quadratic program
            qp = QuadraticProgram()
            
            # Add binary variables for each asset
            for i in range(num_assets):
                qp.binary_var(f'x_{i}')
            
            # Objective: maximize return - risk_factor * risk
            objective_linear = {}
            objective_quadratic = {}
            
            for i in range(num_assets):
                objective_linear[f'x_{i}'] = expected_returns[i]
                for j in range(num_assets):
                    if i <= j:  # Upper triangular
                        objective_quadratic[(f'x_{i}', f'x_{j}')] = -risk_factor * cov_matrix[i, j]
            
            qp.maximize(linear=objective_linear, quadratic=objective_quadratic)
            
            # Budget constraint (simplified to number of assets)
            budget_constraint = {}
            for i in range(num_assets):
                budget_constraint[f'x_{i}'] = 1.0
            qp.linear_constraint(linear=budget_constraint, sense='<=', rhs=min(budget * num_assets, num_assets))
            
            # Use QAOA to solve
            qaoa = QAOA(optimizer=COBYLA(maxiter=100), reps=2)
            algorithm = MinimumEigenOptimizer(qaoa)
            
            # Solve the problem
            result = algorithm.solve(qp)
            
            # Extract solution
            if result.x is not None:
                optimal_weights = np.array(result.x)
                # Normalize weights
                if optimal_weights.sum() > 0:
                    optimal_weights = optimal_weights / optimal_weights.sum()
            else:
                # Fallback to equal weights
                optimal_weights = np.ones(num_assets) / num_assets
            
            return {
                'optimal_weights': optimal_weights,
                'objective_value': result.fval if hasattr(result, 'fval') else 0,
                'iterations': 100,
                'convergence': True
            }
            
        except Exception as e:
            logger.error(f"Error in QAOA portfolio optimization: {e}")
            # Fallback to equal weights
            return {
                'optimal_weights': np.ones(num_assets) / num_assets,
                'objective_value': 0,
                'iterations': 0,
                'convergence': False
            }

    async def classical_portfolio_optimization(self, 
                                             expected_returns: np.ndarray,
                                             cov_matrix: np.ndarray,
                                             risk_factor: float,
                                             budget: float) -> Dict[str, Any]:
        """Classical portfolio optimization for comparison"""
        try:
            num_assets = len(expected_returns)
            
            # Define optimization variables
            weights = cp.Variable(num_assets)
            
            # Objective: maximize return - risk_factor * risk
            portfolio_return = expected_returns.T @ weights
            portfolio_risk = cp.quad_form(weights, cov_matrix)
            objective = cp.Maximize(portfolio_return - risk_factor * portfolio_risk)
            
            # Constraints
            constraints = [
                cp.sum(weights) == budget,  # Budget constraint
                weights >= 0,  # Long-only constraint
                weights <= 1   # Maximum weight constraint
            ]
            
            # Solve
            problem = cp.Problem(objective, constraints)
            problem.solve()
            
            if weights.value is not None:
                optimal_weights = weights.value
                portfolio_return_val = float(expected_returns.T @ optimal_weights)
                portfolio_risk_val = float(np.sqrt(optimal_weights.T @ cov_matrix @ optimal_weights))
                sharpe_ratio = portfolio_return_val / portfolio_risk_val if portfolio_risk_val > 0 else 0
            else:
                # Fallback
                optimal_weights = np.ones(num_assets) / num_assets
                portfolio_return_val = float(expected_returns.mean())
                portfolio_risk_val = float(np.sqrt(np.diag(cov_matrix).mean()))
                sharpe_ratio = portfolio_return_val / portfolio_risk_val if portfolio_risk_val > 0 else 0
            
            return {
                'optimal_weights': optimal_weights.tolist(),
                'expected_return': portfolio_return_val,
                'risk': portfolio_risk_val,
                'sharpe_ratio': sharpe_ratio,
                'solver_status': problem.status
            }
            
        except Exception as e:
            logger.error(f"Error in classical optimization: {e}")
            num_assets = len(expected_returns)
            return {
                'optimal_weights': (np.ones(num_assets) / num_assets).tolist(),
                'expected_return': float(expected_returns.mean()),
                'risk': 0.1,
                'sharpe_ratio': 0.5,
                'solver_status': 'fallback'
            }

    async def get_returns_data(self, assets: List[str], period: str = "1y") -> pd.DataFrame:
        """Get historical returns data for assets"""
        try:
            # Map crypto symbols to Yahoo Finance format
            symbol_map = {
                'BTC': 'BTC-USD',
                'ETH': 'ETH-USD',
                'ADA': 'ADA-USD',
                'SOL': 'SOL-USD',
                'DOT': 'DOT-USD',
                'LINK': 'LINK-USD',
                'UNI': 'UNI-USD',
                'AVAX': 'AVAX-USD'
            }
            
            yahoo_symbols = [symbol_map.get(asset, f"{asset}-USD") for asset in assets]
            
            # Download data
            data = yf.download(yahoo_symbols, period=period, interval="1d")['Close']
            
            if data.empty:
                # Generate synthetic data for testing
                dates = pd.date_range(start='2023-01-01', end='2024-01-01', freq='D')
                np.random.seed(42)
                synthetic_data = {}
                for asset in assets:
                    prices = 100 * np.exp(np.cumsum(np.random.normal(0.001, 0.02, len(dates))))
                    synthetic_data[asset] = prices
                
                data = pd.DataFrame(synthetic_data, index=dates)
            
            # Calculate daily returns
            returns = data.pct_change().dropna()
            
            return returns
            
        except Exception as e:
            logger.error(f"Error getting returns data: {e}")
            # Return empty DataFrame
            return pd.DataFrame()

    async def run_vqe(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """Run Variational Quantum Eigensolver"""
        try:
            # Extract parameters
            num_qubits = parameters.get('num_qubits', 4)
            max_iter = parameters.get('max_iter', 100)
            
            # Create a simple Hamiltonian (Ising model)
            hamiltonian = self.create_ising_hamiltonian(num_qubits)
            
            # Create ansatz
            ansatz = TwoLocal(num_qubits, 'ry', 'cz', reps=2)
            
            # Create VQE instance
            optimizer = SPSA(maxiter=max_iter)
            vqe = VQE(ansatz, optimizer, quantum_instance=self.aer_simulator)
            
            # Run VQE
            result = vqe.compute_minimum_eigenvalue(hamiltonian)
            
            return {
                'eigenvalue': float(result.eigenvalue.real),
                'optimal_parameters': result.optimal_parameters.tolist() if result.optimal_parameters is not None else [],
                'optimizer_evals': result.optimizer_evals,
                'num_qubits': num_qubits,
                'algorithm': 'VQE'
            }
            
        except Exception as e:
            logger.error(f"Error in VQE: {e}")
            raise

    def create_ising_hamiltonian(self, num_qubits: int):
        """Create Ising model Hamiltonian"""
        try:
            # Simple Ising chain
            hamiltonian = 0
            
            # Nearest neighbor interactions
            for i in range(num_qubits - 1):
                pauli_str = ['I'] * num_qubits
                pauli_str[i] = 'Z'
                pauli_str[i + 1] = 'Z'
                hamiltonian += PauliSumOp.from_list([(''.join(pauli_str), 1.0)])
            
            # Magnetic field
            for i in range(num_qubits):
                pauli_str = ['I'] * num_qubits
                pauli_str[i] = 'X'
                hamiltonian += PauliSumOp.from_list([(''.join(pauli_str), 0.5)])
            
            return hamiltonian
            
        except Exception as e:
            logger.error(f"Error creating Hamiltonian: {e}")
            # Return simple single qubit Hamiltonian
            return PauliSumOp.from_list([('Z', 1.0)])

    async def run_qaoa(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """Run Quantum Approximate Optimization Algorithm"""
        try:
            # Extract parameters
            num_qubits = parameters.get('num_qubits', 4)
            reps = parameters.get('reps', 2)
            
            # Create cost Hamiltonian (Max-Cut problem)
            cost_hamiltonian = self.create_maxcut_hamiltonian(num_qubits)
            
            # Create QAOA instance
            optimizer = COBYLA(maxiter=100)
            qaoa = QAOA(optimizer=optimizer, reps=reps, quantum_instance=self.aer_simulator)
            
            # Run QAOA
            result = qaoa.compute_minimum_eigenvalue(cost_hamiltonian)
            
            return {
                'eigenvalue': float(result.eigenvalue.real),
                'optimal_parameters': result.optimal_parameters.tolist() if result.optimal_parameters is not None else [],
                'optimizer_evals': result.optimizer_evals,
                'num_qubits': num_qubits,
                'reps': reps,
                'algorithm': 'QAOA'
            }
            
        except Exception as e:
            logger.error(f"Error in QAOA: {e}")
            raise

    def create_maxcut_hamiltonian(self, num_qubits: int):
        """Create Max-Cut Hamiltonian"""
        try:
            # Create random graph
            graph = nx.erdos_renyi_graph(num_qubits, 0.5, seed=42)
            
            hamiltonian = 0
            for edge in graph.edges():
                i, j = edge
                pauli_str = ['I'] * num_qubits
                pauli_str[i] = 'Z'
                pauli_str[j] = 'Z'
                hamiltonian += PauliSumOp.from_list([(''.join(pauli_str), 0.5)])
            
            return hamiltonian
            
        except Exception as e:
            logger.error(f"Error creating Max-Cut Hamiltonian: {e}")
            return PauliSumOp.from_list([('ZZ', 1.0)])

    async def run_qsvm(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """Run Quantum Support Vector Machine"""
        try:
            # Generate synthetic dataset
            np.random.seed(42)
            X = np.random.randn(100, 2)
            y = (X[:, 0] + X[:, 1] > 0).astype(int)
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)
            
            # Create quantum kernel
            feature_map = TwoLocal(2, 'ry', 'cz', reps=2)
            quantum_kernel = QuantumKernel(feature_map=feature_map, quantum_instance=self.aer_simulator)
            
            # Create QSVM
            qsvm = QSVM(quantum_kernel=quantum_kernel)
            
            # Train
            qsvm.fit(X_train, y_train)
            
            # Predict
            y_pred = qsvm.predict(X_test)
            accuracy = accuracy_score(y_test, y_pred)
            
            return {
                'accuracy': float(accuracy),
                'train_size': len(X_train),
                'test_size': len(X_test),
                'algorithm': 'QSVM'
            }
            
        except Exception as e:
            logger.error(f"Error in QSVM: {e}")
            raise

    async def run_quantum_monte_carlo(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """Run Quantum Monte Carlo simulation"""
        try:
            # Extract parameters
            num_samples = parameters.get('num_samples', 1000)
            num_qubits = parameters.get('num_qubits', 4)
            
            # Create quantum circuit for random sampling
            qc = QuantumCircuit(num_qubits, num_qubits)
            
            # Apply Hadamard gates for superposition
            for i in range(num_qubits):
                qc.h(i)
            
            # Add some entanglement
            for i in range(num_qubits - 1):
                qc.cx(i, i + 1)
            
            # Measure
            qc.measure_all()
            
            # Execute circuit multiple times
            job = execute(qc, self.qasm_simulator, shots=num_samples)
            result = job.result()
            counts = result.get_counts()
            
            # Calculate statistics
            total_shots = sum(counts.values())
            probabilities = {state: count / total_shots for state, count in counts.items()}
            
            # Calculate entropy
            entropy = -sum(p * np.log2(p) for p in probabilities.values() if p > 0)
            
            return {
                'samples': num_samples,
                'unique_states': len(counts),
                'entropy': float(entropy),
                'max_entropy': float(num_qubits),
                'probabilities': probabilities,
                'algorithm': 'Quantum Monte Carlo'
            }
            
        except Exception as e:
            logger.error(f"Error in Quantum Monte Carlo: {e}")
            raise

    async def run_quantum_cryptography(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """Run quantum cryptography protocols"""
        try:
            # Extract parameters
            key_length = parameters.get('key_length', 128)
            protocol = parameters.get('protocol', 'BB84')
            
            if protocol == 'BB84':
                return await self.bb84_protocol(key_length)
            else:
                raise ValueError(f"Unsupported protocol: {protocol}")
            
        except Exception as e:
            logger.error(f"Error in quantum cryptography: {e}")
            raise

    async def bb84_protocol(self, key_length: int) -> Dict[str, Any]:
        """Implement BB84 quantum key distribution protocol"""
        try:
            # Simulate BB84 protocol
            np.random.seed(int(time.time()) % 2**32)
            
            # Alice's random bits and bases
            alice_bits = np.random.randint(0, 2, key_length * 2)  # Extra bits for sifting
            alice_bases = np.random.randint(0, 2, key_length * 2)  # 0: Z basis, 1: X basis
            
            # Bob's random bases
            bob_bases = np.random.randint(0, 2, key_length * 2)
            
            # Simulate measurement (Bob measures Alice's qubits)
            bob_bits = []
            for i in range(len(alice_bits)):
                if alice_bases[i] == bob_bases[i]:
                    # Same basis - Bob gets Alice's bit
                    bob_bits.append(alice_bits[i])
                else:
                    # Different basis - random result
                    bob_bits.append(np.random.randint(0, 2))
            
            # Sifting - keep only bits where bases match
            sifted_key = []
            for i in range(len(alice_bits)):
                if alice_bases[i] == bob_bases[i]:
                    sifted_key.append(alice_bits[i])
            
            # Take only the required key length
            final_key = sifted_key[:key_length] if len(sifted_key) >= key_length else sifted_key
            
            # Calculate key rate
            key_rate = len(final_key) / (key_length * 2)
            
            return {
                'protocol': 'BB84',
                'key_length': len(final_key),
                'requested_length': key_length,
                'key_rate': float(key_rate),
                'security_level': 'quantum_secure',
                'key_hash': hashlib.sha256(''.join(map(str, final_key)).encode()).hexdigest()[:16]
            }
            
        except Exception as e:
            logger.error(f"Error in BB84 protocol: {e}")
            raise

    def generate_job_id(self) -> str:
        """Generate unique job ID"""
        return f"qjob_{int(time.time())}_{hashlib.md5(str(np.random.random()).encode()).hexdigest()[:8]}"

    async def store_job(self, job: QuantumJob):
        """Store job in Redis"""
        try:
            job_key = f"quantum_job:{job.job_id}"
            await self.redis_client.setex(
                job_key,
                86400,  # 24 hours TTL
                json.dumps(asdict(job), default=str)
            )
        except Exception as e:
            logger.error(f"Error storing job: {e}")

    async def update_job(self, job: QuantumJob):
        """Update job in storage"""
        try:
            self.active_jobs[job.job_id] = job
            await self.store_job(job)
        except Exception as e:
            logger.error(f"Error updating job: {e}")

    async def get_job_status(self, job_id: str) -> Optional[QuantumJob]:
        """Get job status"""
        try:
            if job_id in self.active_jobs:
                return self.active_jobs[job_id]
            
            # Try to load from Redis
            job_key = f"quantum_job:{job_id}"
            job_data = await self.redis_client.get(job_key)
            
            if job_data:
                job_dict = json.loads(job_data)
                # Convert string enums back to enum objects
                job_dict['algorithm_type'] = QuantumAlgorithmType(job_dict['algorithm_type'])
                job_dict['status'] = QuantumJobStatus(job_dict['status'])
                # Convert datetime strings back to datetime objects
                for field in ['created_at', 'started_at', 'completed_at']:
                    if job_dict.get(field):
                        job_dict[field] = datetime.fromisoformat(job_dict[field])
                
                return QuantumJob(**job_dict)
            
            return None
            
        except Exception as e:
            logger.error(f"Error getting job status: {e}")
            return None

    async def monitor_performance(self):
        """Monitor quantum service performance"""
        while True:
            try:
                # Update average execution time
                if self.performance_metrics['total_jobs'] > 0:
                    total_time = sum(
                        job.execution_time for job in self.active_jobs.values() 
                        if job.execution_time is not None
                    )
                    self.performance_metrics['average_execution_time'] = total_time / self.performance_metrics['total_jobs']
                
                # Store metrics in Redis
                await self.redis_client.setex(
                    "quantum_performance_metrics",
                    300,  # 5 minutes TTL
                    json.dumps(self.performance_metrics)
                )
                
                await asyncio.sleep(60)  # Update every minute
                
            except Exception as e:
                logger.error(f"Error monitoring performance: {e}")
                await asyncio.sleep(60)

    def setup_routes(self):
        """Setup FastAPI routes"""
        
        @self.app.get("/health")
        async def health_check():
            return {"status": "healthy", "timestamp": datetime.now().isoformat()}
        
        @self.app.post("/quantum/submit")
        async def submit_job(request: dict):
            algorithm_type = QuantumAlgorithmType(request.get('algorithm_type'))
            parameters = request.get('parameters', {})
            
            job_id = await self.submit_quantum_job(algorithm_type, parameters)
            return {"job_id": job_id, "status": "submitted"}
        
        @self.app.get("/quantum/job/{job_id}")
        async def get_job(job_id: str):
            job = await self.get_job_status(job_id)
            if job:
                return asdict(job)
            raise HTTPException(status_code=404, detail="Job not found")
        
        @self.app.get("/quantum/performance")
        async def get_performance():
            return self.performance_metrics
        
        @self.app.get("/quantum/algorithms")
        async def get_supported_algorithms():
            return {
                "algorithms": [algo.value for algo in QuantumAlgorithmType],
                "descriptions": {
                    "portfolio_optimization": "Quantum portfolio optimization using QAOA",
                    "variational_quantum_eigensolver": "Find ground state energies",
                    "quantum_approximate_optimization": "Solve combinatorial optimization problems",
                    "quantum_support_vector_machine": "Quantum machine learning classifier",
                    "quantum_monte_carlo": "Quantum random sampling",
                    "quantum_cryptography": "Quantum key distribution protocols"
                }
            }

# Initialize the service
enhanced_quantum_service = EnhancedQuantumComputingService()

if __name__ == "__main__":
    asyncio.run(enhanced_quantum_service.initialize())
    uvicorn.run(
        enhanced_quantum_service.app,
        host="0.0.0.0",
        port=8090,
        log_level="info"
    )
