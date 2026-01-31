"""
Quantum Random Number Generator Service

Provides true quantum randomness via:
1. Local QRNG hardware if available
2. Remote QKD API as fallback
3. Pseudo-random fallback with warning
"""
import os
import requests
import hashlib
import time
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Quantum Random Number Generator Service")

# Configuration
QRNG_API_URL = os.getenv("QRNG_API_URL", "https://qrng.anu.edu.au/API/jsonI.php")
USE_LOCAL_HARDWARE = os.getenv("USE_LOCAL_HARDWARE", "false").lower() == "true"
API_KEY = os.getenv("QRNG_API_KEY", "")

class RandomRequest(BaseModel):
    length: int = 32  # Default to 32 bytes
    format: str = "hex"  # Options: hex, base64, binary

class RandomResponse(BaseModel):
    data: str
    source: str
    timestamp: int

def get_local_quantum_random(length: int) -> bytes:
    """Get random bytes from local quantum hardware"""
    try:
        # This would interface with local quantum hardware
        # Simplified implementation for demonstration
        if os.path.exists("/dev/qrandom"):
            with open("/dev/qrandom", "rb") as f:
                return f.read(length)
        raise FileNotFoundError("Local quantum device not found")
    except Exception as e:
        print(f"Local QRNG failed: {e}")
        raise

def get_remote_quantum_random(length: int) -> bytes:
    """Get random bytes from remote QRNG API"""
    try:
        response = requests.get(
            f"{QRNG_API_URL}?length={length}&type=hex",
            headers={"Authorization": f"Bearer {API_KEY}"} if API_KEY else {}
        )
        response.raise_for_status()
        data = response.json()
        if "data" in data:
            return bytes.fromhex(data["data"][0])
        raise ValueError("Invalid response from QRNG API")
    except Exception as e:
        print(f"Remote QRNG failed: {e}")
        raise

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/random", response_model=RandomResponse)
def generate_random(request: RandomRequest):
    """Generate quantum random numbers"""
    try:
        # Try local hardware first if enabled
        if USE_LOCAL_HARDWARE:
            try:
                random_bytes = get_local_quantum_random(request.length)
                source = "local_quantum_hardware"
            except Exception:
                # Fall back to remote API
                random_bytes = get_remote_quantum_random(request.length)
                source = "remote_qrng_api"
        else:
            # Use remote API directly
            random_bytes = get_remote_quantum_random(request.length)
            source = "remote_qrng_api"
            
    except Exception as e:
        # Last resort: use pseudo-random with warning
        print(f"All quantum sources failed, using pseudo-random: {e}")
        random_bytes = os.urandom(request.length)
        source = "pseudo_random_fallback"
    
    # Format the output as requested
    if request.format == "hex":
        data = random_bytes.hex()
    elif request.format == "base64":
        import base64
        data = base64.b64encode(random_bytes).decode()
    elif request.format == "binary":
        data = ''.join(format(b, '08b') for b in random_bytes)
    else:
        raise HTTPException(status_code=400, detail="Unsupported format")
        
    return RandomResponse(
        data=data,
        source=source,
        timestamp=int(time.time())
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
