import os
import json
import asyncio
import subprocess
from fastapi import FastAPI, BackgroundTasks
from pydantic import BaseModel
from web3 import Web3
import openai
import ipfshttpclient
from dotenv import load_dotenv
import logging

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

# Connect to IPFS
try:
    ipfs = ipfshttpclient.connect(os.getenv("IPFS_API", "/ip4/127.0.0.1/tcp/5001/http"))
    logger.info("Connected to IPFS")
except Exception as e:
    logger.error(f"Failed to connect to IPFS: {e}")
    ipfs = None

# Load ABI
try:
    ABI = json.load(open(os.getenv("ABI_PATH", "GenomicDataRegistry.abi.json")))
    registry = w3.eth.contract(address=os.getenv("REGISTRY_ADDR"), abi=ABI)
    logger.info(f"Contract loaded at {os.getenv('REGISTRY_ADDR')}")
except Exception as e:
    logger.error(f"Failed to load contract: {e}")
    registry = None

app = FastAPI(title="AGI Orchestrator")

# Models
class DataRegisteredEvent(BaseModel):
    dataId: int
    owner: str
    ipfsHash: str

class AccessRequestedEvent(BaseModel):
    dataId: int
    reqId: int
    user: str

# Utility: pin JSON to IPFS
def pin_json(obj) -> str:
    """Pin JSON object to IPFS and return CID"""
    if ipfs is None:
        logger.warning("IPFS not connected, returning dummy CID")
        return "QmDummyCIDForTestingPurposes"
    
    try:
        res = ipfs.add_json(obj)
        logger.info(f"Pinned to IPFS: {res}")
        return res  # returns CID
    except Exception as e:
        logger.error(f"Failed to pin to IPFS: {e}")
        return "QmErrorCID"

# Chain-of-Thought helper
async def cog_thought(prompt: str, use_quantum_seed=True) -> str:
    """Generate AGI response with optional quantum seeding"""
    try:
        # Generate quantum seed if requested
        seed = None
        if use_quantum_seed:
            try:
                seed_output = subprocess.check_output(
                    ["python", "../quantum/quantum_random.py", "8"]
                ).strip()
                seed = seed_output.decode()
                logger.info(f"Generated quantum seed: {seed}")
                # Add seed to prompt
                prompt = f"[seed={seed}] {prompt}"
            except Exception as e:
                logger.error(f"Failed to generate quantum seed: {e}")
        
        # Check safety with quantum classifier
        try:
            safety_output = subprocess.check_output(
                ["python", "../quantum/quantum_classifier.py", prompt]
            ).strip()
            is_safe = safety_output.decode() == "1"
            
            if not is_safe:
                logger.warning(f"Prompt classified as unsafe: {prompt}")
                return "This prompt was classified as potentially unsafe by our quantum safety system."
        except Exception as e:
            logger.error(f"Failed to run safety classifier: {e}")
        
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
        return response_text
    
    except Exception as e:
        logger.error(f"Error in cog_thought: {e}")
        return f"Error generating response: {str(e)}"

