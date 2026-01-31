# pip install qiskit
import sys
import logging
import requests
from qiskit import QuantumCircuit, Aer, execute
from qiskit.providers.ibmq import IBMQFactory
from dotenv import load_dotenv
import os

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("quantum_utilities.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger("quantum_random")

# Load environment variables
load_dotenv()

def generate_quantum_random(num_bits=8, use_real_quantum=False):
    """
    Generate a random number using quantum circuit
    
    Args:
        num_bits: Number of qubits/bits to use (default: 8)
        use_real_quantum: Whether to use a real quantum computer (default: False)
        
    Returns:
        Integer generated from quantum randomness
    """
    # Try to use remote quantum service if configured
    if use_real_quantum and os.getenv("QUANTUM_API_URL"):
        try:
            response = requests.get(
                f"{os.getenv('QUANTUM_API_URL')}/random?bits={num_bits}",
                headers={"Authorization": f"Bearer {os.getenv('QUANTUM_API_KEY')}"}
            )
            if response.status_code == 200:
                result = response.json()
                logger.info(f"Generated random number from remote quantum service: {result['value']}")
                return result["value"]
            else:
                logger.warning(f"Remote quantum service error: {response.status_code} {response.text}")
        except Exception as e:
            logger.error(f"Failed to use remote quantum service: {e}")
    
    # Try to use IBM Quantum if configured
    if use_real_quantum and os.getenv("IBMQ_TOKEN"):
        try:
            IBMQFactory().enable_account(os.getenv("IBMQ_TOKEN"))
            provider = IBMQFactory().providers()[0]
            backend = provider.get_backend('ibmq_qasm_simulator')  # or a real quantum computer
            
            # Build n-qubit circuit, measure all qubits
            qc = QuantumCircuit(num_bits, num_bits)
            qc.h(range(num_bits))  # Apply Hadamard to all qubits
            qc.measure(range(num_bits), range(num_bits))
            
            # Execute on IBM Quantum
            job = execute(qc, backend, shots=1)
            result = job.result()
            counts = result.get_counts()
            
            # counts is a dict e.g. {'10101100':1}
            bits = next(iter(counts))
            value = int(bits, 2)  # Convert binary string to integer
            
            logger.info(f"Generated random number from IBM Quantum: {value}")
            return value
        
        except Exception as e:
            logger.error(f"Failed to use IBM Quantum: {e}")
    
    # Fallback to local simulator
    logger.info("Using local quantum simulator")
    
    # Build n-qubit circuit, measure all qubits
    qc = QuantumCircuit(num_bits, num_bits)
    qc.h(range(num_bits))  # Apply Hadamard to all qubits
    qc.measure(range(num_bits), range(num_bits))
    
    # Execute on simulator
    backend = Aer.get_backend('qasm_simulator')
    job = execute(qc, backend, shots=1)
    counts = job.result().get_counts()
    
    # counts is a dict e.g. {'10101100':1}
    bits = next(iter(counts))
    return int(bits, 2)  # Convert binary string to integer

def generate_seed(bits=32, use_real_quantum=False):
    """
    Generate a random seed of specified bit length
    
    Args:
        bits: Total bits of entropy needed
        use_real_quantum: Whether to use a real quantum computer
        
    Returns:
        Integer seed suitable for RNG seeding
    """
    # For larger seeds, we need multiple circuit runs
    chunks = (bits + 7) // 8  # Ceiling division
    result = 0
    
    for _ in range(chunks):
        chunk = generate_quantum_random(min(bits, 8), use_real_quantum)
        result = (result << min(bits, 8)) | chunk
        bits -= 8
        
    return result

if __name__ == "__main__":
    # If called directly, print a random number
    seed_size = 8
    use_real = False
    
    if len(sys.argv) > 1:
        seed_size = int(sys.argv[1])
    
    if len(sys.argv) > 2 and sys.argv[2].lower() in ('true', 't', 'yes', 'y', '1'):
        use_real = True
    
    seed = generate_seed(seed_size, use_real)
    print(seed)