# processData/app.py
import os, json, time
import boto3, pandas as pd
from web3 import Web3
import openai
import hashlib

# AWS clients
ddb = boto3.resource('dynamodb').Table(os.environ['TABLE_NAME'])
quantum_table = boto3.resource('dynamodb').Table(os.environ.get('QUANTUM_TABLE_NAME', os.environ['TABLE_NAME']))
openai.api_key = os.environ['OPENAI_API_KEY']

# Ethereum config
w3 = Web3(Web3.HTTPProvider(os.environ['ETH_RPC']))
acct = w3.eth.account.from_key(os.environ['PRIVATE_KEY'])
contract = w3.eth.contract(
    address=os.environ['CONTRACT_ADDRESS'],
    abi=json.loads(os.environ['CONTRACT_ABI'])
)

def lambda_handler(event, context):
    # 1) Get new record from SNS
    rec = json.loads(event['Records'][0]['Sns']['Message'])
    
    # Check if this is standard or enhanced data
    is_enhanced = 'quantum_enhanced' in rec
    
    # Extract device ID and timestamp
    if is_enhanced:
        device = rec['deviceId']
        ts = rec['timestamp']
        temp = rec['original_reading']['temperature']
        quantum_data = rec['quantum_enhanced']
    else:
        device = rec['deviceId']
        ts = rec['timestamp']
        temp = rec['readings']['temperature']
        quantum_data = None
    
    # 2) Load history (last N readings)
    resp = ddb.query(
        KeyConditionExpression="deviceId = :d",
        ExpressionAttributeValues={":d": device},
        ScanIndexForward=False, Limit=20
    )
    df = pd.DataFrame(resp['Items'])
    
    # 3) Anomaly detection
    if quantum_data and 'anomaly_detection' in quantum_data:
        # Use quantum-enhanced anomaly score if available
        z = quantum_data['anomaly_detection']['quantum_enhanced_scores'][0]
        anomaly = z > 2.2  # Slightly higher threshold for quantum-enhanced scores
        anomaly_method = "quantum"
    else:
        # Simple anomaly detection: z-score
        mean, std = df['temperature'].mean(), df['temperature'].std() or 1
        z = abs((temp - mean)/std)
        anomaly = z > 2  # boolean
        anomaly_method = "classical"
    
    # 4) Check if quantum signature is available
    if quantum_data and 'signature' in quantum_data:
        signature = quantum_data['signature']['signature']
        signature_method = "quantum-resistant"
    else:
        # Generate classical signature
        data_string = f"{device}-{ts}-{temp}"
        signature = hashlib.sha256(data_string.encode()).hexdigest()
        signature_method = "classical"
    
    # 5) AGI explain & score with enhanced context
    prompt = f"""
    You are a monitoring AGI. A device {device} recorded temperature={temp} at {ts}. 
    Recent readings: {df['temperature'].tolist()}.
    Anomaly detection method: {anomaly_method}
    Anomaly score (z): {z}
    Signature method: {signature_method}
    
    Is this an anomaly? Explain in 2 sentences and give a risk score (0–1).
    Also suggest one action to take based on this data.
    """
    complet = openai.ChatCompletion.create(
        model="gpt-4o-mini",
        messages=[{"role":"user","content": prompt}]
    )
    ai_resp = complet.choices[0].message.content.strip()
    
    # 6) Write on Ethereum with enhanced data
    tx = contract.functions.recordEnhancedReading(
        device,
        ts,
        int(temp*100),
        int(z*100),
        signature_method == "quantum-resistant",
        signature,
        ai_resp
    ).buildTransaction({
        'from': acct.address,
        'nonce': w3.eth.getTransactionCount(acct.address),
        'gas': 250_000,  # Increased gas limit for enhanced function
        'gasPrice': w3.toWei('20','gwei')
    })
    signed = acct.sign_transaction(tx)
    tx_hash = w3.eth.sendRawTransaction(signed.rawTransaction)
    
    # 7) Store enriched record with quantum data if available
    enriched_item = {
        'deviceId': device,
        'timestamp': ts,
        'temperature': temp,
        'anomalyZ': float(z),
        'anomaly': anomaly,
        'signature': signature,
        'signatureMethod': signature_method,
        'aiResponse': ai_resp
    }
    if quantum_data:
        enriched_item['quantumEnhanced'] = quantum_data
    ddb.put_item(Item=enriched_item)
    return {
        'statusCode': 200,
        'body': json.dumps('Record processed and stored successfully!'),
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        }
    }