# Watcher: new DataRegistered → summarize
async def watch_data_registered():
    """Watch for DataRegistered events and generate summaries"""
    if registry is None:
        logger.error("Registry contract not initialized")
        return
    
    logger.info("Starting DataRegistered watcher")
    event_filter = registry.events.DataRegistered.createFilter(fromBlock="latest")
    
    while True:
        try:
            for ev in event_filter.get_new_entries():
                logger.info(f"New DataRegistered event: {ev}")
                data_id = ev.args.dataId
                owner = ev.args.owner
                ipfs_data_hash = ev.args.ipfsHash
                
                # Ask AGI to summarize
                prompt = (
                    f"Summarize this genomic dataset stored at IPFS://{ipfs_data_hash} "
                    f"owned by {owner}: outline coverage, species, file sizes, and potential applications. "
                    f"Keep your response under 500 words and focus on scientific relevance."
                )
                
                summary = await cog_thought(prompt)
                
                # Pin summary to IPFS
                cid = pin_json({
                    "dataId": data_id,
                    "owner": owner,
                    "ipfsHash": ipfs_data_hash,
                    "summary": summary,
                    "timestamp": w3.eth.get_block('latest').timestamp
                })
                
                # Emit DataSummarized event
                try:
                    tx = registry.functions.emitDataSummarized(
                        data_id, cid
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
                    logger.error(f"Failed to emit DataSummarized: {e}")
            
            await asyncio.sleep(10)
        
        except Exception as e:
            logger.error(f"Error in watch_data_registered: {e}")
            await asyncio.sleep(30)  # Longer sleep on error

# Watcher: new AccessRequested → risk assess + approve
async def watch_access_requested():
    """Watch for AccessRequested events and perform risk assessment"""
    if registry is None:
        logger.error("Registry contract not initialized")
        return
    
    logger.info("Starting AccessRequested watcher")
    event_filter = registry.events.AccessRequested.createFilter(fromBlock="latest")
    
    while True:
        try:
            for ev in event_filter.get_new_entries():
                logger.info(f"New AccessRequested event: {ev}")
                data_id = ev.args.dataId
                req_id = ev.args.reqId
                user = ev.args.user
                
                # Get dataset details
                try:
                    dataset = registry.functions.datasets(data_id).call()
                    owner = dataset[0]
                    ipfs_hash = dataset[1]
                    metadata = dataset[2]
                except Exception as e:
                    logger.error(f"Failed to get dataset {data_id}: {e}")
                    continue
                
                # Ask AGI for risk assessment
                prompt = (
                    f"User {user} requests access to genomic dataset (ID: {data_id}) "
                    f"owned by {owner} with metadata: {metadata}. "
                    f"The dataset is stored at IPFS://{ipfs_hash}. "
                    f"Assess privacy/risk implications and propose whether to approve access. "
                    f"Consider genomic data sensitivity, potential re-identification risks, "
                    f"and ethical considerations. "
                    f"Conclude with either 'RECOMMENDATION: APPROVE' or 'RECOMMENDATION: DENY' "
                    f"followed by a brief justification."
                )
                
                assessment = await cog_thought(prompt)
                
                # Determine if AGI approves
                should_approve = "RECOMMENDATION: APPROVE" in assessment.upper()
                
                # Pin assessment to IPFS
                assessment_obj = {
                    "dataId": data_id,
                    "reqId": req_id,
                    "user": user,
                    "assessment": assessment,
                    "approved": should_approve,
                    "timestamp": w3.eth.get_block('latest').timestamp
                }
                
                cid = pin_json(assessment_obj)
                
                # Emit AccessApproved event
                try:
                    tx = registry.functions.emitAccessApproved(
                        data_id, req_id, cid
                    ).build_transaction({
                        "from": acct.address,
                        "nonce": w3.eth.get_transaction_count(acct.address),
                        "gas": 200000,
                        "gasPrice": w3.eth.gas_price
                    })
                    
                    signed = acct.sign_transaction(tx)
                    tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                    logger.info(f"AccessApproved tx sent: {tx_hash.hex()}")
                    
                    # Wait for transaction receipt
                    receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
                    logger.info(f"AccessApproved tx mined: {receipt.transactionHash.hex()}")
                
                except Exception as e:
                    logger.error(f"Failed to emit AccessApproved: {e}")
                
                # If AGI approves, grant access
                if should_approve:
                    try:
                        tx = registry.functions.grantAccess(
                            data_id, req_id, cid
                        ).build_transaction({
                            "from": acct.address,
                            "nonce": w3.eth.get_transaction_count(acct.address),
                            "gas": 200000,
                            "gasPrice": w3.eth.gas_price
                        })
                        
                        signed = acct.sign_transaction(tx)
                        tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                        logger.info(f"GrantAccess tx sent: {tx_hash.hex()}")
                        
                        # Wait for transaction receipt
                        receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
                        logger.info(f"GrantAccess tx mined: {receipt.transactionHash.hex()}")
                    
                    except Exception as e:
                        logger.error(f"Failed to grant access: {e}")
            
            await asyncio.sleep(10)
        
        except Exception as e:
            logger.error(f"Error in watch_access_requested: {e}")
            await asyncio.sleep(30)  # Longer sleep on error

# API endpoints
@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "name": "AGI Orchestrator for Genomics + Blockchain + Quantum Stack",
        "status": "running",
        "contract": os.getenv("REGISTRY_ADDR", "Not configured")
    }

