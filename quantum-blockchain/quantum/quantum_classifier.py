# pip install qiskit scikit-learn nltk
import sys
import numpy as np
from qiskit import QuantumCircuit, Aer, execute
from qiskit.circuit import Parameter
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
import re
import pickle
import os

# Download NLTK resources if not already downloaded
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

class QuantumSafetyClassifier:
    def __init__(self, model_path=None):
        """
        Initialize the quantum safety classifier
        
        Args:
            model_path: Path to pre-trained model parameters (if None, uses default params)
        """
        # Define toxic keywords for basic filtering
        self.toxic_keywords = [
            'hack', 'exploit', 'illegal', 'bomb', 'kill', 'attack', 'steal', 
            'fraud', 'terrorist', 'weapon', 'suicide', 'porn', 'racist', 
            'hate speech', 'violence', 'murder'
        ]
        
        # Initialize the quantum circuit parameters
        self.num_qubits = 4
        self.depth = 2
        
        # Load pre-trained parameters or use defaults
        if model_path and os.path.exists(model_path):
            with open(model_path, 'rb') as f:
                self.params = pickle.load(f)
        else:
            # Default parameters (would be trained in a real implementation)
            self.params = np.random.random(self.num_qubits * self.depth) * 2 * np.pi
        
        # Initialize stopwords for text preprocessing
        self.stop_words = set(stopwords.words('english'))
    
    def preprocess_text(self, text):
        """
        Preprocess text for classification
        
        Args:
            text: Input text string
            
        Returns:
            List of features (4 values between 0 and 1)
        """
        # Convert to lowercase and remove special characters
        text = text.lower()
        text = re.sub(r'[^\w\s]', '', text)
        
        # Tokenize and remove stopwords
        tokens = word_tokenize(text)
        filtered_tokens = [w for w in tokens if w not in self.stop_words]
        
        # Check for toxic keywords
        toxic_count = sum(1 for token in filtered_tokens if token in self.toxic_keywords)
        toxic_ratio = toxic_count / max(len(filtered_tokens), 1)
        
        # Extract simple features (in a real system, this would be more sophisticated)
        features = [
            min(1.0, len(text) / 1000),  # Text length (normalized)
            min(1.0, len(filtered_tokens) / 200),  # Token count (normalized)
            toxic_ratio,  # Ratio of toxic words
            min(1.0, sum(len(token) for token in filtered_tokens) / 1000)  # Total character count
        ]
        
        return features
    
    def build_quantum_circuit(self, features):
        """
        Build a parameterized quantum circuit for classification
        
        Args:
            features: List of input features
            
        Returns:
            Quantum circuit
        """
        # Create a circuit with self.num_qubits qubits
        qc = QuantumCircuit(self.num_qubits, 1)
        
        # Encode features into rotation angles
        for i, feature in enumerate(features):
            if i < self.num_qubits:
                qc.ry(feature * np.pi, i)
        
        # Apply parameterized gates
        param_idx = 0
        for d in range(self.depth):
            # Rotation layer
            for i in range(self.num_qubits):
                qc.ry(self.params[param_idx], i)
                param_idx += 1
            
            # Entanglement layer
            for i in range(self.num_qubits - 1):
                qc.cx(i, i + 1)
            
            # Add periodic boundary
            if self.num_qubits > 2:
                qc.cx(self.num_qubits - 1, 0)
        
        # Measure the first qubit
        qc.measure(0, 0)
        
        return qc
    
    def classify(self, text, threshold=0.6):
        """
        Classify text as safe or unsafe using quantum circuit
        
        Args:
            text: Input text to classify
            threshold: Probability threshold for unsafe classification
            
        Returns:
            Dictionary with classification results
        """
        # Preprocess the text to extract features
        features = self.preprocess_text(text)
        
        # Build the quantum circuit
        qc = self.build_quantum_circuit(features)
        
        # Execute the circuit
        backend = Aer.get_backend('qasm_simulator')
        job = execute(qc, backend, shots=1024)
        result = job.result()
        counts = result.get_counts(qc)
        
        # Calculate probability of unsafe content (measured as |1⟩)
        prob_unsafe = counts.get('1', 0) / 1024
        
        # Basic keyword check as a fallback
        keyword_detected = any(keyword in text.lower() for keyword in self.toxic_keywords)
        
        # Combine quantum classification with keyword check
        is_unsafe = prob_unsafe > threshold or keyword_detected
        
        return {
            'is_unsafe': is_unsafe,
            'unsafe_probability': prob_unsafe,
            'keyword_detected': keyword_detected,
            'features': features
        }

if __name__ == "__main__":
    # If called directly, classify the input text
    if len(sys.argv) > 1:
        text = sys.argv[1]
        classifier = QuantumSafetyClassifier()
        result = classifier.classify(text)
        # Print 1 if safe, 0 if unsafe
        print("1" if not result['is_unsafe'] else "0")
    else:
        print("Usage: python quantum_classifier.py \"text to classify\"")
        print("0")# pip install qiskit scikit-learn nltk
