"""
Ingestion Service for Genomics + Blockchain + Quantum Stack

This service:
- Validates requester identity via DIDs
- Verifies data format and computes Merkle roots
- Publishes events to Kafka Event Bus
"""
import json
import hashlib
from typing import Dict, Any
import asyncio
from kafka import KafkaProducer
from did_resolver import resolve_did
from merkle_tools import MerkleTools

# Configure Kafka producer
producer = KafkaProducer(
    bootstrap_servers=['kafka:9092'],
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

async def validate_identity(did: str) -> Dict[str, Any]:
    """Validate DID and return resolved document"""
    try:
        did_document = await resolve_did(did)
        return {"valid": True, "document": did_document}
    except Exception as e:
        return {"valid": False, "error": str(e)}

def compute_merkle_root(data_chunks: list) -> str:
    """Compute Merkle root from data chunks"""
    merkle = MerkleTools()
    for chunk in data_chunks:
        merkle.add_leaf(hashlib.sha256(chunk.encode()).hexdigest())
    merkle.make_tree()
    return merkle.get_merkle_root()

async def process_genomic_data(data: Dict[str, Any]) -> None:
    """Process incoming genomic data and publish to event bus"""
    # Validate requester identity
    identity = await validate_identity(data.get("did", ""))
    if not identity["valid"]:
        print(f"Invalid identity: {identity['error']}")
        return
    
    # Compute Merkle root for data verification
    merkle_root = compute_merkle_root(data.get("data_chunks", []))
    
    # Prepare event for Kafka
    event = {
        "event_type": "GENOMIC_DATA_INGESTED",
        "data_id": data.get("id"),
        "owner": data.get("owner"),
        "ipfs_hash": data.get("ipfs_hash"),
        "merkle_root": merkle_root,
        "metadata": data.get("metadata", {}),
        "did": data.get("did"),
        "timestamp": data.get("timestamp")
    }
    
    # Publish to Kafka
    producer.send('genomic-data-events', event)
    print(f"Published event: {event['event_type']} for data {event['data_id']}")