@app.post("/events/data-registered")
async def manual_data_registered(event: DataRegisteredEvent, background_tasks: BackgroundTasks):
    """Manually trigger processing of a DataRegistered event"""
    logger.info(f"Manual DataRegistered event: {event}")
    
    async def process():
        # Ask AGI to summarize
        prompt = (
            f"Summarize this genomic dataset stored at IPFS://{event.ipfsHash} "
            f"owned by {event.owner}: outline coverage, species, file sizes, and potential applications. "
            f"Keep your response under 500 words and focus on scientific relevance."
        )
        
        summary = await cog_thought(prompt)
        
        # Pin summary to IPFS
        cid = pin_json({
            "dataId": event.dataId,
            "owner": event.owner,
            "ipfsHash": event.ipfsHash,
            "summary": summary,
            "timestamp": w3.eth.get_block('latest').timestamp
        })
        
        # Emit DataSummarized event if contract is available
        if registry:
            try:
                tx = registry.functions.emitDataSummarized(
                    event.dataId, cid
                ).build_transaction({
                    "from": acct.address,
                    "nonce": w3.eth.get_transaction_count(acct.address),
                    "gas": 200000,
                    "gasPrice": w3.eth.gas_price
                })
                
                signed = acct.sign_transaction(tx)
                tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                logger.info(f"DataSummarized tx sent: {tx_hash.hex()}")
            
            except Exception as e:
                logger.error(f"Failed to emit DataSummarized: {e}")
        
        return {"dataId": event.dataId, "summaryCID": cid, "summary": summary}
    
    background_tasks.add_task(process)
    return {"status": "processing", "dataId": event.dataId}