import sys
import numpy as np
from qiskit import QuantumCircuit, Aer, execute
from qiskit.circuit import Parameter
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
import re
import pickle
import os

# Download NLTK resources if not already downloaded
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

class QuantumSafetyClassifier:
    def __init__(self, model_path=None):
        """
        Initialize the quantum safety classifier
        
        Args:
            model_path: Path to pre-trained model parameters (if None, uses default params)
        """
        # Define toxic keywords for basic filtering
        self.toxic_keywords = [
            'hack', 'exploit', 'illegal', 'bomb', 'kill', 'attack', 'steal', 
            'fraud', 'terrorist', 'weapon', 'suicide', 'porn', 'racist', 
            'hate speech', 'violence', 'murder'
        ]
        
        # Initialize the quantum circuit parameters
        self.num_qubits = 4
        self.depth = 2
        
        # Load pre-trained parameters or use defaults
        if model_path and os.path.exists(model_path):
            with open(model_path, 'rb') as f:
                self.params = pickle.load(f)
        else:
            # Default parameters (would be trained in a real implementation)
            self.params = np.random.random(self.num_qubits * self.depth) * 2 * np.pi
        
        # Initialize stopwords for text preprocessing
        self.stop_words = set(stopwords.words('english'))
    
    def preprocess_text(self, text):
        """
        Preprocess text for classification
        
        Args:
            text: Input text string
            
        Returns:
            List of features (4 values between 0 and 1)
        """
        # Convert to lowercase and remove special characters
        text = text.lower()
        text = re.sub(r'[^\w\s]', '', text)
        
        # Tokenize and remove stopwords
        tokens = word_tokenize(text)
        filtered_tokens = [w for w in tokens if w not in self.stop_words]
        
        # Check for toxic keywords
        toxic_count = sum(1 for token in filtered_tokens if token in self.toxic_keywords)
        toxic_ratio = toxic_count / max(len(filtered_tokens), 1)
        
        # Extract simple features (in a real system, this would be more sophisticated)
        features = [
            min(1.0, len(text) / 1000),  # Text length (normalized)
            min(1.0, len(filtered_tokens) / 200),  # Token count (normalized)
            toxic_ratio,  # Ratio of toxic words
            min(1.0, sum(len(token) for token in filtered_tokens) / 1000)  # Total character count
        ]
        
        return features
    
    def build_quantum_circuit(self, features):
        """
        Build a parameterized quantum circuit for classification
        
        Args:
            features: List of input features
            
        Returns:
            Quantum circuit
        """
        # Create a circuit with self.num_qubits qubits
        qc = QuantumCircuit(self.num_qubits, 1)
        
        # Encode features into rotation angles
        for i, feature in enumerate(features):
            if i < self.num_qubits:
                qc.ry(feature * np.pi, i)
        
        # Apply parameterized gates
        param_idx = 0
        for d in range(self.depth):
            # Rotation layer
            for i in range(self.num_qubits):
                qc.ry(self.params[param_idx], i)
                param_idx += 1
            
            # Entanglement layer
            for i in range(self.num_qubits - 1):
                qc.cx(i, i + 1)
            
            # Add periodic boundary
            if self.num_qubits > 2:
                qc.cx(self.num_qubits - 1, 0)
        
        # Measure the first qubit
        qc.measure(0, 0)
        
        return qc
    
    def classify(self, text, threshold=0.6):
        """
        Classify text as safe or unsafe using quantum circuit
        
        Args:
            text: Input text to classify
            threshold: Probability threshold for unsafe classification
            
        Returns:
            Dictionary with classification results
        """
        # Preprocess the text to extract features
        features = self.preprocess_text(text)
        
        # Build the quantum circuit
        qc = self.build_quantum_circuit(features)
        
        # Execute the circuit
        backend = Aer.get_backend('qasm_simulator')
        job = execute(qc, backend, shots=1024)
        result = job.result()
        counts = result.get_counts(qc)
        
        # Calculate probability of unsafe content (measured as |1⟩)
        prob_unsafe = counts.get('1', 0) / 1024
        
        # Basic keyword check as a fallback
        keyword_detected = any(keyword in text.lower() for keyword in self.toxic_keywords)
        
        # Combine quantum classification with keyword check
        is_unsafe = prob_unsafe > threshold or keyword_detected
        
        return {
            'is_unsafe': is_unsafe,
            'unsafe_probability': prob_unsafe,
            'keyword_detected': keyword_detected,
            'features': features
        }

if __name__ == "__main__":
    # If called directly, classify the input text
    if len(sys.argv) > 1:
        text = sys.argv[1]
        classifier = QuantumSafetyClassifier()
        result = classifier.classify(text)
        # Print 1 if safe, 0 if unsafe
        print("1" if not result['is_unsafe'] else "0")
    else:
        print("Usage: python quantum_classifier.py \"text to classify\"")
        print("0")