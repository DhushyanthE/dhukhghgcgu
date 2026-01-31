"""
IoT Data Processing Service for Kontour Coin Platform

This service provides:
- Real-time IoT data ingestion and processing
- Device management and monitoring
- Edge computing capabilities
- Integration with blockchain for IoT transactions
- Machine learning for IoT analytics
"""

import os
import json
import logging
import asyncio
import uuid
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
from fastapi import FastAPI, HTTPException, BackgroundTasks, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import numpy as np
import pandas as pd
from kafka import KafkaProducer, KafkaConsumer
import redis
from arango import ArangoClient
import aiohttp
import asyncio_mqtt as aiomqtt

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("iot-processing-service")

# Initialize FastAPI
app = FastAPI(title="Kontour IoT Processing Service")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Environment variables
KAFKA_BROKERS = os.getenv("KAFKA_BROKERS", "kafka:9092")
REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379/0")
ARANGODB_URL = os.getenv("ARANGODB_URL", "http://arangodb:8529")
ARANGODB_USERNAME = os.getenv("ARANGODB_USERNAME", "root")
ARANGODB_PASSWORD = os.getenv("ARANGODB_PASSWORD", "kontour-admin")
BIGDATA_SERVICE = os.getenv("BIGDATA_SERVICE", "http://bigdata-service:8040")
MQTT_BROKER = os.getenv("MQTT_BROKER", "localhost")
MQTT_PORT = int(os.getenv("MQTT_PORT", "1883"))

# Initialize connections
redis_client = redis.from_url(REDIS_URL)
kafka_producer = KafkaProducer(
    bootstrap_servers=KAFKA_BROKERS,
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

# Initialize ArangoDB
arango_client = ArangoClient(hosts=ARANGODB_URL)
arango_db = arango_client.db('kontour_iot', username=ARANGODB_USERNAME, password=ARANGODB_PASSWORD)

# Data models
class IoTDevice(BaseModel):
    device_id: str
    device_type: str
    location: Dict[str, float]  # lat, lng
    metadata: Dict[str, Any]
    status: str = "active"

class IoTDataPoint(BaseModel):
    device_id: str
    sensor_type: str
    value: float
    unit: str
    timestamp: Optional[datetime] = None
    metadata: Optional[Dict[str, Any]] = None

class DeviceCommand(BaseModel):
    device_id: str
    command: str
    parameters: Dict[str, Any]
    priority: str = "normal"

class AlertRule(BaseModel):
    rule_id: str
    device_id: str
    sensor_type: str
    condition: str  # "greater_than", "less_than", "equals", "anomaly"
    threshold: float
    action: str

# Global storage
registered_devices = {}
active_connections = {}
alert_rules = {}
device_data_buffer = {}

@app.on_startup
async def startup_event():
    """Initialize service on startup"""
    try:
        # Create ArangoDB collections
        collections = ['iot_devices', 'iot_data', 'device_commands', 'alerts', 'analytics_results']
        for collection in collections:
            if not arango_db.has_collection(collection):
                arango_db.create_collection(collection)
        
        # Start MQTT listener
        asyncio.create_task(mqtt_listener())
        
        # Start data processing task
        asyncio.create_task(process_iot_data())
        
        logger.info("IoT Processing Service initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize IoT Processing Service: {e}")

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "iot-processing-service",
        "registered_devices": len(registered_devices),
        "active_connections": len(active_connections),
        "timestamp": datetime.utcnow().isoformat()
    }

@app.post("/devices/register")
async def register_device(device: IoTDevice):
    """Register a new IoT device"""
    try:
        # Store device info
        device_info = device.dict()
        device_info["registered_at"] = datetime.utcnow().isoformat()
        device_info["last_seen"] = datetime.utcnow().isoformat()
        
        registered_devices[device.device_id] = device_info
        arango_db.collection('iot_devices').insert(device_info)
        
        # Initialize data buffer for device
        device_data_buffer[device.device_id] = []
        
        # Publish device registration event
        kafka_producer.send('iot_events', {
            'event_type': 'device_registered',
            'device_id': device.device_id,
            'device_type': device.device_type,
            'timestamp': datetime.utcnow().isoformat()
        })
        
        return {
            "status": "registered",
            "device_id": device.device_id,
            "message": "Device registered successfully"
        }
        
    except Exception as e:
        logger.error(f"Error registering device: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/data/ingest")
async def ingest_data(data_points: List[IoTDataPoint]):
    """Ingest IoT data points"""
    try:
        processed_points = []
        
        for data_point in data_points:
            # Validate device is registered
            if data_point.device_id not in registered_devices:
                logger.warning(f"Data from unregistered device: {data_point.device_id}")
                continue
            
            # Set timestamp if not provided
            if not data_point.timestamp:
                data_point.timestamp = datetime.utcnow()
            
            # Process data point
            processed_point = await process_data_point(data_point)
            processed_points.append(processed_point)
            
            # Add to device buffer
            device_data_buffer[data_point.device_id].append(processed_point)
            
            # Check alert rules
            await check_alert_rules(data_point)
        
        # Store in database
        if processed_points:
            arango_db.collection('iot_data').insert_many(processed_points)
        
        # Publish data ingestion event
        kafka_producer.send('iot_data_stream', {
            'event_type': 'data_ingested',
            'data_points': len(processed_points),
            'timestamp': datetime.utcnow().isoformat()
        })
        
        return {
            "status": "ingested",
            "processed_points": len(processed_points),
            "message": "Data ingested successfully"
        }
        
    except Exception as e:
        logger.error(f"Error ingesting data: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/devices/{device_id}/command")
