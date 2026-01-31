"""
AI Service for Kontour Platform

This service provides AI capabilities including:
- Text generation using OpenAI's GPT models
- Image generation using DALL-E
- Sentiment analysis
- Content summarization
- Data analysis
"""

import os
import json
import logging
import asyncio
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, HTTPException, BackgroundTasks, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import jwt
from datetime import datetime, timedelta

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ai-service")

# Initialize FastAPI
app = FastAPI(title="Kontour AI Service", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
JWT_SECRET = os.getenv("JWT_SECRET", "kontour-secret-key")
JWT_ALGORITHM = "HS256"

# Models
class TextGenerationRequest(BaseModel):
    prompt: str
    max_tokens: int = 100
    temperature: float = 0.7
    model: str = "gpt-4"

class ImageGenerationRequest(BaseModel):
    prompt: str
    size: str = "1024x1024"
    n: int = 1

class SentimentAnalysisRequest(BaseModel):
    text: str

class SummarizationRequest(BaseModel):
    text: str
    max_tokens: int = 100

class DataAnalysisRequest(BaseModel):
    data: List[Dict[str, Any]]
    analysis_type: str  # "trend", "correlation", "prediction", etc.
    parameters: Optional[Dict[str, Any]] = None

# Authentication functions
async def get_current_user(authorization: str = Header(None)) -> Dict[str, Any]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        username = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        return {"username": username}
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

# API endpoints
@app.get("/")
async def root():
    return {
        "name": "Kontour AI Service",
        "version": "1.0.0",
        "capabilities": [
            "text_generation",
            "image_generation",
            "sentiment_analysis",
            "summarization",
            "data_analysis"
        ]
    }

@app.post("/text/generate")
async def generate_text(request: TextGenerationRequest, user: Dict[str, Any] = Depends(get_current_user)):
    """
    Generate text using OpenAI's GPT models
    """
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=500, detail="OpenAI API key not configured")
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {OPENAI_API_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": request.model,
                    "messages": [
                        {"role": "system", "content": "You are a helpful assistant."},
                        {"role": "user", "content": request.prompt}
                    ],
                    "max_tokens": request.max_tokens,
                    "temperature": request.temperature
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                logger.error(f"OpenAI API error: {response.text}")
                raise HTTPException(status_code=response.status_code, detail="Error calling OpenAI API")
            
            result = response.json()
            
            return {
                "text": result["choices"][0]["message"]["content"],
                "model": request.model,
                "usage": result.get("usage", {})
            }
    except Exception as e:
        logger.error(f"Error generating text: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error generating text: {str(e)}")

@app.post("/image/generate")
async def generate_image(request: ImageGenerationRequest, user: Dict[str, Any] = Depends(get_current_user)):
    """
    Generate images using DALL-E
    """
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=500, detail="OpenAI API key not configured")
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/images/generations",
                headers={
                    "Authorization": f"Bearer {OPENAI_API_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "prompt": request.prompt,
                    "n": request.n,
                    "size": request.size
                },
                timeout=60.0
            )
            
            if response.status_code != 200:
                logger.error(f"OpenAI API error: {response.text}")
                raise HTTPException(status_code=response.status_code, detail="Error calling OpenAI API")
            
            result = response.json()
            
            return {
                "images": result["data"],
                "created": datetime.now().isoformat()
            }
    except Exception as e:
        logger.error(f"Error generating image: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error generating image: {str(e)}")

