"""
Enhanced AGI Orchestrator for Genomics + Blockchain + Quantum Stack

This service:
- Listens on Event Bus, not directly on-chain
- Performs Chain-of-Thought (CoT) reasoning for summarization & risk assessment
- Uses prompt templates stored on-chain for governance & audit
- Emits high-level "AGI_Decision" events back to Event Bus
"""

import os
import json
import asyncio
import logging
import time
import uuid
import subprocess
from typing import Dict, Any, Optional, List, Tuple
import aiohttp
import requests
from fastapi import FastAPI, BackgroundTasks, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from web3 import Web3
import openai
from dotenv import load_dotenv
import socketio
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("agi_orchestrator.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger("agi_orchestrator")

# Load environment variables
load_dotenv()

# Initialize Web3
w3 = Web3(Web3.HTTPProvider(os.getenv("RPC_URL")))
acct = w3.eth.account.from_key(os.getenv("PRIVATE_KEY"))
openai.api_key = os.getenv("OPENAI_API_KEY")

# Load ABI
try:
    ABI = json.load(open(os.getenv("ABI_PATH", "../../../blockchain/contracts/EnhancedGenomicDataRegistry.abi.json")))
    registry = w3.eth.contract(address=os.getenv("REGISTRY_ADDR"), abi=ABI)
    logger.info(f"Contract loaded at {os.getenv('REGISTRY_ADDR')}")
except Exception as e:
    logger.error(f"Failed to load contract: {e}")
    registry = None

# Initialize Socket.IO client for Event Bus
sio = socketio.AsyncClient()

# Initialize FastAPI app
app = FastAPI(title="Enhanced AGI Orchestrator")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class DataRegisteredEvent(BaseModel):
    ipfsHash: str
    owner: str
    metadata: str
    dataId: int
    merkleRoot: Optional[str] = None
    did: Optional[str] = None
    timestamp: Optional[int] = None
    id: Optional[str] = None

class AccessRequestedEvent(BaseModel):
    dataId: int
    requester: str
    reqId: int
    purpose: Optional[str] = None
    did: Optional[str] = None
    timestamp: Optional[int] = None
    id: Optional[str] = None

class AGIDecision(BaseModel):
    dataId: int
    reqId: Optional[int] = None
    decision: str
    reasoning: str
    confidence: float
    quantumSeed: int
    timestamp: int = Field(default_factory=lambda: int(time.time()))
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))

class AGISummary(BaseModel):
    dataId: int
    summary: str
    ipfsHash: str
    quantumSeed: int
    timestamp: int = Field(default_factory=lambda: int(time.time()))
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))

# In-memory cache for prompt templates
prompt_templates = {}
last_template_update = 0

# Event processing state
processing_events = set()
event_history = {}

# Utility: Generate quantum random seed
def generate_quantum_seed(bits=8) -> int:
    """Generate a quantum random seed using the quantum_random.py script"""
    try:
        seed_output = subprocess.check_output(
            ["python", "../quantum-utilities/quantum_random.py", str(bits)]
        ).strip()
        seed = int(seed_output.decode())
        logger.info(f"Generated quantum seed: {seed}")
        return seed
    except Exception as e:
        logger.error(f"Failed to generate quantum seed: {e}")
        # Fallback to pseudo-random
        import random
        return random.randint(0, 2**bits - 1)

# Utility: Check safety with quantum classifier
def check_safety(prompt: str) -> bool:
    """Check if a prompt is safe using the quantum_classifier.py script"""
    try:
        safety_output = subprocess.check_output(
            ["python", "../quantum-utilities/quantum_classifier.py", prompt]
        ).strip()
        is_safe = safety_output.decode() == "1"
        
        if not is_safe:
            logger.warning(f"Prompt classified as unsafe: {prompt[:100]}...")
        
        return is_safe
    except Exception as e:
        logger.error(f"Failed to run safety classifier: {e}")
        # Default to safe if classifier fails
        return True

