/**
 * Indexing & Cache Service for Genomics + Blockchain + Quantum + AGI Workflow
 * 
 * This service:
 * - Indexes blockchain events into a PostgreSQL database
 * - Caches IPFS content
 * - Exposes GraphQL API for frontend & analytics
 */

const express = require('express');
const { ApolloServer, gql } = require('apollo-server-express');
const { ethers } = require('ethers');
const { Pool } = require('pg');
const socketIo = require('socket.io-client');
const axios = require('axios');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const { create } = require('ipfs-http-client');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
app.use(cors());
app.use(express.json());

// Connect to PostgreSQL
const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOST,
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: process.env.POSTGRES_PORT || 5432,
});

// Connect to Ethereum provider
const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);

// Load ABI
const ABI = JSON.parse(fs.readFileSync(process.env.ABI_PATH, 'utf8'));
const registry = new ethers.Contract(process.env.REGISTRY_ADDR, ABI, provider);

// Connect to IPFS
const ipfs = create({
  host: process.env.IPFS_HOST || 'localhost',
  port: process.env.IPFS_PORT || 5001,
  protocol: process.env.IPFS_PROTOCOL || 'http'
});

// Connect to Event Bus
const eventBusUrl = process.env.EVENT_BUS_URL || 'http://localhost:3000';
const socket = socketIo(eventBusUrl);

// GraphQL Schema
const typeDefs = gql`
  type Dataset {
    id: ID!
    owner: String!
    ipfsHash: String!
    metadata: String!
    price: String!
    active: Boolean!
    timestamp: Int!
    summary: String
    summaryCID: String
    quantumSeed: Int
  }

  type AccessRequest {
    id: ID!
    dataId: ID!
    requester: String!
    granted: Boolean!
    agiApproved: Boolean!
    timestamp: Int!
    assessment: String
    assessmentCID: String
    quantumSeed: Int
  }

  type AGIDecision {
    id: ID!
    dataId: ID!
    reqId: ID
    decision: String!
    reasoning: String!
    confidence: Float!
    quantumSeed: Int!
    timestamp: Int!
  }

  type AGISummary {
    id: ID!
    dataId: ID!
    summary: String!
    ipfsHash: String!
    quantumSeed: Int!
    timestamp: Int!
  }

  type Query {
    datasets(limit: Int, offset: Int): [Dataset!]!
    dataset(id: ID!): Dataset
    accessRequests(limit: Int, offset: Int, dataId: ID, requester: String): [AccessRequest!]!
    accessRequest(id: ID!): AccessRequest
    agiDecisions(limit: Int, offset: Int, dataId: ID): [AGIDecision!]!
    agiSummaries(limit: Int, offset: Int, dataId: ID): [AGISummary!]!
    stats: Stats!
  }

  type Stats {
    datasetCount: Int!
    requestCount: Int!
    approvedRequestCount: Int!
    deniedRequestCount: Int!
    pendingRequestCount: Int!
    totalDataValue: String!
    activeDatasetCount: Int!
  }
`;

