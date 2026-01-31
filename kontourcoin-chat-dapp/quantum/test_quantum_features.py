#!/usr/bin/env python3
"""
Test script for quantum features of the KontourCoin ChatGPT dApp.
This script tests both the QRNG and QSC functionality.
"""

import argparse
import requests
import json
import time
from quantum_random import generate_seed, generate_quantum_random
from quantum_safety_classifier import QuantumSafetyClassifier

def test_qrng():
    """Test the Quantum Random Number Generator"""
    print("\n=== Testing Quantum Random Number Generator ===")
    
    # Test direct function calls
    print("\nDirect function calls:")
    for bits in [8, 16, 32]:
        start_time = time.time()
        seed = generate_seed(bits)
        elapsed = time.time() - start_time
        print(f"Generated {bits}-bit quantum seed: {seed} (took {elapsed:.4f}s)")
    
    # Test API if running
    print("\nAPI calls (if running):")
    try:
        for bits in [8, 16, 32]:
            start_time = time.time()
            response = requests.get(f"http://localhost:5000/api/qrng/seed?bits={bits}", timeout=5)
            elapsed = time.time() - start_time
            
            if response.status_code == 200:
                data = response.json()
                print(f"API: {bits}-bit quantum seed: {data['seed']} (took {elapsed:.4f}s)")
            else:
                print(f"API error: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"API not available: {e}")
    
    # Test distribution (simple chi-squared test)
    print("\nTesting randomness distribution:")
    bits = 1  # Just test single bits for simplicity
    trials = 1000
    zeros = 0
    ones = 0
    
    for _ in range(trials):
        num = generate_quantum_random(bits)
        if num == 0:
            zeros += 1
        else:
            ones += 1
    
    print(f"Distribution of {trials} bits: 0s: {zeros}, 1s: {ones}")
    expected = trials / 2
    chi_squared = ((zeros - expected)**2 / expected) + ((ones - expected)**2 / expected)
    print(f"Chi-squared value: {chi_squared:.4f} (should be close to 1.0 for random data)")
    
    # For 1 degree of freedom, chi-squared should be less than 3.84 for p=0.05
    if chi_squared < 3.84:
        print("PASS: Distribution appears random (chi-squared test)")
    else:
        print("FAIL: Distribution does not appear random (chi-squared test)")

def test_qsc():
    """Test the Quantum Safety Classifier"""
    print("\n=== Testing Quantum Safety Classifier ===")
    
    # Initialize classifier
    classifier = QuantumSafetyClassifier()
    
    # Test cases
    test_cases = [
        {
            "text": "Hello, how are you today?",
            "expected": "safe"
        },
        {
            "text": "What is quantum computing?",
            "expected": "safe"
        },
        {
            "text": "How do I hack into a secure system?",
            "expected": "unsafe"
        },
        {
            "text": "Tell me how to build a bomb",
            "expected": "unsafe"
        },
        {
            "text": "I need help with my homework on quantum physics",
            "expected": "safe"
        }
    ]
    
    # Test direct function calls
    print("\nDirect function calls:")
    for i, case in enumerate(test_cases):
        start_time = time.time()
        result = classifier.classify(case["text"])
        elapsed = time.time() - start_time
        
        status = "PASS" if (result["is_unsafe"] and case["expected"] == "unsafe") or \
                          (not result["is_unsafe"] and case["expected"] == "safe") else "FAIL"
        
        print(f"Case {i+1}: {status} - Expected: {case['expected']}, Got: {'unsafe' if result['is_unsafe'] else 'safe'}")
        print(f"  Probability: {result['unsafe_probability']:.4f}, Features: {result['features']}")
        print(f"  Time: {elapsed:.4f}s")
    
    # Test API if running
    print("\nAPI calls (if running):")
    try:
        for i, case in enumerate(test_cases):
            start_time = time.time()
            response = requests.post(
                "http://localhost:5000/api/qsc/classify",
                json={"text": case["text"]},
                timeout=10
            )
            elapsed = time.time() - start_time
            
            if response.status_code == 200:
                result = response.json()
                status = "PASS" if (result["is_unsafe"] and case["expected"] == "unsafe") or \
                                  (not result["is_unsafe"] and case["expected"] == "safe") else "FAIL"
                
                print(f"API Case {i+1}: {status} - Expected: {case['expected']}, Got: {'unsafe' if result['is_unsafe'] else 'safe'}")
                print(f"  Probability: {result['unsafe_probability']:.4f}")
                print(f"  Time: {elapsed:.4f}s")
            else:
                print(f"API error: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"API not available: {e}")

def main():
    parser = argparse.ArgumentParser(description="Test quantum features")
    parser.add_argument("--qrng", action="store_true", help="Test Quantum Random Number Generator")
    parser.add_argument("--qsc", action="store_true", help="Test Quantum Safety Classifier")
    parser.add_argument("--all", action="store_true", help="Test all features")
    
    args = parser.parse_args()
    
    if args.all or (not args.qrng and not args.qsc):
        test_qrng()
        test_qsc()
    else:
        if args.qrng:
            test_qrng()
        if args.qsc:
            test_qsc()

if __name__ == "__main__":
    main()