# Utility: Pin JSON to IPFS
async def pin_json(obj: Dict[str, Any]) -> str:
    """Pin JSON object to IPFS and return CID"""
    try:
        # Use IPFS HTTP API
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{os.getenv('IPFS_API', 'http://localhost:5001')}/api/v0/add",
                data=json.dumps(obj).encode()
            ) as response:
                if response.status == 200:
                    result = await response.json()
                    logger.info(f"Pinned to IPFS: {result['Hash']}")
                    return result["Hash"]
                else:
                    error_text = await response.text()
                    logger.error(f"IPFS error: {error_text}")
                    return "QmErrorCID"
    except Exception as e:
        logger.error(f"Failed to pin to IPFS: {e}")
        return "QmErrorCID"

# Utility: Fetch prompt template from blockchain
async def get_prompt_template(prompt_type: str) -> Tuple[str, int]:
    """Get prompt template from blockchain or cache"""
    global prompt_templates, last_template_update
    
    # Check if we need to refresh templates (every 5 minutes)
    current_time = time.time()
    if current_time - last_template_update > 300:
        try:
            # Fetch templates from blockchain
            summarization_type = registry.functions.SUMMARIZATION_PROMPT().call()
            risk_assessment_type = registry.functions.RISK_ASSESSMENT_PROMPT().call()
            pipeline_suggestion_type = registry.functions.PIPELINE_SUGGESTION_PROMPT().call()
            
            # Update cache
            for prompt_type_hash, name in [
                (summarization_type, "SUMMARIZATION"),
                (risk_assessment_type, "RISK_ASSESSMENT"),
                (pipeline_suggestion_type, "PIPELINE_SUGGESTION")
            ]:
                template, version = registry.functions.getPromptTemplate(prompt_type_hash).call()
                prompt_templates[name] = (template, version)
            
            last_template_update = current_time
            logger.info("Updated prompt templates from blockchain")
        except Exception as e:
            logger.error(f"Failed to fetch prompt templates: {e}")
    
    # Return template from cache or default
    if prompt_type in prompt_templates:
        return prompt_templates[prompt_type]
    
    # Default templates if not in cache
    defaults = {
        "SUMMARIZATION": (
            "Summarize this genomic dataset stored at IPFS://{ipfsHash} owned by {owner}: "
            "outline coverage, species, file sizes, and potential applications. "
            "Keep your response under 500 words and focus on scientific relevance.",
            0
        ),
        "RISK_ASSESSMENT": (
            "User {requester} requests access to genomic dataset (ID: {dataId}) owned by {owner} "
            "with metadata: {metadata}. The dataset is stored at IPFS://{ipfsHash}. "
            "Assess privacy/risk implications and propose whether to approve access. "
            "Consider genomic data sensitivity, potential re-identification risks, and ethical considerations. "
            "Conclude with either 'RECOMMENDATION: APPROVE' or 'RECOMMENDATION: DENY' "
            "followed by a brief justification.",
            0
        ),
        "PIPELINE_SUGGESTION": (
            "For the genomic dataset at IPFS://{ipfsHash} with metadata {metadata}, "
            "suggest an optimal bioinformatics pipeline for analysis. "
            "Consider the data type, species, and potential research questions. "
            "Include recommended tools, parameters, and a step-by-step workflow.",
            0
        )
    }
    
    return defaults.get(prompt_type, ("No template available", 0))

