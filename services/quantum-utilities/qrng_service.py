"""
Quantum Random Number Generator Service
"""
import os
import requests
import time
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Quantum Random Number Generator Service")

class RandomRequest(BaseModel):
    length: int = 32
    format: str = "hex"

class RandomResponse(BaseModel):
    data: str
    source: str
    timestamp: int

def get_remote_quantum_random(length):
    """Get random bytes from remote QRNG API"""
    try:
        response = requests.get(f"https://qrng.anu.edu.au/API/jsonI.php?length={length}&type=hex")
        response.raise_for_status()
        data = response.json()
        if "data" in data:
            return bytes.fromhex(data["data"][0])
        raise ValueError("Invalid response from QRNG API")
    except Exception as e:
        print(f"Remote QRNG failed: {e}")
        raise

@app.post("/random", response_model=RandomResponse)
def generate_random(request: RandomRequest):
    """Generate quantum random numbers