// GraphQL Resolvers
const resolvers = {
  Query: {
    datasets: async (_, { limit = 100, offset = 0 }) => {
      const result = await pool.query(
        'SELECT * FROM datasets ORDER BY timestamp DESC LIMIT $1 OFFSET $2',
        [limit, offset]
      );
      return result.rows;
    },
    dataset: async (_, { id }) => {
      const result = await pool.query('SELECT * FROM datasets WHERE id = $1', [id]);
      return result.rows[0];
    },
    accessRequests: async (_, { limit = 100, offset = 0, dataId, requester }) => {
      let query = 'SELECT * FROM access_requests';
      const params = [];
      
      if (dataId || requester) {
        query += ' WHERE';
        
        if (dataId) {
          query += ' data_id = $' + (params.length + 1);
          params.push(dataId);
        }
        
        if (dataId && requester) {
          query += ' AND';
        }
        
        if (requester) {
          query += ' requester = $' + (params.length + 1);
          params.push(requester);
        }
      }
      
      query += ' ORDER BY timestamp DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
      params.push(limit, offset);
      
      const result = await pool.query(query, params);
      return result.rows;
    },
    accessRequest: async (_, { id }) => {
      const result = await pool.query('SELECT * FROM access_requests WHERE id = $1', [id]);
      return result.rows[0];
    },
    agiDecisions: async (_, { limit = 100, offset = 0, dataId }) => {
      let query = 'SELECT * FROM agi_decisions';
      const params = [];
      
      if (dataId) {
        query += ' WHERE data_id = $1';
        params.push(dataId);
      }
      
      query += ' ORDER BY timestamp DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
      params.push(limit, offset);
      
      const result = await pool.query(query, params);
      return result.rows;
    },
    agiSummaries: async (_, { limit = 100, offset = 0, dataId }) => {
      let query = 'SELECT * FROM agi_summaries';
      const params = [];
      
      if (dataId) {
        query += ' WHERE data_id = $1';
        params.push(dataId);
      }
      
      query += ' ORDER BY timestamp DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
      params.push(limit, offset);
      
      const result = await pool.query(query, params);
      return result.rows;
    },
    stats: async () => {
      // Get dataset count
      const datasetCountResult = await pool.query('SELECT COUNT(*) FROM datasets');
      const datasetCount = parseInt(datasetCountResult.rows[0].count);
      
      // Get active dataset count
      const activeDatasetCountResult = await pool.query('SELECT COUNT(*) FROM datasets WHERE active = true');
      const activeDatasetCount = parseInt(activeDatasetCountResult.rows[0].count);
      
      // Get request count
      const requestCountResult = await pool.query('SELECT COUNT(*) FROM access_requests');
      const requestCount = parseInt(requestCountResult.rows[0].count);
      
      // Get approved request count
      const approvedRequestCountResult = await pool.query('SELECT COUNT(*) FROM access_requests WHERE granted = true');
      const approvedRequestCount = parseInt(approvedRequestCountResult.rows[0].count);
      
      // Get denied request count
      const deniedRequestCountResult = await pool.query('SELECT COUNT(*) FROM access_requests WHERE agi_approved = false');
      const deniedRequestCount = parseInt(deniedRequestCountResult.rows[0].count);
      
      // Get pending request count
      const pendingRequestCountResult = await pool.query('SELECT COUNT(*) FROM access_requests WHERE granted = false AND agi_approved IS NULL');
      const pendingRequestCount = parseInt(pendingRequestCountResult.rows[0].count);
      
      // Get total data value
      const totalDataValueResult = await pool.query('SELECT SUM(price::numeric) FROM datasets');
      const totalDataValue = totalDataValueResult.rows[0].sum || '0';
      
      return {
        datasetCount,
        requestCount,
        approvedRequestCount,
        deniedRequestCount,
        pendingRequestCount,
        totalDataValue,
        activeDatasetCount
      };
    }
  }
};

// Initialize Apollo Server
async function startApolloServer() {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => {
      // Add authentication context here if needed
      return {};
    }
  });
  
  await server.start();
  server.applyMiddleware({ app });
  
  console.log(`GraphQL server ready at http://localhost:${process.env.PORT || 3003}${server.graphqlPath}`);
}

