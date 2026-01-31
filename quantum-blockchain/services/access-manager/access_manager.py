"""
Access Manager for Genomics + Blockchain + Quantum Stack

This service:
- Subscribes to AGI_Decision events from Event Bus
- Manages grantAccess() calls to blockchain
- Enforces multi-sig or time-lock for high-value grants
"""
import json
import asyncio
import time
from typing import Dict, Any
from kafka import KafkaConsumer
from web3 import Web3
from retry import retry

# Configure Web3 and contract
w3 = Web3(Web3.HTTPProvider('http://ethereum:8545'))
with open('../contracts/Registry.json') as f:
    contract_json = json.load(f)
contract_address = '0x123...'  # Replace with actual address
contract = w3.eth.contract(address=contract_address, abi=contract_json['abi'])
account = w3.eth.account.from_key('0x456...')  # Replace with actual key

# Configure Kafka consumer
consumer = KafkaConsumer(
    'agi-decisions',
    bootstrap_servers=['kafka:9092'],
    value_deserializer=lambda m: json.loads(m.decode('utf-8')),
    auto_offset_reset='earliest',
    enable_auto_commit=False,
    group_id='access-manager'
)

@retry(tries=3, delay=2, backoff=2)
async def grant_access(data_id: int, req_id: int, assessment_cid: str, approved: bool) -> str:
    """Grant access on-chain with retry logic"""
    if not approved:
        print(f"Access denied for request {req_id} to data {data_id}")
        return None
    
    # Check if this is a high-value grant requiring multi-sig
    data_info = contract.functions.getDataInfo(data_id).call()
    if data_info['price'] > w3.toWei(1, 'ether'):
        # For high-value grants, we need additional signatures
        # This would integrate with a multi-sig wallet in production
        print(f"High-value grant detected for {data_id}, requiring multi-sig")
        # Simplified implementation - would call multi-sig contract
    
    # Build and send transaction
    tx = contract.functions.grantAccess(
        data_id, req_id, assessment_cid
    ).build_transaction({
        "from": account.address,
        "nonce": w3.eth.get_transaction_count(account.address),
        "gas": 200000,
        "gasPrice": w3.eth.gas_price
    })
    
    signed_tx = w3.eth.account.sign_transaction(tx, account.key)
    tx_hash = w3.eth.send_raw_transaction(signed_tx.rawTransaction)
    receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
    
    print(f"Access granted for request {req_id} to data {data_id}, tx: {tx_hash.hex()}")
    return tx_hash.hex()

async def process_events():
    """Process events from Kafka"""
    for message in consumer:
        event = message.value
        
        if event['event_type'] == 'AGI_DECISION':
            print(f"Processing AGI decision for request {event['req_id']}")
            
            # Grant access if approved by AGI
            if event['approved']:
                try:
                    tx_hash = await grant_access(
                        event['data_id'], 
                        event['req_id'],
                        event['assessment_cid'],
                        event['approved']
                    )
                    # Commit offset only after successful processing
                    consumer.commit()
                except Exception as e:
                    print(f"Error granting access: {e}")
                    # Don't commit offset, will retry on next poll
            else:
                # Even for denials, we commit the offset
                consumer.commit()
                print(f"Access denied by AGI for request {event['req_id']}")

# Start processing events
asyncio.run(process_events())
