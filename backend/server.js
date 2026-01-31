// server.js
const express = require('express');
const cors = require('cors');
const AWS = require('aws-sdk');
const Web3 = require('web3');
const app = express();
const port = process.env.PORT || 3001;

// Configure AWS
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1'
});

const dynamoDB = new AWS.DynamoDB.DocumentClient();
const TABLE_NAME = process.env.TABLE_NAME;
const QUANTUM_TABLE_NAME = process.env.QUANTUM_TABLE_NAME || TABLE_NAME;

// Configure Web3
const web3 = new Web3(process.env.ETH_RPC);
const contractABI = JSON.parse(process.env.CONTRACT_ABI);
const contractAddress = process.env.CONTRACT_ADDRESS;
const contract = new web3.eth.Contract(contractABI, contractAddress);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/api/readings', async (req, res) => {
  try {
    const { deviceId, limit = 20 } = req.query;
    
    const params = {
      TableName: TABLE_NAME,
      KeyConditionExpression: 'deviceId = :deviceId',
      ExpressionAttributeValues: {
        ':deviceId': deviceId
      },
      ScanIndexForward: false,
      Limit: parseInt(limit)
    };
    
    const data = await dynamoDB.query(params).promise();
    res.json(data.Items);
  } catch (error) {
    console.error('Error fetching readings:', error);
    res.status(500).json({ error: 'Failed to fetch readings' });
  }
});

// Get quantum-enhanced data
app.get('/api/quantum-readings', async (req, res) => {
  try {
    const { deviceId, limit = 20 } = req.query;
    
    const params = {
      TableName: QUANTUM_TABLE_NAME,
      KeyConditionExpression: 'deviceId = :deviceId',
      ExpressionAttributeValues: {
        ':deviceId': `quantum-${deviceId}`
      },
      ScanIndexForward: false,
      Limit: parseInt(limit)
    };
    
    const data = await dynamoDB.query(params).promise();
    res.json(data.Items);
  } catch (error) {
    console.error('Error fetching quantum readings:', error);
    res.status(500).json({ error: 'Failed to fetch quantum readings' });
  }
});

// Get blockchain events
app.get('/api/blockchain-events', async (req, res) => {
  try {
    const { deviceId, fromBlock = 0, toBlock = 'latest' } = req.query;
    
    const events = await contract.getPastEvents('ReadingRecorded', {
      filter: { deviceId },
      fromBlock,
      toBlock
    });
    
    res.json(events);
  } catch (error) {
    console.error('Error fetching blockchain events:', error);
    res.status(500).json({ error: 'Failed to fetch blockchain events' });
  }
});

// Get device list
app.get('/api/devices', async (req, res) => {
  try {
    const params = {
      TableName: TABLE_NAME,
      ProjectionExpression: 'deviceId'
    };
    
    const data = await dynamoDB.scan(params).promise();
    
    // Extract unique device IDs
    const deviceIds = [...new Set(data.Items.map(item => item.deviceId))];
    
    res.json(deviceIds);
  } catch (error) {
    console.error('Error fetching devices:', error);
    res.status(500).json({ error: 'Failed to fetch devices' });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