async def send_device_command(device_id: str, command: DeviceCommand):
    """Send command to IoT device"""
    try:
        if device_id not in registered_devices:
            raise HTTPException(status_code=404, detail="Device not found")
        
        # Store command
        command_info = command.dict()
        command_info["command_id"] = f"cmd_{uuid.uuid4().hex[:8]}"
        command_info["sent_at"] = datetime.utcnow().isoformat()
        command_info["status"] = "sent"
        
        arango_db.collection('device_commands').insert(command_info)
        
        # Send command via MQTT (simulated)
        await send_mqtt_command(device_id, command_info)
        
        return {
            "command_id": command_info["command_id"],
            "status": "sent",
            "message": "Command sent to device"
        }
        
    except Exception as e:
        logger.error(f"Error sending device command: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/alerts/rules")
async def create_alert_rule(rule: AlertRule):
    """Create an alert rule for IoT monitoring"""
    try:
        rule_info = rule.dict()
        rule_info["created_at"] = datetime.utcnow().isoformat()
        rule_info["active"] = True
        
        alert_rules[rule.rule_id] = rule_info
        
        return {
            "rule_id": rule.rule_id,
            "status": "created",
            "message": "Alert rule created successfully"
        }
        
    except Exception as e:
        logger.error(f"Error creating alert rule: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/devices/{device_id}/analytics")
async def get_device_analytics(device_id: str, hours: int = 24):
    """Get analytics for a specific device"""
    try:
        if device_id not in registered_devices:
            raise HTTPException(status_code=404, detail="Device not found")
        
        # Get recent data
        end_time = datetime.utcnow()
        start_time = end_time - timedelta(hours=hours)
        
        # Query data from buffer or database
        device_data = device_data_buffer.get(device_id, [])
        recent_data = [
            point for point in device_data
            if datetime.fromisoformat(point['timestamp']) >= start_time
        ]
        
        # Calculate analytics
        analytics = await calculate_device_analytics(device_id, recent_data)
        
        return {
            "device_id": device_id,
            "analytics_period_hours": hours,
            "data_points": len(recent_data),
            "analytics": analytics
        }
        
    except Exception as e:
        logger.error(f"Error getting device analytics: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/devices/list")
async def list_devices():
    """List all registered devices"""
    return {
        "devices": list(registered_devices.keys()),
        "total_count": len(registered_devices)
    }

@app.websocket("/ws/realtime/{device_id}")
async def websocket_endpoint(websocket: WebSocket, device_id: str):
    """WebSocket endpoint for real-time device data"""
    await websocket.accept()
    active_connections[device_id] = websocket
    
    try:
        while True:
            # Send real-time data updates
            if device_id in device_data_buffer and device_data_buffer[device_id]:
                latest_data = device_data_buffer[device_id][-1]
                await websocket.send_json(latest_data)
            
            await asyncio.sleep(1)  # Send updates every second
            
    except Exception as e:
        logger.error(f"WebSocket error for device {device_id}: {e}")
    finally:
        if device_id in active_connections:
            del active_connections[device_id]

# Background processing functions
async def process_data_point(data_point: IoTDataPoint) -> Dict[str, Any]:
    """Process individual IoT data point"""
    processed = data_point.dict()
    processed["processed_at"] = datetime.utcnow().isoformat()
    processed["data_id"] = f"data_{uuid.uuid4().hex[:8]}"
    
    # Add data quality metrics
    processed["quality_score"] = calculate_data_quality(data_point)
    
    # Detect anomalies
    processed["anomaly_score"] = await detect_anomaly(data_point)
    
    return processed

def calculate_data_quality(data_point: IoTDataPoint) -> float:
    """Calculate data quality score"""
    score = 1.0
    
    # Check for reasonable values based on sensor type
    if data_point.sensor_type == "temperature":
        if not -50 <= data_point.value <= 100:
            score -= 0.3
    elif data_point.sensor_type == "humidity":
        if not 0 <= data_point.value <= 100:
            score -= 0.3
    
    # Check timestamp freshness
    if data_point.timestamp:
        age = datetime.utcnow() - data_point.timestamp
        if age.total_seconds() > 300:  # 5 minutes
            score -= 0.2
    
    return max(0.0, score)

