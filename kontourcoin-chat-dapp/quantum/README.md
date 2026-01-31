# Quantum-Enhanced Features for KontourCoin ChatGPT dApp

This directory contains the quantum microservices that enhance the KontourCoin ChatGPT dApp with quantum security and safety features.

## Components

### 1. Quantum Random Number Generator (QRNG)

The `quantum_random.py` module provides true quantum entropy for seeding each chat session. It uses quantum circuits to generate random numbers that are theoretically unpredictable, even by advanced adversaries.

Key features:
- Generates random numbers using quantum superposition
- Provides entropy for seeding the chat sessions
- Can generate seeds of arbitrary bit length

### 2. Quantum Safety Classifier (QSC)

The `quantum_safety_classifier.py` module implements a parameterized quantum circuit (PQC) that analyzes prompts to detect potentially unsafe or prohibited content.

Key features:
- Uses a small quantum circuit to classify text
- Combines classical preprocessing with quantum classification
- Returns probability scores for unsafe content detection

### 3. Quantum API Service

The `quantum_api.py` module provides a REST API that exposes the quantum features to the off-chain worker.

Endpoints:
- `/api/qrng/seed` - Generate a quantum random seed
- `/api/qsc/classify` - Classify text using the quantum safety classifier
- `/health` - Health check endpoint

## Setup and Deployment

### Prerequisites

- Python 3.9+
- Qiskit
- Flask
- NLTK
- NumPy

### Installation

```bash
pip install -r requirements.txt
```

### Running the Quantum API Service

```bash
python quantum_api.py
```

Or with Gunicorn for production:

```bash
gunicorn --bind 0.0.0.0:5000 quantum_api:app
```

### Docker Deployment

Build and run the Docker container:

```bash
docker build -t kontourcoin-quantum-api .
docker run -p 5000:5000 kontourcoin-quantum-api
```

## Integration with the Off-Chain Worker

The off-chain worker interacts with the Quantum API service to:

1. Get a quantum random seed for each chat session
2. Check prompt safety before processing
3. Include the quantum seed in the response for verification

## Technical Details

### Quantum Circuit for QRNG

The QRNG uses a simple quantum circuit with Hadamard gates to create superposition states:

```
┌───┐┌─┐
┤ H ├┤M├
└───┘└╥┘
      ║ 
══════╩═
      0 
```

For each qubit in superposition, measuring gives a 50% chance of |0⟩ or |1⟩, creating a truly random bit.

### Quantum Circuit for Safety Classification

The QSC uses a parameterized quantum circuit with:

1. Feature encoding layer - Encodes text features into rotation angles
2. Variational layers - Parameterized rotations and entangling gates
3. Measurement - The probability of measuring |1⟩ indicates unsafe content

```
┌───────┐┌──────────┐┌──┐┌─┐
┤ Ry(f) ├┤ Ry(θ₁)   ├┤CX├┤M├
├───────┤├──────────┤├──┤└╥┘
┤ Ry(f) ├┤ Ry(θ₂)   ├┤CX├─╫─
├───────┤├──────────┤└┬─┘ ║ 
┤ Ry(f) ├┤ Ry(θ₃)   ├─┼───╫─
├───────┤├──────────┤ │   ║ 
┤ Ry(f) ├┤ Ry(θ₄)   ├─┘   ║ 
└───────┘└──────────┘     ║ 
═════════════════════════╩═
                          0 
```

## Future Enhancements

1. **Quantum-Resistant Encryption**: Implement post-quantum cryptography for message encryption
2. **Quantum Federated Learning**: Use quantum circuits for privacy-preserving model updates
3. **Quantum Watermarking**: Add quantum watermarks to verify the authenticity of responses