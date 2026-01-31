"""
Kontour Integration Service

This service provides a unified API for the Kontour Coin platform, integrating:
- Dashboard
- AGI Workflow
- Quantum Coin
- Blockchain Network
- Quantum Computing
- Genomic Sequencing

It acts as a central hub that coordinates all components and provides a consistent interface
for the frontend application.
"""

import os
import json
import logging
import asyncio
import uuid
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, HTTPException, BackgroundTasks, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import jwt
from datetime import datetime, timedelta

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("kontour-integration")

# Initialize FastAPI
app = FastAPI(title="Kontour Integration Service", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
JWT_SECRET = os.getenv("JWT_SECRET", "kontour-secret-key")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION = 24  # hours

# Service endpoints
WORKFLOW_ORCHESTRATOR = os.getenv("WORKFLOW_ORCHESTRATOR", "http://localhost:8000")
AGI_ORCHESTRATOR = os.getenv("AGI_ORCHESTRATOR", "http://localhost:8001")
QUANTUM_SERVICE = os.getenv("QUANTUM_SERVICE", "http://localhost:8002")
GENOMIC_SERVICE = os.getenv("GENOMIC_SERVICE", "http://localhost:8003")
BLOCKCHAIN_SERVICE = os.getenv("BLOCKCHAIN_SERVICE", "http://localhost:8004")
WALLET_SERVICE = os.getenv("WALLET_SERVICE", "http://localhost:8005")

# Models
class UserCredentials(BaseModel):
    username: str
    password: str

class UserRegistration(BaseModel):
    username: str
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    expires_at: int

class UserProfile(BaseModel):
    id: str
    username: str
    email: str
    role: str
    created_at: str

class WorkflowRequest(BaseModel):
    workflow_type: str
    parameters: Dict[str, Any]

class GenomicDataRequest(BaseModel):
    file_path: str
    metadata: Dict[str, Any]
    price: float

class QuantumComputeRequest(BaseModel):
    algorithm: str
    parameters: Dict[str, Any]
    quantum_credits: int

class TransactionRequest(BaseModel):
    to_address: str
    amount: str

class DashboardData(BaseModel):
    user_id: str
    wallet_balance: str
    recent_transactions: List[Dict[str, Any]]
    active_workflows: List[Dict[str, Any]]
    quantum_stats: Dict[str, Any]
    genomic_stats: Dict[str, Any]
    blockchain_stats: Dict[str, Any]]

# In-memory user store (in production, use a database)
users = {
    "testuser": {
        "id": "user1",
        "username": "testuser",
        "email": "test@example.com",
        "password": "password123",  # In production, store hashed passwords
        "role": "user",
        "created_at": "2025-05-01T00:00:00Z"
    }
}

# Authentication functions
def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expires_at = datetime.utcnow() + timedelta(hours=JWT_EXPIRATION)
    to_encode.update({"exp": expires_at})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt, int(expires_at.timestamp())

async def get_current_user(authorization: str = Header(None)) -> Dict[str, Any]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        username = payload.get("sub")
        if username is None or username not in users:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        return users[username]
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

# API endpoints
@app.get("/")
async def root():
    return {
        "name": "Kontour Integration Service",
        "version": "1.0.0",
        "services": {
            "workflow": WORKFLOW_ORCHESTRATOR,
            "agi": AGI_ORCHESTRATOR,
            "quantum": QUANTUM_SERVICE,
            "genomic": GENOMIC_SERVICE,
            "blockchain": BLOCKCHAIN_SERVICE,
            "wallet": WALLET_SERVICE
        }
    }

# Authentication endpoints
@app.post("/auth/login", response_model=Token)
async def login(credentials: UserCredentials):
    username = credentials.username
    password = credentials.password
    
    if username not in users or users[username]["password"] != password:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    # Create access token
    token, expires_at = create_access_token({"sub": username})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_at": expires_at
    }

@app.post("/auth/register", response_model=Token)
async def register(registration: UserRegistration):
    username = registration.username
    
    if username in users:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    # Create new user
    user_id = f"user{len(users) + 1}"
    users[username] = {
        "id": user_id,
        "username": username,
        "email": registration.email,
        "password": registration.password,  # In production, hash the password
        "role": "user",
        "created_at": datetime.utcnow().isoformat() + "Z"
    }
    
    # Create access token
    token, expires_at = create_access_token({"sub": username})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_at": expires_at
    }

@app.get("/auth/profile", response_model=UserProfile)
async def get_profile(user: Dict[str, Any] = Depends(get_current_user)):
    return {
        "id": user["id"],
        "username": user["username"],
        "email": user["email"],
        "role": user["role"],
        "created_at": user["created_at"]
    }