# Chain-of-Thought helper
@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type((openai.error.APIError, openai.error.Timeout, openai.error.ServiceUnavailableError))
)
async def cog_thought(prompt: str, use_quantum_seed=True) -> Dict[str, Any]:
    """Generate AGI response with optional quantum seeding"""
    try:
        # Generate quantum seed if requested
        seed = None
        if use_quantum_seed:
            seed = generate_quantum_seed(8)
            # Add seed to prompt
            prompt = f"[seed={seed}] {prompt}"
        
        # Check safety with quantum classifier
        is_safe = check_safety(prompt)
        if not is_safe:
            return {
                "response": "This prompt was classified as potentially unsafe by our quantum safety system.",
                "safe": False,
                "seed": seed
            }
        
        # Call OpenAI API
        resp = await openai.ChatCompletion.acreate(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=[
                {"role": "system", "content": "You are a genomics AGI specialized in analyzing genomic datasets and assessing privacy implications."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7
        )
        
        response_text = resp.choices[0].message.content.strip()
        logger.info(f"Generated response for prompt: {prompt[:50]}...")
        
        return {
            "response": response_text,
            "safe": True,
            "seed": seed,
            "usage": resp.usage.to_dict() if hasattr(resp, 'usage') else None,
            "model": resp.model
        }
    
    except Exception as e:
        logger.error(f"Error in cog_thought: {e}")
        return {
            "response": f"Error generating response: {str(e)}",
            "safe": False,
            "seed": seed if 'seed' in locals() else None,
            "error": str(e)
        }

# Process DataRegistered event
async def process_data_registered(event: DataRegisteredEvent):
    """Process a DataRegistered event and generate a summary"""
    event_id = event.id or str(uuid.uuid4())
    
    if event_id in processing_events:
        logger.warning(f"Already processing event {event_id}")
        return
    
    processing_events.add(event_id)
    
    try:
        logger.info(f"Processing DataRegistered event: {event.dataId}")
        
        # Get prompt template
        template, version = await get_prompt_template("SUMMARIZATION")
        
        # Format prompt with event data
        metadata_obj = json.loads(event.metadata) if isinstance(event.metadata, str) else event.metadata
        
        prompt = template.format(
            ipfsHash=event.ipfsHash,
            owner=event.owner,
            metadata=json.dumps(metadata_obj, indent=2),
            dataId=event.dataId
        )
        
        # Generate summary with AGI
        cog_result = await cog_thought(prompt)
        
        if not cog_result["safe"]:
            logger.warning(f"Unsafe prompt detected for DataRegistered event {event.dataId}")
            return
        
        summary = cog_result["response"]
        quantum_seed = cog_result["seed"] or 0
        
        # Prepare summary object
        summary_obj = {
            "dataId": event.dataId,
            "owner": event.owner,
            "ipfsHash": event.ipfsHash,
            "summary": summary,
            "metadata": metadata_obj,
            "quantumSeed": quantum_seed,
            "timestamp": int(time.time())
        }
        
        # Pin summary to IPFS
        cid = await pin_json(summary_obj)
        
        # Emit DataSummarized event on-chain
        if registry:
            try:
                tx = registry.functions.emitDataSummarized(
                    event.dataId, cid, quantum_seed
                ).build_transaction({
                    "from": acct.address,
                    "nonce": w3.eth.get_transaction_count(acct.address),
                    "gas": 200000,
                    "gasPrice": w3.eth.gas_price
                })
                
                signed = acct.sign_transaction(tx)
                tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                logger.info(f"DataSummarized tx sent: {tx_hash.hex()}")
                
                # Wait for transaction receipt
                receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
                logger.info(f"DataSummarized tx mined: {receipt.transactionHash.hex()}")
            
            except Exception as e:
                logger.error(f"Failed to emit DataSummarized on-chain: {e}")
        
        # Publish AGI summary to Event Bus
        agi_summary = AGISummary(
            dataId=event.dataId,
            summary=summary,
            ipfsHash=event.ipfsHash,
            quantumSeed=quantum_seed
        )
        
        await publish_to_event_bus("agi:summary", agi_summary.dict())
        logger.info(f"Published AGI summary for dataset {event.dataId}")
    
    except Exception as e:
        logger.error(f"Error processing DataRegistered event: {e}")
    
    finally:
        processing_events.discard(event_id)

# Process AccessRequested event
async def process_access_requested(event: AccessRequestedEvent):
    """Process an AccessRequested event and make an access decision"""
    event_id = event.id or str(uuid.uuid4())
    
    if event_id in processing_events:
        logger.warning(f"Already processing event {event_id}")
        return
    
    processing_events.add(event_id)
    
    try:
        logger.info(f"Processing AccessRequested event: dataId={event.dataId}, reqId={event.reqId}")
        
        # Get dataset details
        dataset = None
        if registry:
            try:
                dataset = registry.functions.datasets(event.dataId).call()
                owner = dataset[0]
                ipfs_hash = dataset[1]
                metadata = dataset[2]
            except Exception as e:
                logger.error(f"Failed to get dataset {event.dataId}: {e}")
                owner = "Unknown"
                ipfs_hash = "Unknown"
                metadata = "{}"
        else:
            # Fallback if registry not available
            owner = "Unknown"
            ipfs_hash = "Unknown"
            metadata = "{}"
        
        # Get prompt template
        template, version = await get_prompt_template("RISK_ASSESSMENT")
        
        # Format prompt with event data
        try:
            metadata_obj = json.loads(metadata) if isinstance(metadata, str) else metadata
        except:
            metadata_obj = {}
        
        purpose = event.purpose or "research"
        
        prompt = template.format(
            dataId=event.dataId,
            requester=event.requester,
            owner=owner,
            ipfsHash=ipfs_hash,
            metadata=json.dumps(metadata_obj, indent=2),
            purpose=purpose,
            reqId=event.reqId
        )
        
        # Generate assessment with AGI
        cog_result = await cog_thought(prompt)
        
        if not cog_result["safe"]:
            logger.warning(f"Unsafe prompt detected for AccessRequested event {event.reqId}")
            return
        
        assessment = cog_result["response"]
        quantum_seed = cog_result["seed"] or 0
        
        # Determine if AGI approves
        should_approve = "RECOMMENDATION: APPROVE" in assessment.upper()
        
        # Prepare assessment object
        assessment_obj = {
            "dataId": event.dataId,
            "reqId": event.reqId,
            "requester": event.requester,
            "assessment": assessment,
            "approved": should_approve,
            "quantumSeed": quantum_seed,
            "timestamp": int(time.time())
        }
        
        # Pin assessment to IPFS
        cid = await pin_json(assessment_obj)
        
        # Emit on-chain event
        if registry:
            try:
                if should_approve:
                    # Emit AccessApproved event
                    tx = registry.functions.approveAccess(
                        event.dataId, event.reqId, cid, quantum_seed
                    ).build_transaction({
                        "from": acct.address,
                        "nonce": w3.eth.get_transaction_count(acct.address),
                        "gas": 200000,
                        "gasPrice": w3.eth.gas_price
                    })
                else:
                    # Emit AccessDenied event
                    tx = registry.functions.denyAccess(
                        event.dataId, event.reqId, assessment[:100], quantum_seed
                    ).build_transaction({
                        "from": acct.address,
                        "nonce": w3.eth.get_transaction_count(acct.address),
                        "gas": 200000,
                        "gasPrice": w3.eth.gas_price
                    })
                
                signed = acct.sign_transaction(tx)
                tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                logger.info(f"Access{'Approved' if should_approve else 'Denied'} tx sent: {tx_hash.hex()}")
                
                # Wait for transaction receipt
                receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
                logger.info(f"Access{'Approved' if should_approve else 'Denied'} tx mined: {receipt.transactionHash.hex()}")
            
            except Exception as e:
                logger.error(f"Failed to emit Access{'Approved' if should_approve else 'Denied'} on-chain: {e}")
        
        # Publish AGI decision to Event Bus
        agi_decision = AGIDecision(
            dataId=event.dataId,
            reqId=event.reqId,
            decision="APPROVE" if should_approve else "DENY",
            reasoning=assessment,
            confidence=0.85,  # Placeholder confidence value
            quantumSeed=quantum_seed
        )
        
        await publish_to_event_bus("agi:decision", agi_decision.dict())
        logger.info(f"Published AGI decision for request {event.reqId}: {'APPROVE' if should_approve else 'DENY'}")
    
    except Exception as e:
        logger.error(f"Error processing AccessRequested event: {e}")
    
    finally:
        processing_events.discard(event_id)

# Publish to Event Bus
async def publish_to_event_bus(topic: str, event: Dict[str, Any]):
    """Publish an event to the Event Bus"""
    try:
        # Add ID and timestamp if not present
        if "id" not in event:
            event["id"] = str(uuid.uuid4())
        if "timestamp" not in event:
            event["timestamp"] = int(time.time())
        
        # Use Socket.IO client
        await sio.emit("publish", {"topic": topic, "event": event})
        logger.info(f"Published event to {topic}: {event['id']}")
        
        # Also store in event history
        if topic not in event_history:
            event_history[topic] = []
        event_history[topic].append(event)
        
        # Trim history if needed
        if len(event_history[topic]) > 100:
            event_history[topic] = event_history[topic][-100:]
    
    except Exception as e:
        logger.error(f"Failed to publish to Event Bus: {e}")
        
        # Fallback to HTTP API
        try:
            event_bus_url = os.getenv("EVENT_BUS_URL", "http://localhost:3000/api/events")
            response = requests.post(f"{event_bus_url}/{topic}", json=event)
            if response.status_code == 201:
                logger.info(f"Published event to {topic} via HTTP: {response.json().get('id')}")
            else:
                logger.error(f"HTTP publish failed: {response.status_code} {response.text}")
        except Exception as e2:
            logger.error(f"HTTP fallback also failed: {e2}")

# Socket.IO event handlers
@sio.event
async def connect():
    logger.info("Connected to Event Bus")
    await sio.emit("subscribe", [
        "data:registered",
        "access:requested"
    ])

@sio.event
async def disconnect():
    logger.info("Disconnected from Event Bus")

@sio.event
async def event(data):
    topic = data.get("topic")
    event = data.get("event")
    
    if not topic or not event:
        logger.warning("Received invalid event data")
        return
    
    logger.info(f"Received event from {topic}: {event.get('id')}")
    
    if topic == "data:registered":
        try:
            await process_data_registered(DataRegisteredEvent(**event))
        except Exception as e:
            logger.error(f"Error processing data:registered event: {e}")
    
    elif topic == "access:requested":
        try:
            await process_access_requested(AccessRequestedEvent(**event))
        except Exception as e:
            logger.error(f"Error processing access:requested event: {e}")

# API endpoints
@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "name": "Enhanced AGI Orchestrator for Genomics + Blockchain + Quantum Stack",
        "status": "running",
        "contract": os.getenv("REGISTRY_ADDR", "Not configured"),
        "event_bus": os.getenv("EVENT_BUS_URL", "Not configured")
    }

@app.get("/health")
async def health():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "connected_to_event_bus": sio.connected,
        "contract_loaded": registry is not None,
        "processing_events": len(processing_events),
        "event_history_size": {topic: len(events) for topic, events in event_history.items()}
    }