async def detect_anomaly(data_point: IoTDataPoint) -> float:
    """Detect anomalies in IoT data"""
    # Simple anomaly detection based on historical data
    device_id = data_point.device_id
    sensor_type = data_point.sensor_type
    
    if device_id in device_data_buffer:
        recent_values = [
            point['value'] for point in device_data_buffer[device_id]
            if point.get('sensor_type') == sensor_type
        ]
        
        if len(recent_values) > 10:
            mean_val = np.mean(recent_values)
            std_val = np.std(recent_values)
            
            if std_val > 0:
                z_score = abs(data_point.value - mean_val) / std_val
                return min(1.0, z_score / 3.0)  # Normalize to 0-1
    
    return 0.0

async def check_alert_rules(data_point: IoTDataPoint):
    """Check if data point triggers any alert rules"""
    for rule_id, rule in alert_rules.items():
        if (rule["device_id"] == data_point.device_id and 
            rule["sensor_type"] == data_point.sensor_type and
            rule["active"]):
            
            triggered = False
            
            if rule["condition"] == "greater_than" and data_point.value > rule["threshold"]:
                triggered = True
            elif rule["condition"] == "less_than" and data_point.value < rule["threshold"]:
                triggered = True
            elif rule["condition"] == "equals" and data_point.value == rule["threshold"]:
                triggered = True
            
            if triggered:
                await trigger_alert(rule, data_point)

async def trigger_alert(rule: Dict[str, Any], data_point: IoTDataPoint):
    """Trigger an alert based on rule"""
    alert = {
        "alert_id": f"alert_{uuid.uuid4().hex[:8]}",
        "rule_id": rule["rule_id"],
        "device_id": data_point.device_id,
        "sensor_type": data_point.sensor_type,
        "value": data_point.value,
        "threshold": rule["threshold"],
        "condition": rule["condition"],
        "triggered_at": datetime.utcnow().isoformat(),
        "action": rule["action"]
    }
    
    # Store alert
    arango_db.collection('alerts').insert(alert)
    
    # Publish alert event
    kafka_producer.send('iot_alerts', alert)
    
    logger.warning(f"Alert triggered: {alert['alert_id']} for device {data_point.device_id}")

async def calculate_device_analytics(device_id: str, data_points: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Calculate analytics for device data"""
    if not data_points:
        return {"message": "No data available for analytics"}
    
    # Group by sensor type
    sensor_data = {}
    for point in data_points:
        sensor_type = point.get('sensor_type', 'unknown')
        if sensor_type not in sensor_data:
            sensor_data[sensor_type] = []
        sensor_data[sensor_type].append(point['value'])
    
    # Calculate statistics for each sensor
    analytics = {}
    for sensor_type, values in sensor_data.items():
        analytics[sensor_type] = {
            "count": len(values),
            "mean": float(np.mean(values)),
            "std": float(np.std(values)),
            "min": float(np.min(values)),
            "max": float(np.max(values)),
            "median": float(np.median(values))
        }
    
    return analytics

async def mqtt_listener():
    """Listen for MQTT messages from IoT devices"""
    try:
        async with aiomqtt.Client(MQTT_BROKER, MQTT_PORT) as client:
            await client.subscribe("kontour/iot/+/data")
            
            async for message in client.messages:
                try:
                    # Parse device ID from topic
                    topic_parts = message.topic.value.split('/')
                    device_id = topic_parts[2]
                    
                    # Parse message payload
                    payload = json.loads(message.payload.decode())
                    
                    # Create data point
                    data_point = IoTDataPoint(
                        device_id=device_id,
                        sensor_type=payload.get('sensor_type'),
                        value=payload.get('value'),
                        unit=payload.get('unit'),
                        metadata=payload.get('metadata')
                    )
                    
                    # Process data point
                    await ingest_data([data_point])
                    
                except Exception as e:
                    logger.error(f"Error processing MQTT message: {e}")
                    
    except Exception as e:
        logger.error(f"MQTT listener error: {e}")

async def send_mqtt_command(device_id: str, command: Dict[str, Any]):
    """Send command to device via MQTT"""
    try:
        # This would send actual MQTT command
        # For demo purposes, we'll just log it
        logger.info(f"Sending MQTT command to {device_id}: {command['command']}")
    except Exception as e:
        logger.error(f"Error sending MQTT command: {e}")

async def process_iot_data():
    """Background task to process accumulated IoT data"""
    while True:
        try:
            # Process data every 60 seconds
            await asyncio.sleep(60)
            
            # Send aggregated data to big data service for analysis
            for device_id, data_buffer in device_data_buffer.items():
                if len(data_buffer) > 100:  # Process when buffer has enough data
                    # Send to big data service
                    async with aiohttp.ClientSession() as session:
                        async with session.post(
                            f"{BIGDATA_SERVICE}/process/iot-stream",
                            json={
                                "device_id": device_id,
                                "data_points": data_buffer[-100:],  # Send last 100 points
                                "processing_type": "iot_analytics"
                            }
                        ) as response:
                            if response.status == 200:
                                # Clear processed data from buffer
                                device_data_buffer[device_id] = device_data_buffer[device_id][-50:]
                            
        except Exception as e:
            logger.error(f"Error in IoT data processing: {e}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8060)
