"""
Ingestion Service for Genomics + Blockchain + Quantum Stack
"""
import json
import hashlib
import asyncio
from kafka import KafkaProducer
from web3 import Web3
import ipfshttpclient

# Configure Kafka producer
producer = KafkaProducer(
    bootstrap_servers=['kafka:9092'],
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

# Configure Web3
w3 = Web3(Web3.HTTPProvider('http://ethereum:8545'))
with open('../../contracts/GenomicRegistry.json') as f:
    contract_json = json.load(f)
contract_address = '0x123...'  # Replace with actual address
contract = w3.eth.contract(address=contract_address, abi=contract_json['abi'])

# Configure IPFS client
ipfs_client = ipfshttpclient.connect('/ip4/127.0.0.1/tcp/5001')

def compute_merkle_root(data_chunks):
    """Compute Merkle root from data chunks"""
    if len(data_chunks) == 0:
        return hashlib.sha256(b'').hexdigest()
    
    if len(data_chunks) == 1:
        return hashlib.sha256(data_chunks[0]).hexdigest()
    
    mid = len(data_chunks) // 2
    left = compute_merkle_root(data_chunks[:mid])
    right = compute_merkle_root(data_chunks[mid:])
    return hashlib.sha256(left.encode() + right.encode()).hexdigest()

async def process_genomic_data(data_file, metadata, price):
    """Process genomic data file and register on blockchain"""
    # Upload to IPFS
    ipfs_result = ipfs_client.add(data_file)
    ipfs_hash = ipfs_result['Hash']
    
    # Compute Merkle root
    with open(data_file, 'rb') as f:
        content = f.read()
    chunks = [content[i:i+1024] for i in range(0, len(content), 1024)]
    merkle_root = compute_merkle_root(chunks)
    
    # Prepare event for Kafka
    event = {
        "event_type": "GENOMIC_DATA_INGESTED",
        "ipfs_hash": ipfs_hash,
        "merkle_root": merkle_root,
        "metadata": metadata,
        "price": price
    }
    
    # Publish to Kafka
    producer.send('genomic-data-events', event)
    print(f"Published event: {event['event_type']} for data {ipfs_hash}")
    
    return ipfs_hash
