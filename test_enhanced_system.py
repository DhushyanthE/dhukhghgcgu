#!/usr/bin/env python3
"""
Test Suite for Kontour Coin Enhanced Real-Time Workflow System
Tests all components including accuracy functions, network mining, quantum lab, and AI lab.
"""

import asyncio
import json
import time
import requests
import websocket
from typing import Dict, Any, List
import threading
import sys

# Test Configuration
BASE_URL = "http://localhost:8009"
REALTIME_WS_URL = "ws://localhost:8030/ws"
FRONTEND_URL = "http://localhost:3000"

class EnhancedSystemTester:
    def __init__(self):
        self.test_results = []
        self.ws_messages = []
        self.ws_connected = False
        
    def log_test(self, test_name: str, success: bool, message: str = ""):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "timestamp": time.time()
        }
        self.test_results.append(result)
        print(f"{status} {test_name}: {message}")
        
    def test_health_endpoints(self):
        """Test health endpoints for all services"""
        print("\n🏥 Testing Health Endpoints...")
        
        endpoints = [
            (f"{BASE_URL}/health", "Enhanced Workflow Orchestrator"),
            ("http://localhost:8030/health", "Real-time Service"),
            ("http://localhost:8080/health", "Kontour Integration"),
            ("http://localhost:3000", "Frontend Dashboard")
        ]
        
        for url, service_name in endpoints:
            try:
                response = requests.get(url, timeout=10)
                success = response.status_code == 200
                self.log_test(f"Health Check - {service_name}", success, 
                            f"Status: {response.status_code}")
            except Exception as e:
                self.log_test(f"Health Check - {service_name}", False, str(e))
    
    def test_system_metrics(self):
        """Test system metrics endpoint"""
        print("\n📊 Testing System Metrics...")
        
        try:
            response = requests.get(f"{BASE_URL}/metrics", timeout=10)
            if response.status_code == 200:
                metrics = response.json()
                
                # Check for required metric categories
                required_categories = [
                    "blockchain", "quantum", "ai_ml", "iot", 
                    "big_data", "genomics", "neural_networks", "deep_learning"
                ]
                
                missing_categories = []
                for category in required_categories:
                    if category not in metrics:
                        missing_categories.append(category)
                
                if not missing_categories:
                    self.log_test("System Metrics - Structure", True, 
                                "All metric categories present")
                else:
                    self.log_test("System Metrics - Structure", False, 
                                f"Missing categories: {missing_categories}")
            else:
                self.log_test("System Metrics - Endpoint", False, 
                            f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_test("System Metrics - Endpoint", False, str(e))
    
    def test_accuracy_functions(self):
        """Test accuracy function creation and execution"""
        print("\n🎯 Testing Accuracy Functions...")
        
        # Test model accuracy function
        try:
            payload = {
                "function_name": "test_model_accuracy",
                "algorithm_type": "model_accuracy",
                "parameters": {"test": True},
                "target_accuracy": 0.9
            }
            
            response = requests.post(f"{BASE_URL}/accuracy-function", 
                                   json=payload, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                if "function_id" in result and "result" in result:
                    self.log_test("Accuracy Function - Model Accuracy", True, 
                                f"Function ID: {result['function_id']}")
                else:
                    self.log_test("Accuracy Function - Model Accuracy", False, 
                                "Missing required fields in response")
            else:
                self.log_test("Accuracy Function - Model Accuracy", False, 
                            f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_test("Accuracy Function - Model Accuracy", False, str(e))
        
        # Test quantum fidelity function
        try:
            payload = {
                "function_name": "test_quantum_fidelity",
                "algorithm_type": "quantum_fidelity",
                "parameters": {"qubits": 4},
                "target_accuracy": 0.95
            }
            
            response = requests.post(f"{BASE_URL}/accuracy-function", 
                                   json=payload, timeout=30)
            
            success = response.status_code == 200
            self.log_test("Accuracy Function - Quantum Fidelity", success, 
                        f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_test("Accuracy Function - Quantum Fidelity", False, str(e))
    
    def test_quantum_lab_experiments(self):
        """Test quantum lab experiments"""
        print("\n🔬 Testing Quantum Lab Experiments...")
        
        experiments = [
            {
                "name": "Quantum Supremacy",
                "payload": {
                    "experiment_type": "quantum_supremacy",
                    "qubits": 8,
                    "circuit_depth": 4,
                    "measurement_shots": 1024
                }
            },
            {
                "name": "Quantum Machine Learning",
                "payload": {
                    "experiment_type": "quantum_machine_learning",
                    "qubits": 6,
                    "circuit_depth": 3,
                    "measurement_shots": 512
                }
            },
            {
                "name": "Quantum Cryptography",
                "payload": {
                    "experiment_type": "quantum_cryptography",
                    "qubits": 4,
                    "circuit_depth": 2,
                    "measurement_shots": 256
                }
            }
        ]
        
        for experiment in experiments:
            try:
                response = requests.post(f"{BASE_URL}/quantum-lab", 
                                       json=experiment["payload"], timeout=60)
                
                if response.status_code == 200:
                    result = response.json()
                    if "experiment_id" in result and "accuracy" in result:
                        accuracy = result["accuracy"]
                        self.log_test(f"Quantum Lab - {experiment['name']}", True, 
                                    f"Accuracy: {accuracy:.3f}")
                    else:
                        self.log_test(f"Quantum Lab - {experiment['name']}", False, 
                                    "Missing required fields")
                else:
                    self.log_test(f"Quantum Lab - {experiment['name']}", False, 
                                f"Status: {response.status_code}")
                    
            except Exception as e:
                self.log_test(f"Quantum Lab - {experiment['name']}", False, str(e))
    
    def test_ai_lab_experiments(self):
        """Test AI lab experiments"""
        print("\n🤖 Testing AI Lab Experiments...")
        
        experiments = [
            {
                "name": "Neural Network Training",
                "payload": {
                    "model_type": "neural_network",
                    "training_data": {"samples": 1000, "features": 10},
                    "hyperparameters": {"epochs": 50, "learning_rate": 0.001},
                    "validation_split": 0.2
                }
            },
            {
                "name": "Deep Learning Model",
                "payload": {
                    "model_type": "deep_learning",
                    "training_data": {"samples": 5000, "features": 100},
                    "hyperparameters": {"layers": 5, "neurons_per_layer": 128},
                    "validation_split": 0.2
                }
            },
            {
                "name": "Machine Learning Model",
                "payload": {
                    "model_type": "machine_learning",
                    "training_data": {"samples": 2000, "features": 20},
                    "hyperparameters": {"algorithm": "random_forest", "n_estimators": 100},
                    "validation_split": 0.2
                }
            }
        ]
        
        for experiment in experiments:
            try:
                response = requests.post(f"{BASE_URL}/ai-lab", 
                                       json=experiment["payload"], timeout=60)
                
                if response.status_code == 200:
                    result = response.json()
                    if "experiment_id" in result and "accuracy" in result:
                        accuracy = result["accuracy"]
                        self.log_test(f"AI Lab - {experiment['name']}", True, 
                                    f"Accuracy: {accuracy:.3f}")
                    else:
                        self.log_test(f"AI Lab - {experiment['name']}", False, 
                                    "Missing required fields")
                else:
                    self.log_test(f"AI Lab - {experiment['name']}", False, 
                                f"Status: {response.status_code}")
                    
            except Exception as e:
                self.log_test(f"AI Lab - {experiment['name']}", False, str(e))
    
    def test_network_mining(self):
        """Test network mining functionality"""
        print("\n⛏️ Testing Network Mining...")
        
        mining_configs = [
            {
                "name": "Quantum Enhanced Mining",
                "payload": {
                    "mining_algorithm": "proof_of_work",
                    "difficulty_level": 4,
                    "quantum_enhanced": True,
                    "neural_optimization": True
                }
            },
            {
                "name": "Standard Mining",
                "payload": {
                    "mining_algorithm": "proof_of_stake",
                    "difficulty_level": 3,
                    "quantum_enhanced": False,
                    "neural_optimization": False
                }
            }
        ]
        
        for config in mining_configs:
            try:
                response = requests.post(f"{BASE_URL}/network-mining", 
                                       json=config["payload"], timeout=60)
                
                if response.status_code == 200:
                    result = response.json()
                    if "mining_id" in result and "accuracy" in result:
                        accuracy = result["accuracy"]
                        self.log_test(f"Network Mining - {config['name']}", True, 
                                    f"Accuracy: {accuracy:.3f}")
                    else:
                        self.log_test(f"Network Mining - {config['name']}", False, 
                                    "Missing required fields")
                else:
                    self.log_test(f"Network Mining - {config['name']}", False, 
                                f"Status: {response.status_code}")
                    
            except Exception as e:
                self.log_test(f"Network Mining - {config['name']}", False, str(e))
    
    def test_workflow_execution(self):
        """Test comprehensive workflow execution"""
        print("\n🔄 Testing Workflow Execution...")
        
        workflow_payload = {
            "name": "Comprehensive Test Workflow",
            "type": "comprehensive_analysis",
            "steps": [
                {
                    "name": "Quantum Experiment",
                    "type": "quantum_experiment",
                    "config": {
                        "experiment_type": "quantum_supremacy",
                        "qubits": 6,
                        "circuit_depth": 3,
                        "shots": 512
                    }
                },
                {
                    "name": "AI Training",
                    "type": "ai_training",
                    "config": {
                        "model_type": "neural_network",
                        "training_data": {"samples": 1000},
                        "hyperparameters": {"epochs": 20}
                    }
                },
                {
                    "name": "Network Mining",
                    "type": "network_mining",
                    "config": {
                        "algorithm": "proof_of_work",
                        "difficulty": 3,
                        "quantum_enhanced": True
                    }
                }
            ],
            "config": {
                "real_time_monitoring": True,
                "accuracy_tracking": True
            }
        }
        
        try:
            response = requests.post(f"{BASE_URL}/execute", 
                                   json=workflow_payload, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                if "workflow_id" in result:
                    workflow_id = result["workflow_id"]
                    self.log_test("Workflow Execution - Start", True, 
                                f"Workflow ID: {workflow_id}")
                    
                    # Wait and check workflow status
                    time.sleep(10)
                    
                    executions_response = requests.get(f"{BASE_URL}/executions", timeout=10)
                    if executions_response.status_code == 200:
                        executions = executions_response.json()
                        workflow_found = any(w.get("id") == workflow_id for w in executions)
                        self.log_test("Workflow Execution - Status", workflow_found, 
                                    "Workflow found in executions")
                    else:
                        self.log_test("Workflow Execution - Status", False, 
                                    "Could not retrieve executions")
                else:
                    self.log_test("Workflow Execution - Start", False, 
                                "Missing workflow_id in response")
            else:
                self.log_test("Workflow Execution - Start", False, 
                            f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_test("Workflow Execution - Start", False, str(e))
    
    def test_websocket_connection(self):
        """Test WebSocket real-time connection"""
        print("\n🔌 Testing WebSocket Connection...")
        
        def on_message(ws, message):
            try:
                data = json.loads(message)
                self.ws_messages.append(data)
            except:
                pass
        
        def on_open(ws):
            self.ws_connected = True
        
        def on_error(ws, error):
            self.log_test("WebSocket Connection", False, f"Error: {error}")
        
        def on_close(ws, close_status_code, close_msg):
            self.ws_connected = False
        
        try:
            ws = websocket.WebSocketApp(REALTIME_WS_URL,
                                      on_open=on_open,
                                      on_message=on_message,
                                      on_error=on_error,
                                      on_close=on_close)
            
            # Run WebSocket in a separate thread
            ws_thread = threading.Thread(target=ws.run_forever)
            ws_thread.daemon = True
            ws_thread.start()
            
            # Wait for connection
            time.sleep(5)
            
            if self.ws_connected:
                self.log_test("WebSocket Connection", True, "Connected successfully")
                
                # Wait for messages
                time.sleep(10)
                
                if self.ws_messages:
                    self.log_test("WebSocket Messages", True, 
                                f"Received {len(self.ws_messages)} messages")
                else:
                    self.log_test("WebSocket Messages", False, "No messages received")
            else:
                self.log_test("WebSocket Connection", False, "Failed to connect")
                
            ws.close()
            
        except Exception as e:
            self.log_test("WebSocket Connection", False, str(e))
    
    def generate_report(self):
        """Generate test report"""
        print("\n" + "="*60)
        print("📋 ENHANCED SYSTEM TEST REPORT")
        print("="*60)
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result["success"])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests} ✅")
        print(f"Failed: {failed_tests} ❌")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print("\n❌ Failed Tests:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"  - {result['test']}: {result['message']}")
        
        print("\n" + "="*60)
        
        return passed_tests == total_tests
    
    def run_all_tests(self):
        """Run all tests"""
        print("🚀 Starting Enhanced System Test Suite...")
        print("="*60)
        
        # Run all test categories
        self.test_health_endpoints()
        self.test_system_metrics()
        self.test_accuracy_functions()
        self.test_quantum_lab_experiments()
        self.test_ai_lab_experiments()
        self.test_network_mining()
        self.test_workflow_execution()
        self.test_websocket_connection()
        
        # Generate report
        success = self.generate_report()
        
        return success

def main():
    """Main test function"""
    tester = EnhancedSystemTester()
    
    print("💎 Kontour Coin Enhanced System Test Suite")
    print("Testing comprehensive real-time workflow functionality...")
    print()
    
    success = tester.run_all_tests()
    
    if success:
        print("🎉 All tests passed! The enhanced system is working correctly.")
        sys.exit(0)
    else:
        print("⚠️ Some tests failed. Please check the system configuration.")
        sys.exit(1)

if __name__ == "__main__":
    main()
