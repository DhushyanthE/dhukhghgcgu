[IoT Device]
    │ MQTT publish (topic: devices/<id>/data)
    ▼
[AWS IoT Core]
    │ IoT Rule
    ▼
[AWS Lambda: ingestSensorData]
    • write to DynamoDB
    • publish SNS "newData"
    ▼
[SNS Topic: newData]
    │
    ├─► [AWS Lambda: processData]
    │    • load recent history from DynamoDB
    │    • anomaly‐detect (Python/pandas)
    │    • ask OpenAI GPT for "explanation & risk score"
    │    • write result on Ethereum via web3.py
    │    • store enriched record back to DynamoDB
    │
    └─► [AWS Lambda: quantumEnhance] (NEW)
         • quantum-resistant signature generation
         • quantum circuit optimization
         • enhanced anomaly detection with quantum algorithms
         • feeds results to processData
    ▼
[Backend API (Express)]
    • reads DynamoDB
    • serves REST/GraphQL
    • provides quantum verification endpoints
    ▼
[Frontend (React + Ethers.js)]
    • displays sensor stream & AI insights
    • optionally reads on-chain events
    • quantum security visualization