@app.post("/events/access-requested")
async def manual_access_requested(event: AccessRequestedEvent, background_tasks: BackgroundTasks):
    """Manually trigger processing of an AccessRequested event"""
    logger.info(f"Manual AccessRequested event: {event}")
    
    async def process():
        # Get dataset details if contract is available
        metadata = "Unknown metadata"
        ipfs_hash = "Unknown IPFS hash"
        owner = "Unknown owner"
        
        if registry:
            try:
                dataset = registry.functions.datasets(event.dataId).call()
                owner = dataset[0]
                ipfs_hash = dataset[1]
                metadata = dataset[2]
            except Exception as e:
                logger.error(f"Failed to get dataset {event.dataId}: {e}")
        
        # Ask AGI for risk assessment
        prompt = (
            f"User {event.user} requests access to genomic dataset (ID: {event.dataId}) "
            f"owned by {owner} with metadata: {metadata}. "
            f"The dataset is stored at IPFS://{ipfs_hash}. "
            f"Assess privacy/risk implications and propose whether to approve access. "
            f"Consider genomic data sensitivity, potential re-identification risks, "
            f"and ethical considerations. "
            f"Conclude with either 'RECOMMENDATION: APPROVE' or 'RECOMMENDATION: DENY' "
            f"followed by a brief justification."
        )
        
        assessment = await cog_thought(prompt)
        
        # Determine if AGI approves
        should_approve = "RECOMMENDATION: APPROVE" in assessment.upper()
        
        # Pin assessment to IPFS
        assessment_obj = {
            "dataId": event.dataId,
            "reqId": event.reqId,
            "user": event.user,
            "assessment": assessment,
            "approved": should_approve,
            "timestamp": w3.eth.get_block('latest').timestamp if w3 else 0
        }
        
        cid = pin_json(assessment_obj)
        
        # Emit events and grant access if contract is available
        if registry:
            try:
                # Emit AccessApproved
                tx = registry.functions.emitAccessApproved(
                    event.dataId, event.reqId, cid
                ).build_transaction({
                    "from": acct.address,
                    "nonce": w3.eth.get_transaction_count(acct.address),
                    "gas": 200000,
                    "gasPrice": w3.eth.gas_price
                })
                
                signed = acct.sign_transaction(tx)
                tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                logger.info(f"AccessApproved tx sent: {tx_hash.hex()}")
                
                # Grant access if approved
                if should_approve:
                    tx = registry.functions.grantAccess(
                        event.dataId, event.reqId, cid
                    ).build_transaction({
                        "from": acct.address,
                        "nonce": w3.eth.get_transaction_count(acct.address),
                        "gas": 200000,
                        "gasPrice": w3.eth.gas_price
                    })
                    
                    signed = acct.sign_transaction(tx)
                    tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                    logger.info(f"GrantAccess tx sent: {tx_hash.hex()}")
            
            except Exception as e:
                logger.error(f"Failed to process on-chain actions: {e}")
        
        return {
            "dataId": event.dataId,
            "reqId": event.reqId,
            "assessmentCID": cid,
            "assessment": assessment,
            "approved": should_approve
        }
    
    background_tasks.add_task(process)
    return {"status": "processing", "dataId": event.dataId, "reqId": event.reqId}

@app.on_event("startup")
async def startup():
    """Start background tasks on application startup"""
    if registry:
        # Launch watchers
        asyncio.create_task(watch_data_registered())
        asyncio.create_task(watch_access_requested())
        logger.info("Started blockchain event watchers")
    else:
        logger.warning("Registry contract not initialized, watchers not started")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)import os
import json
import asyncio
import subprocess
from fastapi import FastAPI, BackgroundTasks
from pydantic import BaseModel
from web3 import Web3
import openai
import ipfshttpclient
from dotenv import load_dotenv
import logging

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

# Connect to IPFS
try:
    ipfs = ipfshttpclient.connect(os.getenv("IPFS_API", "/ip4/127.0.0.1/tcp/5001/http"))
    logger.info("Connected to IPFS")
except Exception as e:
    logger.error(f"Failed to connect to IPFS: {e}")
    ipfs = None

# Load ABI
try:
    ABI = json.load(open(os.getenv("ABI_PATH", "GenomicDataRegistry.abi.json")))
    registry = w3.eth.contract(address=os.getenv("REGISTRY_ADDR"), abi=ABI)
    logger.info(f"Contract loaded at {os.getenv('REGISTRY_ADDR')}")
except Exception as e:
    logger.error(f"Failed to load contract: {e}")
    registry = None

app = FastAPI(title="AGI Orchestrator")

# Models
class DataRegisteredEvent(BaseModel):
    dataId: int
    owner: str
    ipfsHash: str

class AccessRequestedEvent(BaseModel):
    dataId: int
    reqId: int
    user: str

# Utility: pin JSON to IPFS
def pin_json(obj) -> str:
    """Pin JSON object to IPFS and return CID"""
    if ipfs is None:
        logger.warning("IPFS not connected, returning dummy CID")
        return "QmDummyCIDForTestingPurposes"
    
    try:
        res = ipfs.add_json(obj)
        logger.info(f"Pinned to IPFS: {res}")
        return res  # returns CID
    except Exception as e:
        logger.error(f"Failed to pin to IPFS: {e}")
        return "QmErrorCID"

