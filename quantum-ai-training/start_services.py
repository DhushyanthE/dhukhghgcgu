# start_services.py
import subprocess
import sys
import time
import webbrowser
import os
from pathlib import Path

def start_service(command, name):
    """Start a service with the given command"""
    print(f"Starting {name}...")
    try:
        process = subprocess.Popen(
            command,
            shell=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            universal_newlines=True
        )
        return process
    except Exception as e:
        print(f"Error starting {name}: {e}")
        sys.exit(1)

def main():
    # Get the directory of this script
    script_dir = Path(__file__).parent.absolute()
    
    # Start Quantum Trainer
    quantum_trainer = start_service(
        f"{sys.executable} -m uvicorn quantum_trainer:app --host 0.0.0.0 --port 8001",
        "Quantum Trainer"
    )
    
    # Wait for Quantum Trainer to start
    print("Waiting for Quantum Trainer to start...")
    time.sleep(3)
    
    # Start AGI Orchestrator
    agi_orchestrator = start_service(
        f"{sys.executable} -m uvicorn agi_orchestrator:app --host 0.0.0.0 --port 8000",
        "AGI Orchestrator"
    )
    
    # Wait for AGI Orchestrator to start
    print("Waiting for AGI Orchestrator to start...")
    time.sleep(3)
    
    # Start a simple HTTP server for the frontend
    frontend_dir = os.path.join(script_dir, "frontend")
    frontend_server = start_service(
        f"{sys.executable} -m http.server 8080 --directory {frontend_dir}",
        "Frontend Server"
    )
    
    # Open the frontend in a web browser
    print("Opening frontend in web browser...")
    webbrowser.open("http://localhost:8080")
    
    print("\n=== Quantum-Enhanced AI Training Pipeline is running ===")
    print("Quantum Trainer API: http://localhost:8001/docs")
    print("AGI Orchestrator API: http://localhost:8000/docs")
    print("Frontend: http://localhost:8080")
    print("\nPress Ctrl+C to stop all services")
    
    try:
        # Monitor the processes
        while True:
            # Check if any process has terminated
            if quantum_trainer.poll() is not None:
                print("Quantum Trainer has stopped unexpectedly")
                break
            if agi_orchestrator.poll() is not None:
                print("AGI Orchestrator has stopped unexpectedly")
                break
            if frontend_server.poll() is not None:
                print("Frontend Server has stopped unexpectedly")
                break
            
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nStopping all services...")
    finally:
        # Terminate all processes
        for process, name in [
            (quantum_trainer, "Quantum Trainer"),
            (agi_orchestrator, "AGI Orchestrator"),
            (frontend_server, "Frontend Server")
        ]:
            if process.poll() is None:
                print(f"Stopping {name}...")
                process.terminate()
                process.wait(timeout=5)
        
        print("All services stopped")

if __name__ == "__main__":
    main()