// Initialize database tables
async function initDatabase() {
  try {
    // Create datasets table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS datasets (
        id SERIAL PRIMARY KEY,
        owner VARCHAR(42) NOT NULL,
        ipfs_hash TEXT NOT NULL,
        metadata JSONB NOT NULL,
        price VARCHAR(78) NOT NULL,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        timestamp BIGINT NOT NULL,
        summary TEXT,
        summary_cid TEXT,
        quantum_seed BIGINT
      )
    `);
    
    // Create access_requests table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS access_requests (
        id SERIAL PRIMARY KEY,
        data_id INTEGER NOT NULL,
        requester VARCHAR(42) NOT NULL,
        granted BOOLEAN NOT NULL DEFAULT FALSE,
        agi_approved BOOLEAN,
        timestamp BIGINT NOT NULL,
        assessment TEXT,
        assessment_cid TEXT,
        quantum_seed BIGINT,
        FOREIGN KEY (data_id) REFERENCES datasets(id)
      )
    `);
    
    // Create agi_decisions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS agi_decisions (
        id UUID PRIMARY KEY,
        data_id INTEGER NOT NULL,
        req_id INTEGER,
        decision VARCHAR(10) NOT NULL,
        reasoning TEXT NOT NULL,
        confidence FLOAT NOT NULL,
        quantum_seed BIGINT NOT NULL,
        timestamp BIGINT NOT NULL,
        FOREIGN KEY (data_id) REFERENCES datasets(id),
        FOREIGN KEY (req_id) REFERENCES access_requests(id)
      )
    `);
    
    // Create agi_summaries table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS agi_summaries (
        id UUID PRIMARY KEY,
        data_id INTEGER NOT NULL,
        summary TEXT NOT NULL,
        ipfs_hash TEXT NOT NULL,
        quantum_seed BIGINT NOT NULL,
        timestamp BIGINT NOT NULL,
        FOREIGN KEY (data_id) REFERENCES datasets(id)
      )
    `);
    
    // Create ipfs_cache table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ipfs_cache (
        cid TEXT PRIMARY KEY,
        content JSONB NOT NULL,
        timestamp BIGINT NOT NULL
      )
    `);
    
    console.log('Database tables initialized');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

// Index past events
async function indexPastEvents() {
  try {
    console.log('Indexing past events...');
    
    // Get the latest block we've indexed
    const latestIndexedResult = await pool.query('SELECT MAX(timestamp) FROM datasets');
    const latestIndexed = latestIndexedResult.rows[0].max || 0;
    
    // Convert timestamp to approximate block number (assuming 15s block time)
    const fromBlock = Math.max(0, Math.floor((latestIndexed - 1000000) / 15));
    
    // Get DataRegistered events
    const dataRegisteredFilter = registry.filters.DataRegistered();
    const dataRegisteredEvents = await registry.queryFilter(dataRegisteredFilter, fromBlock);
    
    console.log(`Found ${dataRegisteredEvents.length} DataRegistered events`);
    
    // Process each event
    for (const event of dataRegisteredEvents) {
      const dataId = event.args.dataId.toNumber();
      const owner = event.args.owner;
      const ipfsHash = event.args.ipfsHash;
      
      // Get block timestamp
      const block = await provider.getBlock(event.blockNumber);
      const timestamp = block.timestamp;
      
      // Get dataset details from contract
      const dataset = await registry.datasets(dataId);
      
      // Check if dataset already exists
      const existingResult = await pool.query('SELECT id FROM datasets WHERE id = $1', [dataId]);
      
      if (existingResult.rows.length === 0) {
        // Insert dataset
        await pool.query(
          'INSERT INTO datasets (id, owner, ipfs_hash, metadata, price, active, timestamp) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          [
            dataId,
            owner,
            ipfsHash,
            dataset.metadata,
            dataset.price.toString(),
            dataset.active,
            timestamp
          ]
        );
        
        console.log(`Indexed dataset ${dataId}`);
      }
    }
    
    // Get AccessRequested events
    const accessRequestedFilter = registry.filters.AccessRequested();
    const accessRequestedEvents = await registry.queryFilter(accessRequestedFilter, fromBlock);
    
    console.log(`Found ${accessRequestedEvents.length} AccessRequested events`);
    
    // Process each event
    for (const event of accessRequestedEvents) {
      const dataId = event.args.dataId.toNumber();
      const reqId = event.args.reqId.toNumber();
      const user = event.args.user;
      
      // Get block timestamp
      const block = await provider.getBlock(event.blockNumber);
      const timestamp = block.timestamp;
      
      // Get request details from contract
      const request = await registry.accessRequests(reqId);
      
      // Check if request already exists
      const existingResult = await pool.query('SELECT id FROM access_requests WHERE id = $1', [reqId]);
      
      if (existingResult.rows.length === 0) {
        // Insert request
        await pool.query(
          'INSERT INTO access_requests (id, data_id, requester, granted, timestamp) VALUES ($1, $2, $3, $4, $5)',
          [
            reqId,
            dataId,
            user,
            request.granted,
            timestamp
          ]
        );
        
        console.log(`Indexed access request ${reqId}`);
      }
    }
    
    // Get DataSummarized events
    const dataSummarizedFilter = registry.filters.DataSummarized();
    const dataSummarizedEvents = await registry.queryFilter(dataSummarizedFilter, fromBlock);
    
    console.log(`Found ${dataSummarizedEvents.length} DataSummarized events`);
    
    // Process each event
    for (const event of dataSummarizedEvents) {
      const dataId = event.args.dataId.toNumber();
      const summaryCID = event.args.summaryCID;
      const quantumSeed = event.args.quantumSeed.toNumber();
      
      // Get block timestamp
      const block = await provider.getBlock(event.blockNumber);
      const timestamp = block.timestamp;
      
      // Fetch summary from IPFS
      let summary = null;
      try {
        // Check cache first
        const cachedResult = await pool.query('SELECT content FROM ipfs_cache WHERE cid = $1', [summaryCID]);
        
        if (cachedResult.rows.length > 0) {
          summary = cachedResult.rows[0].content.summary;
        } else {
          // Fetch from IPFS
          const content = await fetchFromIpfs(summaryCID);
          summary = content.summary;
          
          // Cache the content
          await pool.query(
            'INSERT INTO ipfs_cache (cid, content, timestamp) VALUES ($1, $2, $3)',
            [summaryCID, content, timestamp]
          );
        }
        
        // Update dataset with summary
        await pool.query(
          'UPDATE datasets SET summary = $1, summary_cid = $2, quantum_seed = $3 WHERE id = $4',
          [summary, summaryCID, quantumSeed, dataId]
        );
        
        console.log(`Indexed summary for dataset ${dataId}`);
      } catch (error) {
        console.error(`Error fetching summary from IPFS (${summaryCID}):`, error);
      }
    }
    
    // Get AccessApproved events
    const accessApprovedFilter = registry.filters.AccessApproved();
    const accessApprovedEvents = await registry.queryFilter(accessApprovedFilter, fromBlock);
    
    console.log(`Found ${accessApprovedEvents.length} AccessApproved events`);
    
    // Process each event
    for (const event of accessApprovedEvents) {
      const dataId = event.args.dataId.toNumber();
      const reqId = event.args.reqId.toNumber();
      const agiNoteCID = event.args.agiNoteCID;
      const quantumSeed = event.args.quantumSeed.toNumber();
      
      // Get block timestamp
      const block = await provider.getBlock(event.blockNumber);
      const timestamp = block.timestamp;
      
      // Fetch assessment from IPFS
      let assessment = null;
      try {
        // Check cache first
        const cachedResult = await pool.query('SELECT content FROM ipfs_cache WHERE cid = $1', [agiNoteCID]);
        
        if (cachedResult.rows.length > 0) {
          assessment = cachedResult.rows[0].content.assessment;
        } else {
          // Fetch from IPFS
          const content = await fetchFromIpfs(agiNoteCID);
          assessment = content.assessment;
          
          // Cache the content
          await pool.query(
            'INSERT INTO ipfs_cache (cid, content, timestamp) VALUES ($1, $2, $3)',
            [agiNoteCID, content, timestamp]
          );
        }
        
        // Update access request with assessment
        await pool.query(
          'UPDATE access_requests SET assessment = $1, assessment_cid = $2, quantum_seed = $3, agi_approved = true WHERE id = $4',
          [assessment, agiNoteCID, quantumSeed, reqId]
        );
        
        console.log(`Indexed assessment for request ${reqId}`);
      } catch (error) {
        console.error(`Error fetching assessment from IPFS (${agiNoteCID}):`, error);
      }
    }
    
    // Get AccessDenied events
    const accessDeniedFilter = registry.filters.AccessDenied();
    const accessDeniedEvents = await registry.queryFilter(accessDeniedFilter, fromBlock);
    
    console.log(`Found ${accessDeniedEvents.length} AccessDenied events`);
    
    // Process each event
    for (const event of accessDeniedEvents) {
      const dataId = event.args.dataId.toNumber();
      const reqId = event.args.reqId.toNumber();
      const reason = event.args.reason;
      const quantumSeed = event.args.quantumSeed.toNumber();
      
      // Get block timestamp
      const block = await provider.getBlock(event.blockNumber);
      const timestamp = block.timestamp;
      
      // Update access request
      await pool.query(
        'UPDATE access_requests SET assessment = $1, quantum_seed = $2, agi_approved = false WHERE id = $3',
        [reason, quantumSeed, reqId]
      );
      
      console.log(`Indexed denial for request ${reqId}`);
    }
    
    // Get AccessGranted events
    const accessGrantedFilter = registry.filters.AccessGranted();
    const accessGrantedEvents = await registry.queryFilter(accessGrantedFilter, fromBlock);
    
    console.log(`Found ${accessGrantedEvents.length} AccessGranted events`);
    
    // Process each event
    for (const event of accessGrantedEvents) {
      const dataId = event.args.dataId.toNumber();
      const reqId = event.args.reqId.toNumber();
      
      // Update access request
      await pool.query(
        'UPDATE access_requests SET granted = true WHERE id = $1',
        [reqId]
      );
      
      console.log(`Indexed grant for request ${reqId}`);
    }
    
    console.log('Finished indexing past events');
  } catch (error) {
    console.error('Error indexing past events:', error);
  }
}

// Fetch content from IPFS
async function fetchFromIpfs(cid) {
  try {
    // Try to fetch from IPFS node
    const chunks = [];
    for await (const chunk of ipfs.cat(cid)) {
      chunks.push(chunk);
    }
    
    const content = Buffer.concat(chunks).toString();
    return JSON.parse(content);
  } catch (error) {
    console.error(`Error fetching from local IPFS node: ${error}`);
    
    // Fallback to IPFS gateway
    try {
      const response = await axios.get(`https://ipfs.io/ipfs/${cid}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching from IPFS gateway: ${error}`);
      throw error;
    }
  }
}

