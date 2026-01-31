"""
Real-Time Service for Kontour Platform

This service provides real-time communication capabilities using WebSockets:
- Real-time updates for blockchain transactions
- Live AI model training progress
- Real-time quantum computing results
- Live genomic data processing updates
"""

import os
import json
import logging
import asyncio
import uuid
from typing import Dict, Any, List, Set
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import jwt
from datetime import datetime

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("realtime-service")

# Initialize FastAPI
app = FastAPI(title="Kontour Real-Time Service", version="1.0.0")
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

# Models
class Message(BaseModel):
    channel: str
    event: str
    data: Dict[str, Any]
    timestamp: str = None

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        # client_id -> WebSocket
        self.active_connections: Dict[str, WebSocket] = {}
        # channel -> Set[client_id]
        self.channel_subscribers: Dict[str, Set[str]] = {}
        # client_id -> Set[channel]
        self.client_subscriptions: Dict[str, Set[str]] = {}
    
    async def connect(self, websocket: WebSocket, client_id: str):
        await websocket.accept()
        self.active_connections[client_id] = websocket
        self.client_subscriptions[client_id] = set()
        logger.info(f"Client {client_id} connected")
    
    def disconnect(self, client_id: str):
        if client_id in self.active_connections:
            # Remove client from all channel subscriptions
            for channel in self.client_subscriptions.get(client_id, set()):
                if channel in self.channel_subscribers:
                    self.channel_subscribers[channel].discard(client_id)
                    # Clean up empty channels
                    if not self.channel_subscribers[channel]:
                        del self.channel_subscribers[channel]
            
            # Remove client subscriptions
            if client_id in self.client_subscriptions:
                del self.client_subscriptions[client_id]
            
            # Remove client connection
            del self.active_connections[client_id]
            logger.info(f"Client {client_id} disconnected")
    
    async def subscribe(self, client_id: str, channel: str):
        if client_id not in self.active_connections:
            logger.warning(f"Cannot subscribe non-existent client {client_id} to channel {channel}")
            return False
        
        # Add channel to channel subscribers
        if channel not in self.channel_subscribers:
            self.channel_subscribers[channel] = set()
        self.channel_subscribers[channel].add(client_id)
        
        # Add channel to client subscriptions
        self.client_subscriptions[client_id].add(channel)
        
        logger.info(f"Client {client_id} subscribed to channel {channel}")
        return True
    
    async def unsubscribe(self, client_id: str, channel: str):
        if client_id not in self.active_connections:
            logger.warning(f"Cannot unsubscribe non-existent client {client_id} from channel {channel}")
            return False
        
        # Remove client from channel subscribers
        if channel in self.channel_subscribers:
            self.channel_subscribers[channel].discard(client_id)
            # Clean up empty channels
            if not self.channel_subscribers[channel]:
                del self.channel_subscribers[channel]
        
        # Remove channel from client subscriptions
        if client_id in self.client_subscriptions:
            self.client_subscriptions[client_id].discard(channel)
        
        logger.info(f"Client {client_id} unsubscribed from channel {channel}")
        return True
    
    async def broadcast(self, message: Message):
        if not message.timestamp:
            message.timestamp = datetime.now().isoformat()
        
        channel = message.channel
        if channel not in self.channel_subscribers:
            logger.warning(f"No subscribers for channel {channel}")
            return 0
        
        # Get subscribers for this channel
        subscribers = self.channel_subscribers[channel]
        sent_count = 0
        
        # Send message to all subscribers
        for client_id in subscribers:
            if client_id in self.active_connections:
                try:
                    await self.active_connections[client_id].send_json(message.dict())
                    sent_count += 1
                except Exception as e:
                    logger.error(f"Error sending message to client {client_id}: {str(e)}")
                    # Don't disconnect here, let the client reconnect if needed
        
        logger.info(f"Broadcast message to {sent_count} clients on channel {channel}")
        return sent_count
    
    async def send_personal_message(self, client_id: str, message: Dict[str, Any]):
        if client_id not in self.active_connections:
            logger.warning(f"Cannot send message to non-existent client {client_id}")
            return False
        
        try:
            await self.active_connections[client_id].send_json(message)
            logger.info(f"Sent personal message to client {client_id}")
            return True
        except Exception as e:
            logger.error(f"Error sending personal message to client {client_id}: {str(e)}")
            return False

# Create connection manager
manager = ConnectionManager()

# Authentication functions
def decode_token(token: str) -> Dict[str, Any]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        username = payload.get("sub")
        if username is None:
            return None
        return {"username": username}
    except jwt.PyJWTError:
        return None

# API endpoints
@app.get("/")
async def root():
    return {
        "name": "Kontour Real-Time Service",
        "version": "1.0.0",
        "connections": len(manager.active_connections),
        "channels": list(manager.channel_subscribers.keys())
    }

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    
    # Generate a client ID
    client_id = str(uuid.uuid4())
    
    try:
        # Wait for authentication message
        auth_message = await websocket.receive_json()
        token = auth_message.get("token")
        
        if not token:
            await websocket.send_json({"error": "Authentication required"})
            await websocket.close(code=1008)  # Policy violation
            return
        
        # Verify token
        user = decode_token(token)
        if not user:
            await websocket.send_json({"error": "Invalid authentication token"})
            await websocket.close(code=1008)  # Policy violation
            return
        
        # Store username in client_id for better logging
        client_id = f"{user['username']}_{client_id}"
        
        # Accept connection
        await manager.connect(websocket, client_id)
        
        # Send welcome message
        await manager.send_personal_message(client_id, {
            "event": "connected",
            "client_id": client_id,
            "timestamp": datetime.now().isoformat()
        })
        
        # Handle messages
        while True:
            message = await websocket.receive_json()
            
            # Handle subscription requests
            if message.get("action") == "subscribe":
                channel = message.get("channel")
                if channel:
                    success = await manager.subscribe(client_id, channel)
                    await manager.send_personal_message(client_id, {
                        "event": "subscribed",
                        "channel": channel,
                        "success": success,
                        "timestamp": datetime.now().isoformat()
                    })
            
            # Handle unsubscription requests
            elif message.get("action") == "unsubscribe":
                channel = message.get("channel")
                if channel:
                    success = await manager.unsubscribe(client_id, channel)
                    await manager.send_personal_message(client_id, {
                        "event": "unsubscribed",
                        "channel": channel,
                        "success": success,
                        "timestamp": datetime.now().isoformat()
                    })
            
            # Handle ping requests
            elif message.get("action") == "ping":
                await manager.send_personal_message(client_id, {
                    "event": "pong",
                    "timestamp": datetime.now().isoformat()
                })
            
            # Ignore other messages
            else:
                logger.warning(f"Received unknown message from client {client_id}: {message}")
    
    except WebSocketDisconnect:
        logger.info(f"Client {client_id} disconnected")
    except Exception as e:
        logger.error(f"Error handling WebSocket connection: {str(e)}")
    finally:
        manager.disconnect(client_id)

@app.post("/broadcast")
async def broadcast_message(message: Message):
    """
    Broadcast a message to all subscribers of a channel
    """
    sent_count = await manager.broadcast(message)
    return {
        "sent_count": sent_count,
        "channel": message.channel,
        "event": message.event,
        "timestamp": message.timestamp or datetime.now().isoformat()
    }

# Run the FastAPI app
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8030)