# pip install qiskit
import sys
from qiskit import QuantumCircuit, Aer, execute

def generate_quantum_random(num_bits=8):
    """
    Generate a random number using quantum circuit
    
    Args:
        num_bits: Number of qubits/bits to use (default: 8)
        
    Returns:
        Integer generated from quantum randomness
    """
    # Build n-qubit circuit, measure all qubits
    qc = QuantumCircuit(num_bits, num_bits)
    qc.h(range(num_bits))  # Apply Hadamard to all qubits
    qc.measure(range(num_bits), range(num_bits))
    
    # Execute on simulator (or real quantum computer if available)
    backend = Aer.get_backend('qasm_simulator')
    job = execute(qc, backend, shots=1)
    counts = job.result().get_counts()
    
    # counts is a dict e.g. {'10101100':1}
    bits = next(iter(counts))
    return int(bits, 2)  # Convert binary string to integer

def generate_seed(bits=32):
    """
    Generate a random seed of specified bit length
    
    Args:
        bits: Total bits of entropy needed
        
    Returns:
        Integer seed suitable for RNG seeding
    """
    # For larger seeds, we need multiple circuit runs
    chunks = (bits + 7) // 8  # Ceiling division
    result = 0
    
    for _ in range(chunks):
        chunk = generate_quantum_random(min(bits, 8))
        result = (result << min(bits, 8)) | chunk
        bits -= 8
        
    return result

if __name__ == "__main__":
    # If called directly, print a random number
    seed_size = 8
    if len(sys.argv) > 1:
        seed_size = int(sys.argv[1])
    
    seed = generate_seed(seed_size)
    print(seed)# pip install qiskit
import sys
from qiskit import QuantumCircuit, Aer, execute

def generate_quantum_random(num_bits=8):
    """
    Generate a random number using quantum circuit
    
    Args:
        num_bits: Number of qubits/bits to use (default: 8)
        
    Returns:
        Integer generated from quantum randomness
    """
    # Build n-qubit circuit, measure all qubits
    qc = QuantumCircuit(num_bits, num_bits)
    qc.h(range(num_bits))  # Apply Hadamard to all qubits
    qc.measure(range(num_bits), range(num_bits))
    
    # Execute on simulator (or real quantum computer if available)
    backend = Aer.get_backend('qasm_simulator')
    job = execute(qc, backend, shots=1)
    counts = job.result().get_counts()
    
    # counts is a dict e.g. {'10101100':1}
    bits = next(iter(counts))
    return int(bits, 2)  # Convert binary string to integer

def generate_seed(bits=32):
    """
    Generate a random seed of specified bit length
    
    Args:
        bits: Total bits of entropy needed
        
    Returns:
        Integer seed suitable for RNG seeding
    """
    # For larger seeds, we need multiple circuit runs
    chunks = (bits + 7) // 8  # Ceiling division
    result = 0
    
    for _ in range(chunks):
        chunk = generate_quantum_random(min(bits, 8))
        result = (result << min(bits, 8)) | chunk
        bits -= 8
        
    return result

if __name__ == "__main__":
    # If called directly, print a random number
    seed_size = 8
    if len(sys.argv) > 1:
        seed_size = int(sys.argv[1])
    
    seed = generate_seed(seed_size)
    print(seed)