# Dashboard endpoint
@app.get("/dashboard", response_model=DashboardData)
async def get_dashboard_data(user: Dict[str, Any] = Depends(get_current_user)):
    user_id = user["id"]
    
    async with httpx.AsyncClient() as client:
        # Get wallet balance and transactions
        wallet_response = await client.get(
            f"{WALLET_SERVICE}/api/wallet/balance",
            headers={"Authorization": f"Bearer {create_access_token({'sub': user['username']})[0]}"}
        )
        wallet_data = wallet_response.json()
        
        # Get active workflows
        workflows_response = await client.get(
            f"{WORKFLOW_ORCHESTRATOR}/workflows",
            params={"userId": user_id}
        )
        workflows_data = workflows_response.json()
        
        # Get quantum stats
        quantum_response = await client.get(
            f"{QUANTUM_SERVICE}/stats",
            params={"userId": user_id}
        )
        quantum_data = quantum_response.json()
        
        # Get genomic stats
        genomic_response = await client.get(
            f"{GENOMIC_SERVICE}/stats",
            params={"userId": user_id}
        )
        genomic_data = genomic_response.json()
        
        # Get blockchain stats
        blockchain_response = await client.get(
            f"{BLOCKCHAIN_SERVICE}/stats",
            params={"userId": user_id}
        )
        blockchain_data = blockchain_response.json()
    
    return {
        "user_id": user_id,
        "wallet_balance": wallet_data["balance"],
        "recent_transactions": wallet_data["recentTransactions"],
        "active_workflows": workflows_data,
        "quantum_stats": quantum_data,
        "genomic_stats": genomic_data,
        "blockchain_stats": blockchain_data
    }

# Workflow endpoints
@app.post("/workflows")
async def create_workflow(
    request: WorkflowRequest,
    background_tasks: BackgroundTasks,
    user: Dict[str, Any] = Depends(get_current_user)
):
    user_id = user["id"]
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{WORKFLOW_ORCHESTRATOR}/workflows",
            json={
                "name": f"{request.workflow_type} Workflow",
                "description": f"Workflow of type {request.workflow_type}",
                "components": request.parameters.get("components", []),
                "userId": user_id
            }
        )
        
        if response.status_code != 201:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to create workflow: {response.text}"
            )
        
        workflow = response.json()
        
        # Start workflow execution
        execution_response = await client.post(
            f"{WORKFLOW_ORCHESTRATOR}/workflows/{workflow['id']}/execute"
        )
        
        if execution_response.status_code != 200:
            raise HTTPException(
                status_code=execution_response.status_code,
                detail=f"Failed to execute workflow: {execution_response.text}"
            )
    
    return {
        "message": "Workflow created and execution started",
        "workflow_id": workflow["id"]
    }

@app.get("/workflows/{workflow_id}")
async def get_workflow(
    workflow_id: str,
    user: Dict[str, Any] = Depends(get_current_user)
):
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{WORKFLOW_ORCHESTRATOR}/workflows/{workflow_id}")
        
        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to get workflow: {response.text}"
            )
        
        workflow = response.json()
        
        # Check if user has access to this workflow
        if workflow.get("userId") != user["id"] and user["role"] != "admin":
            raise HTTPException(status_code=403, detail="Access denied")
    
    return workflow

# Genomic data endpoints
@app.post("/genomic/register")
async def register_genomic_data(
    request: GenomicDataRequest,
    background_tasks: BackgroundTasks,
    user: Dict[str, Any] = Depends(get_current_user)
):
    user_id = user["id"]
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{WORKFLOW_ORCHESTRATOR}/workflows/genomic/register",
            json={
                "file_path": request.file_path,
                "metadata": request.metadata,
                "price": request.price,
                "owner_address": user_id
            }
        )
        
        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to register genomic data: {response.text}"
            )
    
    return response.json()

# Quantum computing endpoints
@app.post("/quantum/compute")
async def quantum_computation(
    request: QuantumComputeRequest,
    background_tasks: BackgroundTasks,
    user: Dict[str, Any] = Depends(get_current_user)
):
    user_id = user["id"]
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{WORKFLOW_ORCHESTRATOR}/workflows/quantum/compute",
            json={
                "algorithm": request.algorithm,
                "parameters": request.parameters,
                "quantum_credits": request.quantum_credits
            }
        )
        
        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to submit quantum computation: {response.text}"
            )
    
    return response.json()

# Wallet endpoints
@app.get("/wallet/balance")
async def get_wallet_balance(user: Dict[str, Any] = Depends(get_current_user)):
    user_id = user["id"]
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{WALLET_SERVICE}/api/wallet/balance",
            headers={"Authorization": f"Bearer {create_access_token({'sub': user['username']})[0]}"}
        )
        
        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to get wallet balance: {response.text}"
            )
    
    return response.json()

@app.post("/wallet/send")
async def send_tokens(
    request: TransactionRequest,
    user: Dict[str, Any] = Depends(get_current_user)
):
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{WALLET_SERVICE}/api/wallet/send",
            json={
                "toAddress": request.to_address,
                "amount": request.amount
            },
            headers={"Authorization": f"Bearer {create_access_token({'sub': user['username']})[0]}"}
        )
        
        if response.status_code != 201:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to send tokens: {response.text}"
            )
    
    return response.json()

@app.get("/wallet/transactions")
async def get_transactions(
    limit: int = 20,
    offset: int = 0,
    user: Dict[str, Any] = Depends(get_current_user)
):
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{WALLET_SERVICE}/api/wallet/transactions",
            params={"limit": limit, "offset": offset},
            headers={"Authorization": f"Bearer {create_access_token({'sub': user['username']})[0]}"}
        )
        
        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to get transactions: {response.text}"
            )
    
    return response.json()

# Run the FastAPI app
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8010)