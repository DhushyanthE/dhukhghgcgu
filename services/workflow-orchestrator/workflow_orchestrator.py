"""
Workflow Orchestration Service for Kontour Platform

Integrates:
- Dashboard
- AGI Workflow
- Kontour Coin
- Blockchain Network
- Quantum Computing
- Genomic Sequencing
"""
import asyncio
import json
import logging
import os
from typing import Dict, Any, List
from fastapi import FastAPI, BackgroundTasks, HTTPException
from pydantic import BaseModel
from kafka import KafkaProducer, KafkaConsumer
import requests
from web3 import Web3

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("workflow-orchestrator")

# Initialize FastAPI
app = FastAPI(title="Kontour Workflow Orchestrator")

# Configure Kafka
producer = KafkaProducer(
    bootstrap_servers=os.getenv("KAFKA_BROKERS", "kafka:9092"),
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

# Configure Web3
w3 = Web3(Web3.HTTPProvider(os.getenv("ETH_RPC_URL", "http://ethereum:8545")))
with open('../../contracts/GenomicRegistry.json') as f:
    registry_contract = json.load(f)
registry_address = os.getenv("REGISTRY_ADDRESS", "0x123...")
registry = w3.eth.contract(address=registry_address, abi=registry_contract['abi'])

with open('../../contracts/KontourCoin.json') as f:
    token_contract = json.load(f)
token_address = os.getenv("TOKEN_ADDRESS", "0x456...")
token = w3.eth.contract(address=token_address, abi=token_contract['abi'])

# Service endpoints
QRNG_SERVICE = os.getenv("QRNG_SERVICE", "http://qrng-service:8000")
AGI_SERVICE = os.getenv("AGI_SERVICE", "http://agi-orchestrator:8000")
QUANTUM_COMPUTE = os.getenv("QUANTUM_COMPUTE", "http://quantum-compute:8000")
GENOMIC_SERVICE = os.getenv("GENOMIC_SERVICE", "http://genomic-service:8000")

# Models
class GenomicDataRequest(BaseModel):
    file_path: str
    metadata: Dict[str, Any]
    price: float
    owner_address: str

class AccessRequest(BaseModel):
    data_id: int
    requester_address: str
    purpose: str

class QuantumComputeRequest(BaseModel):
    algorithm: str
    parameters: Dict[str, Any]
    quantum_credits: int

class WorkflowResponse(BaseModel):
    workflow_id: str
    status: str
    details: Dict[str, Any] = {}

# Workflow tracking
workflows = {}

@app.get("/")
async def root():
    return {
        "name": "Kontour Workflow Orchestrator",
        "version": "1.0.0",
        "services": {
            "qrng": QRNG_SERVICE,
            "agi": AGI_SERVICE,
            "quantum": QUANTUM_COMPUTE,
            "genomic": GENOMIC_SERVICE
        }
    }

@app.post("/workflows/genomic/register", response_model=WorkflowResponse)
async def register_genomic_data(request: GenomicDataRequest, background_tasks: BackgroundTasks):
    """Start genomic data registration workflow"""
    workflow_id = f"genomic-reg-{len(workflows) + 1}"
    
    workflows[workflow_id] = {
        "type": "genomic_registration",
        "status": "started",
        "request": request.dict(),
        "steps": []
    }
    
    background_tasks.add_task(process_genomic_registration, workflow_id, request)
    
    return WorkflowResponse(
        workflow_id=workflow_id,
        status="processing",
        details={"message": "Genomic data registration workflow started"}
    )

@app.post("/workflows/genomic/access", response_model=WorkflowResponse)
async def request_genomic_access(request: AccessRequest, background_tasks: BackgroundTasks):
    """Start genomic data access request workflow"""
    workflow_id = f"genomic-access-{len(workflows) + 1}"
    
    workflows[workflow_id] = {
        "type": "genomic_access",
        "status": "started",
        "request": request.dict(),
        "steps": []
    }
    
    background_tasks.add_task(process_access_request, workflow_id, request)
    
    return WorkflowResponse(
        workflow_id=workflow_id,
        status="processing",
        details={"message": "Genomic data access workflow started"}
    )

@app.post("/workflows/quantum/compute", response_model=WorkflowResponse)
async def quantum_computation(request: QuantumComputeRequest, background_tasks: BackgroundTasks):
    """Start quantum computation workflow"""
    workflow_id = f"quantum-comp-{len(workflows) + 1}"
    
    workflows[workflow_id] = {
        "type": "quantum_computation",
        "status": "started",
        "request": request.dict(),
        "steps": []
    }
    
    background_tasks.add_task(process_quantum_computation, workflow_id, request)
    
    return WorkflowResponse(
        workflow_id=workflow_id,
        status="processing",
        details={"message": "Quantum computation workflow started"}
    )

@app.get("/workflows/{workflow_id}", response_model=WorkflowResponse)
async def get_workflow_status(workflow_id: str):
    """Get status of a workflow"""
    if workflow_id not in workflows:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    workflow = workflows[workflow_id]
    
    return WorkflowResponse(
        workflow_id=workflow_id,
        status=workflow["status"],
        details=workflow
    )

async def process_genomic_registration(workflow_id: str, request: GenomicDataRequest):
    """Process genomic data registration workflow"""
    workflow = workflows[workflow_id]
    try:
        # Step 1: Get quantum randomness for encryption
        workflow["steps"].append({"name": "quantum_randomness", "status": "started"})
        qrng_response = requests.get(f"{QRNG_SERVICE}/random?length=32&format=hex")
        qrng_data = qrng_response.json()
        encryption_key = qrng_data["data"]
        workflow["steps"][-1]["status"] = "completed"
        workflow["steps"][-1]["details"] = {"encryption_key_generated": True}
        
        # Step 2: Process genomic data
        workflow["steps"].append({"name": "genomic_processing", "status": "started"})
        genomic_response = requests.post(
            f"{GENOMIC_SERVICE}/process",
            json={
                "file_path": request.file_path,
                "encryption_key": encryption_key
            }
        )
        genomic_result = genomic_response.json()
        ipfs_hash = genomic_result["ipfs_hash"]
        workflow["steps"][-1]["status"] = "completed"
        workflow["steps"][-1]["details"] = {"ipfs_hash": ipfs_hash}
        
        # Step 3: Register on blockchain
        workflow["steps"].append({"name": "blockchain_registration", "status": "started"})
        
        # Get account from private key (in production, use a secure key management system)
        private_key = os.getenv("PRIVATE_KEY")
        account = w3.eth.account.from_key(private_key)
        
        # Register data on blockchain
        tx = registry.functions.registerData(
            ipfs_hash, 
            int(request.price * 10**18)  # Convert to wei-equivalent
        ).build_transaction({
            "from": account.address,
            "nonce": w3.eth.get_transaction_count(account.address),
            "gas": 200000,
            "gasPrice": w3.eth.gas_price
        })
        
        signed_tx = account.sign_transaction(tx)
        tx_hash = w3.eth.send_raw_transaction(signed_tx.rawTransaction)
        receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
        
        # Get dataId from event logs
        data_id = None
        for log in registry.events.DataRegistered().process_receipt(receipt):
            data_id = log.args.dataId
        
        workflow["steps"][-1]["status"] = "completed"
        workflow["steps"][-1]["details"] = {
            "tx_hash": tx_hash.hex(),
            "data_id": data_id
        }
        
        # Step 4: Trigger AGI summarization
        workflow["steps"].append({"name": "agi_summarization", "status": "started"})
        
        # Publish event to Kafka for AGI Orchestrator to pick up
        producer.send('genomic-data-events', {
            "event_type": "GENOMIC_DATA_INGESTED",
            "data_id": data_id,
            "ipfs_hash": ipfs_hash,
            "metadata": request.metadata
        })
        
        workflow["steps"][-1]["status"] = "completed"
        workflow["steps"][-1]["details"] = {"event_published": True}
        
        # Update workflow status
        workflow["status"] = "completed"
        workflow["result"] = {
            "data_id": data_id,
            "ipfs_hash": ipfs_hash,
            "tx_hash": tx_hash.hex()
        }
        
    except Exception as e:
        logger.error(f"Error in genomic registration workflow: {str(e)}")
        workflow["status"] = "failed"
        workflow["error"] = str(e)
        if workflow["steps"] and workflow["steps"][-1]["status"] == "started":
            workflow["steps"][-1]["status"] = "failed"
            workflow["steps"][-1]["error"] = str(e)

async def process_access_request(workflow_id: str, request: AccessRequest):
    """Process genomic data access request workflow"""
    workflow = workflows[workflow_id]
    try:
        # Step 1: Verify KTC balance
        workflow["steps"].append({"name": "token_verification", "status": "started"})
        
        # Get dataset price
        dataset = registry.functions.genomicDatasets(request.data_id).call()
        price = dataset[2]  # price is at index 2 in the struct
        
        # Check token balance
        balance = token.functions.balanceOf(request.requester_address).call()
        if balance < price:
            raise ValueError(f"Insufficient KTC balance. Required: {price}, Available: {balance}")
        
        workflow["steps"][-1]["status"] = "completed"
        workflow["steps"][-1]["details"] = {"balance_sufficient": True, "price": price}
        
        # Step 2: Submit access request on-chain
        workflow["steps"].append({"name": "blockchain_request", "status": "started"})
        
        # Get account from private key
        private_key = os.getenv("PRIVATE_KEY")
        account = w3.eth.account.from_key(private_key)
        
        # Approve tokens first (if acting on behalf of requester)
        if account.address == request.requester_address:
            approve_tx = token.functions.approve(registry_address, price).build_transaction({
                "from": account.address,
                "nonce": w3.eth.get_transaction_count(account.address),
                "gas": 100000,
                "gasPrice": w3.eth.gas_price
            })
            
            signed_approve = account.sign_transaction(approve_tx)
            approve_hash = w3.eth.send_raw_transaction(signed_approve.rawTransaction)
            w3.eth.wait_for_transaction_receipt(approve_hash)
        
        # Request access
        tx = registry.functions.requestAccess(request.data_id).build_transaction({
            "from": account.address,
            "nonce": w3.eth.get_transaction_count(account.address),
            "gas": 200000,
            "gasPrice": w3.eth.gas_price
        })
        
        signed_tx = account.sign_transaction(tx)
        tx_hash = w3.eth.send_raw_transaction(signed_tx.rawTransaction)
        receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
        
        # Get reqId from event logs
        req_id = None
        for log in registry.events.AccessRequested().process_receipt(receipt):
            req_id = log.args.reqId
        
        workflow["steps"][-1]["status"] = "completed"
        workflow["steps"][-1]["details"] = {
            "tx_hash": tx_hash.hex(),
            "req_id": req_id
        }
        
        # Step 3: Trigger AGI assessment
        workflow["steps"].append({"name": "agi_assessment", "status": "started"})
        
        # Publish event to Kafka for AGI Orchestrator
        producer.send('genomic-data-events', {
            "event_type": "ACCESS_REQUESTED",
            "data_id": request.data_id,
            "req_id": req_id,
            "requester": request.requester_address,
            "purpose": request.purpose
        })
        
        workflow["steps"][-1]["status"] = "completed"
        workflow["steps"][-1]["details"] = {"event_published": True}
        
        # Update workflow status - this is async so we mark as "processing"
        workflow["status"] = "processing"
        workflow["result"] = {
            "req_id": req_id,
            "tx_hash": tx_hash.hex(),
            "message": "Access request submitted and being processed by AGI"
        }
        
    except Exception as e:
        logger.error(f"Error in access request workflow: {str(e)}")
        workflow["status"] = "failed"
        workflow["error"] = str(e)
        if workflow["steps"] and workflow["steps"][-1]["status"] == "started":
            workflow["steps"][-1]["status"] = "failed"
            workflow["steps"][-1]["error"] = str(e)

async def process_quantum_computation(workflow_id: str, request: QuantumComputeRequest):
    """Process quantum computation workflow"""
    workflow = workflows[workflow_id]
    try:
        # Step 1: Verify quantum credits
        workflow["steps"].append({"name": "credit_verification", "status": "started"})
        
        # In a real implementation, verify credits from a database or blockchain
        # For demo, we'll just check the requested amount
        if request.quantum_credits < 1:
            raise ValueError("Insufficient quantum credits")
        
        workflow["steps"][-1]["status"] = "completed"
        workflow["steps"][-1]["details"] = {"credits_sufficient": True}
        
        # Step 2: Get quantum randomness for circuit initialization
        workflow["steps"].append({"name": "quantum_initialization", "status": "started"})
        qrng_response = requests.get(f"{QRNG_SERVICE}/random?length=16&format=hex")
        qrng_data = qrng_response.json()
        quantum_seed = qrng_data["data"]
        workflow["steps"][-1]["status"] = "completed"
        workflow["steps"][-1]["details"] = {"quantum_seed": quantum_seed}
        
        # Step 3: Submit quantum computation
        workflow["steps"].append({"name": "quantum_execution", "status": "started"})
        quantum_response = requests.post(
            f"{QUANTUM_COMPUTE}/execute",
            json={
                "algorithm": request.algorithm,
                "parameters": request.parameters,
                "seed": quantum_seed
            }
        )
        quantum_result = quantum_response.json()
        workflow["steps"][-1]["status"] = "completed"
        workflow["steps"][-1]["details"] = {"job_id": quantum_result.get("job_id")}
        
        # Step 4: Record computation on blockchain
        workflow["steps"].append({"name": "blockchain_record", "status": "started"})
        
        # In a real implementation, record the computation details on-chain
        # For demo, we'll just simulate this step
        
        workflow["steps"][-1]["status"] = "completed"
        workflow["steps"][-1]["details"] = {"recorded": True}
        
        # Update workflow status
        workflow["status"] = "completed"
        workflow["result"] = {
            "quantum_job_id": quantum_result.get("job_id"),
            "results": quantum_result.get("results", {}),
            "credits_used": request.quantum_credits
        }
        
    except Exception as e:
        logger.error(f"Error in quantum computation workflow: {str(e)}")
        workflow["status"] = "failed"
        workflow["error"] = str(e)
        if workflow["steps"] and workflow["steps"][-1]["status"] == "started":
            workflow["steps"][-1]["status"] = "failed"
            workflow["steps"][-1]["error"] = str(e)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