// Listen for events from Event Bus
socket.on('connect', () => {
  console.log('Connected to Event Bus');
  
  // Subscribe to all relevant topics
  socket.emit('subscribe', [
    'data:registered',
    'access:requested',
    'agi:decision',
    'agi:summary',
    'access:granted',
    'access:denied'
  ]);
});

socket.on('disconnect', () => {
  console.log('Disconnected from Event Bus');
});

// Handle events from Event Bus
socket.on('event', async (data) => {
  const { topic, event } = data;
  
  console.log(`Received event from ${topic}: ${event.id}`);
  
  try {
    switch (topic) {
      case 'data:registered':
        await handleDataRegistered(event);
        break;
      case 'access:requested':
        await handleAccessRequested(event);
        break;
      case 'agi:decision':
        await handleAgiDecision(event);
        break;
      case 'agi:summary':
        await handleAgiSummary(event);
        break;
      case 'access:granted':
        await handleAccessGranted(event);
        break;
      case 'access:denied':
        await handleAccessDenied(event);
        break;
    }
  } catch (error) {
    console.error(`Error handling ${topic} event:`, error);
  }
});

// Handle DataRegistered event
async function handleDataRegistered(event) {
  try {
    const { dataId, owner, ipfsHash, metadata, price, timestamp } = event;
    
    // Check if dataset already exists
    const existingResult = await pool.query('SELECT id FROM datasets WHERE id = $1', [dataId]);
    
    if (existingResult.rows.length === 0) {
      // Parse metadata if it's a string
      const metadataObj = typeof metadata === 'string' ? JSON.parse(metadata) : metadata;
      
      // Insert dataset
      await pool.query(
        'INSERT INTO datasets (id, owner, ipfs_hash, metadata, price, active, timestamp) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [
          dataId,
          owner,
          ipfsHash,
          metadataObj,
          price,
          true,
          timestamp || Math.floor(Date.now() / 1000)
        ]
      );
      
      console.log(`Indexed dataset ${dataId} from Event Bus`);
    }
  } catch (error) {
    console.error('Error handling DataRegistered event:', error);
  }
}

