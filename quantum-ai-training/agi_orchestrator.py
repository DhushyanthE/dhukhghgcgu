# agi_orchestrator.py
from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import Dict, List, Optional, Any
import yaml
import os
import logging
from kontourbot_client import KontourBotClient

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load configuration
def load_config():
    config_path = os.path.join(os.path.dirname(__file__), "config.yaml")
    if os.path.exists(config_path):
        with open(config_path, "r") as f:
            return yaml.safe_load(f)
    else:
        # Use environment variables as fallback
        return {
            "kontour_bot": {
                "api_url": os.environ.get("KONTOURBOT_API_URL"),
                "api_key": os.environ.get("KONTOURBOT_API_KEY")
            },
            "orchestrator": {
                "host": os.environ.get("ORCHESTRATOR_HOST", "0.0.0.0"),
                "port": int(os.environ.get("ORCHESTRATOR_PORT", 8000))
            }
        }

config = load_config()

# Initialize KontourBot client
kontour_client = KontourBotClient(
    api_url=config["kontour_bot"]["api_url"],
    api_key=config["kontour_bot"]["api_key"]
)

# Create FastAPI app
app = FastAPI(title="AGI Orchestrator")

# In-memory job storage (replace with database in production)
training_jobs = {}

class KontourTrainingRequest(BaseModel):
    model_name: str
    model_spec: dict
    training_data: dict
    callback_url: Optional[str] = None

class KontourTrainingResponse(BaseModel):
    job_id: str
    status: str

class JobStatus(BaseModel):
    job_id: str
    status: str
    kontour_job_id: Optional[str] = None
    result: Optional[Dict[str, Any]] = None
    error: Optional[str] = None

async def process_kontour_training(job_id: str, request: KontourTrainingRequest):
    """Background task to handle kontour training workflow"""
    try:
        # Update job status
        training_jobs[job_id]["status"] = "submitting_to_kontour"
        
        # Submit job to KontourBot
        kontour_job_id = kontour_client.submit_job(
            model_spec=request.model_spec,
            training_data=request.training_data
        )
        
        # Update job with kontour job ID
        training_jobs[job_id]["kontour_job_id"] = kontour_job_id
        training_jobs[job_id]["status"] = "waiting_for_kontour"
        
        # Poll for results
        result = kontour_client.poll_job(kontour_job_id)
        
        if result["status"] == "completed":
            # Update job with results
            training_jobs[job_id]["status"] = "completed"
            training_jobs[job_id]["result"] = result.get("result", {})
            
            # TODO: If callback_url is provided, send results to callback
            if request.callback_url:
                # Implement callback logic here
                pass
                
        else:
            # Handle failure
            training_jobs[job_id]["status"] = "failed"
            training_jobs[job_id]["error"] = result.get("error", "Unknown kontour training error")
            
    except Exception as e:
        # Update job with error
        training_jobs[job_id]["status"] = "failed"
        training_jobs[job_id]["error"] = str(e)
        logger.error(f"Error in kontour training job {job_id}: {str(e)}")

@app.post("/train/kontour", response_model=KontourTrainingResponse)
async def train_with_kontour(request: KontourTrainingRequest, background_tasks: BackgroundTasks):
    """Start a new kontour-enhanced training job"""
    # Generate a job ID
    job_id = f"agi-kontour-{len(training_jobs) + 1}"
    
    # Initialize job in storage
    training_jobs[job_id] = {
        "job_id": job_id,
        "status": "pending",
        "request": request.dict()
    }
    
    # Start processing in background
    background_tasks.add_task(process_kontour_training, job_id, request)
    
    return {"job_id": job_id, "status": "pending"}

@app.get("/train/kontour/{job_id}", response_model=JobStatus)
async def get_kontour_training_status(job_id: str):
    """Get the status of a kontour training job"""
    if job_id not in training_jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job = training_jobs[job_id]
    return {
        "job_id": job_id,
        "status": job["status"],
        "kontour_job_id": job.get("kontour_job_id"),
        "result": job.get("result"),
        "error": job.get("error")
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app, 
        host=config["orchestrator"]["host"], 
        port=config["orchestrator"]["port"]
    )