# Chain-of-Thought helper
async def cog_thought(prompt: str, use_quantum_seed=True) -> str:
    """Generate AGI response with optional quantum seeding"""
    try:
        # Generate quantum seed if requested
        seed = None
        if use_quantum_seed:
            try:
                seed_output = subprocess.check_output(
                    ["python", "../quantum/quantum_random.py", "8"]
                ).strip()
                seed = seed_output.decode()
                logger.info(f"Generated quantum seed: {seed}")
                # Add seed to prompt
                prompt = f"[seed={seed}] {prompt}"
            except Exception as e:
                logger.error(f"Failed to generate quantum seed: {e}")
        
        # Check safety with quantum classifier
        try:
            safety_output = subprocess.check_output(
                ["python", "../quantum/quantum_classifier.py", prompt]
            ).strip()
            is_safe = safety_output.decode() == "1"
            
            if not is_safe:
                logger.warning(f"Prompt classified as unsafe: {prompt}")
                return "This prompt was classified as potentially unsafe by our quantum safety system."
        except Exception as e:
            logger.error(f"Failed to run safety classifier: {e}")
        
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
        return response_text
    
    except Exception as e:
        logger.error(f"Error in cog_thought: {e}")
        return f"Error generating response: {str(e)}"

# Watcher: new DataRegistered → summarize
async def watch_data_registered():
    """Watch for DataRegistered events and generate summaries"""
    if registry is None:
        logger.error("Registry contract not initialized")
        return
    
    logger.info("Starting DataRegistered watcher")
    event_filter = registry.events.DataRegistered.createFilter(fromBlock="latest")
    
    while True:
        try:
            for ev in event_filter.get_new_entries():
                logger.info(f"New DataRegistered event: {ev}")
                data_id = ev.args.dataId
                owner = ev.args.owner
                ipfs_data_hash = ev.args.ipfsHash
                
                # Ask AGI to summarize
                prompt = (
                    f"Summarize this genomic dataset stored at IPFS://{ipfs_data_hash} "
                    f"owned by {owner}: outline coverage, species, file sizes, and potential applications. "
                    f"Keep your response under 500 words and focus on scientific relevance."
                )
                
                summary = await cog_thought(prompt)
                
                # Pin summary to IPFS
                cid = pin_json({
                    "dataId": data_id,
                    "owner": owner,
                    "ipfsHash": ipfs_data_hash,
                    "summary": summary,
                    "timestamp": w3.eth.get_block('latest').timestamp
                })
                
                # Emit DataSummarized event
                try:
                    tx = registry.functions.emitDataSummarized(
                        data_id, cid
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
                    logger.error(f"Failed to emit DataSummarized: {e}")
            
            await asyncio.sleep(10)
        
        except Exception as e:
            logger.error(f"Error in watch_data_registered: {e}")
            await asyncio.sleep(30)  # Longer sleep on error

# Watcher: new AccessRequested → risk assess + approve
async def watch_access_requested():
    """Watch for AccessRequested events and perform risk assessment"""
    if registry is None:
        logger.error("Registry contract not initialized")
        return
    
    logger.info("Starting AccessRequested watcher")
    event_filter = registry.events.AccessRequested.createFilter(fromBlock="latest")
    
    while True:
        try:
            for ev in event_filter.get_new_entries():
                logger.info(f"New AccessRequested event: {ev}")
                data_id = ev.args.dataId
                req_id = ev.args.reqId
                user = ev.args.user
                
                # Get dataset details
                try:
                    dataset = registry.functions.datasets(data_id).call()
                    owner = dataset[0]
                    ipfs_hash = dataset[1]
                    metadata = dataset[2]
                except Exception as e:
                    logger.error(f"Failed to get dataset {data_id}: {e}")
                    continue
                
                # Ask AGI for risk assessment
                prompt = (
                    f"User {user} requests access to genomic dataset (ID: {data_id}) "
                    f"owned by {owner} with metadata: {metadata}. "
                    f"The dataset is stored at IPFS://{ipfs_hash}. "
                    f"Assess privacy/risk implications and propose whether to approve access. "
                    f"Consider genomic data sensitivity, potential re-identification risks, "
                    f"and ethical considerations. "
                    f"Conclude with either 'RECOMMENDATION: APPROVE' or 'RECOMMENDATION: DENY' "
                    f"followed by a brief justification."
                )
                
                assessment = await cog_thought(prompt)
                
                # Determine if AGI approves
                should_approve = "RECOMMENDATION: APPROVE" in assessment.upper()
                
                # Pin assessment to IPFS
                assessment_obj = {
                    "dataId": data_id,
                    "reqId": req_id,
                    "user": user,
                    "assessment": assessment,
                    "approved": should_approve,
                    "timestamp": w3.eth.get_block('latest').timestamp
                }
                
                cid = pin_json(assessment_obj)
                
                # Emit AccessApproved event
                try:
                    tx = registry.functions.emitAccessApproved(
                        data_id, req_id, cid
                    ).build_transaction({
                        "from": acct.address,
                        "nonce": w3.eth.get_transaction_count(acct.address),
                        "gas": 200000,
                        "gasPrice": w3.eth.gas_price
                    })
                    
                    signed = acct.sign_transaction(tx)
                    tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                    logger.info(f"AccessApproved tx sent: {tx_hash.hex()}")
                    
                    # Wait for transaction receipt
                    receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
                    logger.info(f"AccessApproved tx mined: {receipt.transactionHash.hex()}")
                
                except Exception as e:
                    logger.error(f"Failed to emit AccessApproved: {e}")
                
                # If AGI approves, grant access
                if should_approve:
                    try:
                        tx = registry.functions.grantAccess(
                            data_id, req_id, cid
                        ).build_transaction({
                            "from": acct.address,
                            "nonce": w3.eth.get_transaction_count(acct.address),
                            "gas": 200000,
                            "gasPrice": w3.eth.gas_price
                        })
                        
                        signed = acct.sign_transaction(tx)
                        tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                        logger.info(f"GrantAccess tx sent: {tx_hash.hex()}")
                        
                        # Wait for transaction receipt
                        receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
                        logger.info(f"GrantAccess tx mined: {receipt.transactionHash.hex()}")
                    
                    except Exception as e:
                        logger.error(f"Failed to grant access: {e}")
            
            await asyncio.sleep(10)
        
        except Exception as e:
            logger.error(f"Error in watch_access_requested: {e}")
            await asyncio.sleep(30)  # Longer sleep on error

# API endpoints
@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "name": "AGI Orchestrator for Genomics + Blockchain + Quantum Stack",
        "status": "running",
        "contract": os.getenv("REGISTRY_ADDR", "Not configured")
    }