// Handle AccessRequested event
async function handleAccessRequested(event) {
  try {
    const { dataId, reqId, requester, timestamp } = event;
    
    // Check if request already exists
    const existingResult = await pool.query('SELECT id FROM access_requests WHERE id = $1', [reqId]);
    
    if (existingResult.rows.length === 0) {
      // Insert request
      await pool.query(
        'INSERT INTO access_requests (id, data_id, requester, granted, timestamp) VALUES ($1, $2, $3, $4, $5)',
        [
          reqId,
          dataId,
          requester,
          false,
          timestamp || Math.floor(Date.now() / 1000)
        ]
      );
      
      console.log(`Indexed access request ${reqId} from Event Bus`);
    }
  } catch (error) {
    console.error('Error handling AccessRequested event:', error);
  }
}

// Handle AGI Decision event
async function handleAgiDecision(event) {
  try {
    const { id, dataId, reqId, decision, reasoning, confidence, quantumSeed, timestamp } = event;
    
    // Check if decision already exists
    const existingResult = await pool.query('SELECT id FROM agi_decisions WHERE id = $1', [id]);
    
    if (existingResult.rows.length === 0) {
      // Insert decision
      await pool.query(
        'INSERT INTO agi_decisions (id, data_id, req_id, decision, reasoning, confidence, quantum_seed, timestamp) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [
          id,
          dataId,
          reqId,
          decision,
          reasoning,
          confidence,
          quantumSeed,
          timestamp || Math.floor(Date.now() / 1000)
        ]
      );
      
      // Update access request
      if (reqId) {
        await pool.query(
          'UPDATE access_requests SET agi_approved = $1, assessment = $2, quantum_seed = $3 WHERE id = $4',
          [
            decision === 'APPROVE',
            reasoning,
            quantumSeed,
            reqId
          ]
        );
      }
      
      console.log(`Indexed AGI decision ${id} from Event Bus`);
    }
  } catch (error) {
    console.error('Error handling AGI Decision event:', error);
  }
}