@app.post("/text/sentiment")
async def analyze_sentiment(request: SentimentAnalysisRequest, user: Dict[str, Any] = Depends(get_current_user)):
    """
    Analyze sentiment of text using OpenAI
    """
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=500, detail="OpenAI API key not configured")
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {OPENAI_API_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-4",
                    "messages": [
                        {"role": "system", "content": "You are a sentiment analysis tool. Analyze the sentiment of the text and respond with a JSON object containing 'sentiment' (positive, negative, or neutral), 'score' (from -1 to 1), and 'explanation'."},
                        {"role": "user", "content": request.text}
                    ],
                    "max_tokens": 150,
                    "temperature": 0.3
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                logger.error(f"OpenAI API error: {response.text}")
                raise HTTPException(status_code=response.status_code, detail="Error calling OpenAI API")
            
            result = response.json()
            content = result["choices"][0]["message"]["content"]
            
            # Parse the JSON response from the model
            try:
                sentiment_data = json.loads(content)
                return sentiment_data
            except json.JSONDecodeError:
                # If the model didn't return valid JSON, extract sentiment manually
                if "positive" in content.lower():
                    sentiment = "positive"
                    score = 0.7
                elif "negative" in content.lower():
                    sentiment = "negative"
                    score = -0.7
                else:
                    sentiment = "neutral"
                    score = 0.0
                
                return {
                    "sentiment": sentiment,
                    "score": score,
                    "explanation": content
                }
    except Exception as e:
        logger.error(f"Error analyzing sentiment: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error analyzing sentiment: {str(e)}")

@app.post("/text/summarize")
async def summarize_text(request: SummarizationRequest, user: Dict[str, Any] = Depends(get_current_user)):
    """
    Summarize text using OpenAI
    """
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=500, detail="OpenAI API key not configured")
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {OPENAI_API_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-4",
                    "messages": [
                        {"role": "system", "content": "You are a text summarization tool. Summarize the following text concisely."},
                        {"role": "user", "content": request.text}
                    ],
                    "max_tokens": request.max_tokens,
                    "temperature": 0.3
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                logger.error(f"OpenAI API error: {response.text}")
                raise HTTPException(status_code=response.status_code, detail="Error calling OpenAI API")
            
            result = response.json()
            
            return {
                "summary": result["choices"][0]["message"]["content"],
                "original_length": len(request.text),
                "summary_length": len(result["choices"][0]["message"]["content"])
            }
    except Exception as e:
        logger.error(f"Error summarizing text: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error summarizing text: {str(e)}")

@app.post("/data/analyze")
async def analyze_data(request: DataAnalysisRequest, user: Dict[str, Any] = Depends(get_current_user)):
    """
    Analyze data using AI
    """
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=500, detail="OpenAI API key not configured")
    
    try:
        # Convert data to a string representation for the AI
        data_str = json.dumps(request.data, indent=2)
        
        # Create a prompt based on the analysis type
        if request.analysis_type == "trend":
            prompt = f"Analyze the following data for trends and patterns:\n{data_str}\n\nProvide a detailed analysis of trends in JSON format."
        elif request.analysis_type == "correlation":
            prompt = f"Analyze the following data for correlations between variables:\n{data_str}\n\nProvide a detailed analysis of correlations in JSON format."
        elif request.analysis_type == "prediction":
            prompt = f"Based on the following data, make predictions for future values:\n{data_str}\n\nProvide predictions in JSON format."
        else:
            prompt = f"Analyze the following data:\n{data_str}\n\nProvide a detailed analysis in JSON format."
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {OPENAI_API_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-4",
                    "messages": [
                        {"role": "system", "content": "You are a data analysis AI. Analyze the data and provide insights in JSON format."},
                        {"role": "user", "content": prompt}
                    ],
                    "max_tokens": 500,
                    "temperature": 0.3
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                logger.error(f"OpenAI API error: {response.text}")
                raise HTTPException(status_code=response.status_code, detail="Error calling OpenAI API")
            
            result = response.json()
            content = result["choices"][0]["message"]["content"]
            
            # Try to parse the JSON response from the model
            try:
                analysis_data = json.loads(content)
                return analysis_data
            except json.JSONDecodeError:
                # If the model didn't return valid JSON, return the raw text
                return {
                    "analysis": content,
                    "analysis_type": request.analysis_type,
                    "data_points": len(request.data)
                }
    except Exception as e:
        logger.error(f"Error analyzing data: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error analyzing data: {str(e)}")

# Run the FastAPI app
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8020)