@app.post("/events/data-registered")
async def manual_data_registered(event: DataRegisteredEvent, background_tasks: BackgroundTasks):
    """Manually trigger processing of a DataRegistered event"""
    logger.info(f"Manual DataRegistered event: {event}")
    
    async def process():
        # Ask AGI to summarize
        prompt = (
            f"Summarize this genomic dataset stored at IPFS://{event.ipfsHash} "
            f"owned by {event.owner}: outline coverage, species, file sizes, and potential applications. "
            f"Keep your response under 500 words and focus on scientific relevance."
        )
        
        summary = await cog_thought(prompt)
        
        # Pin summary to IPFS
        cid = pin_json({
            "dataId": event.dataId,
            "owner": event.owner,
            "ipfsHash": event.ipfsHash,
            "summary": summary,
            "timestamp": w3.eth.get_block('latest').timestamp
        })
        
        # Emit DataSummarized event if contract is available
        if registry:
            try:
                tx = registry.functions.emitDataSummarized(
                    event.dataId, cid
                ).build_transaction({
                    "from": acct.address,
                    "nonce": w3.eth.get_transaction_count(acct.address),
                    "gas": 200000,
                    "gasPrice": w3.eth.gas_price
                })
                
                signed = acct.sign_transaction(tx)
                tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                logger.info(f"DataSummarized tx sent: {tx_hash.hex()}")
            
            except Exception as e:
                logger.error(f"Failed to emit DataSummarized: {e}")
        
        return {"dataId": event.dataId, "summaryCID": cid, "summary": summary}
    
    background_tasks.add_task(process)
    return {"status": "processing", "dataId": event.dataId}