@app.post("/events/data-registered")
async def manual_data_registered(event: DataRegisteredEvent, background_tasks: BackgroundTasks):
    """Manually trigger processing of a DataRegistered event"""
    logger.info(f"Manual DataRegistered event: {event.dataId}")
    background_tasks.add_task(process_data_registered, event)
    return {"status": "processing", "dataId": event.dataId}

@app.post("/events/access-requested")
async def manual_access_requested(event: AccessRequestedEvent, background_tasks: BackgroundTasks):
    """Manually trigger processing of an AccessRequested event"""
    logger.info(f"Manual AccessRequested event: {event.dataId}, {event.reqId}")
    background_tasks.add_task(process_access_requested, event)
    return {"status": "processing", "dataId": event.dataId, "reqId": event.reqId}

@app.get("/templates")
async def get_templates():
    """Get all prompt templates"""
    templates = {}
    for template_type in ["SUMMARIZATION", "RISK_ASSESSMENT", "PIPELINE_SUGGESTION"]:
        template, version = await get_prompt_template(template_type)
        templates[template_type] = {
            "template": template,
            "version": version
        }
    return templates

@app.get("/history/{topic}")
async def get_history(topic: str):
    """Get event history for a topic"""
    if topic not in event_history:
        return {"topic": topic, "events": []}
    return {"topic": topic, "events": event_history[topic]}

# Connect to Event Bus on startup
@app.on_event("startup")
async def startup():
    """Start background tasks on application startup"""
    # Connect to Event Bus
    event_bus_url = os.getenv("EVENT_BUS_URL", "http://localhost:3000")
    try:
        await sio.connect(event_bus_url)
        logger.info(f"Connected to Event Bus at {event_bus_url}")
    except Exception as e:
        logger.error(f"Failed to connect to Event Bus: {e}")

# Disconnect from Event Bus on shutdown
@app.on_event("shutdown")
async def shutdown():
    """Cleanup on application shutdown"""
    if sio.connected:
        await sio.disconnect()
        logger.info("Disconnected from Event Bus")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)