// Handle AGI Summary event
async function handleAgiSummary(event) {
  try {
    const { id, dataId, summary, ipfsHash, quantumSeed, timestamp } = event;
    
    // Check if summary already exists
    const existingResult = await pool.query('SELECT id FROM agi_summaries WHERE id = $1', [id]);
    
    if (existingResult.rows.length === 0) {
      // Insert summary
      await pool.query(
        'INSERT INTO agi_summaries (id, data_id, summary, ipfs_hash, quantum_seed, timestamp) VALUES ($1, $2, $3, $4, $5, $6)',
        [
          id,
          dataId,
          summary,
          ipfsHash,
          quantumSeed,
          timestamp || Math.floor(Date.now() / 1000)
        ]
      );
      
      // Update dataset
      await pool.query(
        'UPDATE datasets SET summary = $1, quantum_seed = $2 WHERE id = $3',
        [
          summary,
          quantumSeed,
          dataId
        ]
      );
      
      console.log(`Indexed AGI summary ${id} from Event Bus`);
    }
  } catch (error) {
    console.error('Error handling AGI Summary event:', error);
  }
}

// Handle AccessGranted event
async function handleAccessGranted(event) {
  try {
    const { dataId, reqId } = event;
    
    // Update access request
    await pool.query(
      'UPDATE access_requests SET granted = true WHERE id = $1',
      [reqId]
    );
    
    console.log(`Updated access request ${reqId} as granted from Event Bus`);
  } catch (error) {
    console.error('Error handling AccessGranted event:', error);
  }
}

// Handle AccessDenied event
async function handleAccessDenied(event) {
  try {
    const { dataId, reqId, reason, quantumSeed } = event;
    
    // Update access request
    await pool.query(
      'UPDATE access_requests SET agi_approved = false, assessment = $1, quantum_seed = $2 WHERE id = $3',
      [
        reason,
        quantumSeed,
        reqId
      ]
    );
    
    console.log(`Updated access request ${reqId} as denied from Event Bus`);
  } catch (error) {
    console.error('Error handling AccessDenied event:', error);
  }
}

// API Routes

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    connectedToEventBus: socket.connected,
    postgresConnected: pool ? true : false
  });
});

// IPFS proxy endpoint
app.get('/api/ipfs/:cid', async (req, res) => {
  try {
    const { cid } = req.params;
    
    // Check cache first
    const cachedResult = await pool.query('SELECT content FROM ipfs_cache WHERE cid = $1', [cid]);
    
    if (cachedResult.rows.length > 0) {
      return res.json(cachedResult.rows[0].content);
    }
    
    // Fetch from IPFS
    const content = await fetchFromIpfs(cid);
    
    // Cache the content
    await pool.query(
      'INSERT INTO ipfs_cache (cid, content, timestamp) VALUES ($1, $2, $3) ON CONFLICT (cid) DO UPDATE SET content = $2, timestamp = $3',
      [cid, content, Math.floor(Date.now() / 1000)]
    );
    
    res.json(content);
  } catch (error) {
    console.error('Error fetching from IPFS:', error);
    res.status(500).json({ error: 'Failed to fetch from IPFS' });
  }
});

// Start server
async function startServer() {
  try {
    // Initialize database
    await initDatabase();
    
    // Start Apollo Server
    await startApolloServer();
    
    // Index past events
    await indexPastEvents();
    
    // Start Express server
    const PORT = process.env.PORT || 3003;
    app.listen(PORT, () => {
      console.log(`Indexing & Cache service running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
  }
}

startServer();