@app.post("/events/access-requested")
async def manual_access_requested(event: AccessRequestedEvent, background_tasks: BackgroundTasks):
    """Manually trigger processing of an AccessRequested event"""
    logger.info(f"Manual AccessRequested event: {event}")
    
    async def process():
        # Get dataset details if contract is available
        metadata = "Unknown metadata"
        ipfs_hash = "Unknown IPFS hash"
        owner = "Unknown owner"
        
        if registry:
            try:
                dataset = registry.functions.datasets(event.dataId).call()
                owner = dataset[0]
                ipfs_hash = dataset[1]
                metadata = dataset[2]
            except Exception as e:
                logger.error(f"Failed to get dataset {event.dataId}: {e}")
        
        # Ask AGI for risk assessment
        prompt = (
            f"User {event.user} requests access to genomic dataset (ID: {event.dataId}) "
            f"owned by {owner} with metadata: {metadata}. "
            f"The dataset is stored at IPFS://{ipfs_hash}. "
            f"Assess privacy/risk implications and propose whether to approve access. "
            f"Consider genomic data sensitivity, potential re-identification risks, "
            f"and ethical considerations. "
            f"Conclude with either 'RECOMMENDATION: APPROVE' or 'RECOMMENDATION: DENY' "
            f"followed by a brief justification."
        )
        
        assessment = await cog_thought(prompt)
        
        # Determine if AGI approves
        should_approve = "RECOMMENDATION: APPROVE" in assessment.upper()
        
        # Pin assessment to IPFS
        assessment_obj = {
            "dataId": event.dataId,
            "reqId": event.reqId,
            "user": event.user,
            "assessment": assessment,
            "approved": should_approve,
            "timestamp": w3.eth.get_block('latest').timestamp if w3 else 0
        }
        
        cid = pin_json(assessment_obj)
        
        # Emit events and grant access if contract is available
        if registry:
            try:
                # Emit AccessApproved
                tx = registry.functions.emitAccessApproved(
                    event.dataId, event.reqId, cid
                ).build_transaction({
                    "from": acct.address,
                    "nonce": w3.eth.get_transaction_count(acct.address),
                    "gas": 200000,
                    "gasPrice": w3.eth.gas_price
                })
                
                signed = acct.sign_transaction(tx)
                tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                logger.info(f"AccessApproved tx sent: {tx_hash.hex()}")
                
                # Grant access if approved
                if should_approve:
                    tx = registry.functions.grantAccess(
                        event.dataId, event.reqId, cid
                    ).build_transaction({
                        "from": acct.address,
                        "nonce": w3.eth.get_transaction_count(acct.address),
                        "gas": 200000,
                        "gasPrice": w3.eth.gas_price
                    })
                    
                    signed = acct.sign_transaction(tx)
                    tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
                    logger.info(f"GrantAccess tx sent: {tx_hash.hex()}")
            
            except Exception as e:
                logger.error(f"Failed to process on-chain actions: {e}")
        
        return {
            "dataId": event.dataId,
            "reqId": event.reqId,
            "assessmentCID": cid,
            "assessment": assessment,
            "approved": should_approve
        }
    
    background_tasks.add_task(process)
    return {"status": "processing", "dataId": event.dataId, "reqId": event.reqId}

@app.on_event("startup")
async def startup():
    """Start background tasks on application startup"""
    if registry:
        # Launch watchers
        asyncio.create_task(watch_data_registered())
        asyncio.create_task(watch_access_requested())
        logger.info("Started blockchain event watchers")
    else:
        logger.warning("Registry contract not initialized, watchers not started")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)