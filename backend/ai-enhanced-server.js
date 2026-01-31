#!/usr/bin/env node
/**
 * 🚀 Kontour Coin AI-Enhanced Backend Server
 * Comprehensive backend with AI integration (ChatGPT, Claude, Gemini, Deepseek)
 * Real-time workflow management and blockchain integration
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const axios = require('axios');
const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Configuration
const PORT = process.env.PORT || 3001;
const AI_WORKFLOW_SERVICE = process.env.AI_WORKFLOW_SERVICE || 'http://localhost:8080';
const REAL_TIME_SERVICE = process.env.REAL_TIME_SERVICE || 'http://localhost:8035';

// Service endpoints
const SERVICES = {
  aiWorkflow: AI_WORKFLOW_SERVICE,
  realTime: REAL_TIME_SERVICE,
  wallet: 'http://localhost:3002',
  agenticAI: 'http://localhost:8070',
  neuralNetwork: 'http://localhost:8050',
  bigData: 'http://localhost:8040',
  iot: 'http://localhost:8060',
  quantum: 'http://localhost:8030',
  integration: 'http://localhost:8010'
};

// Global state
let connectedClients = new Map();
let activeWorkflows = new Map();
let realtimeData = {
  workflows: [],
  aiMetrics: {},
  blockchainStats: {},
  systemHealth: {}
};

// WebSocket connection to AI Workflow Orchestrator
let aiWorkflowWs = null;

function connectToAIWorkflowService() {
  try {
    aiWorkflowWs = new WebSocket(`${AI_WORKFLOW_SERVICE.replace('http', 'ws')}/ws`);
    
    aiWorkflowWs.on('open', () => {
      console.log('✅ Connected to AI Workflow Orchestrator');
    });
    
    aiWorkflowWs.on('message', (data) => {
      try {
        const message = JSON.parse(data);
        handleAIWorkflowUpdate(message);
      } catch (error) {
        console.error('Error parsing AI workflow message:', error);
      }
    });
    
    aiWorkflowWs.on('close', () => {
      console.log('❌ Disconnected from AI Workflow Orchestrator');
      // Reconnect after 5 seconds
      setTimeout(connectToAIWorkflowService, 5000);
    });
    
    aiWorkflowWs.on('error', (error) => {
      console.error('AI Workflow WebSocket error:', error);
    });
  } catch (error) {
    console.error('Failed to connect to AI Workflow service:', error);
    setTimeout(connectToAIWorkflowService, 5000);
  }
}

function handleAIWorkflowUpdate(message) {
  // Broadcast workflow updates to all connected clients
  io.emit('workflow_update', message);
  
  // Update local state
  if (message.type === 'workflow_update') {
    const { workflow_id, event_type, data } = message;
    
    if (event_type === 'workflow_created') {
      activeWorkflows.set(workflow_id, data.workflow);
    } else if (event_type === 'workflow_completed' || event_type === 'workflow_failed') {
      // Keep completed workflows for history
      if (activeWorkflows.has(workflow_id)) {
        const workflow = activeWorkflows.get(workflow_id);
        workflow.status = data.status;
        workflow.completed_at = data.completed_at;
      }
    }
  }
  
  // Update real-time data
  realtimeData.workflows = Array.from(activeWorkflows.values());
}

// Socket.IO connection handling
io.on('connection', (socket) => {
  const clientId = uuidv4();
  connectedClients.set(clientId, {
    socket,
    connectedAt: new Date(),
    subscriptions: new Set()
  });
  
  console.log(`🔌 Client connected: ${clientId}`);
  
  // Send initial data
  socket.emit('initial_data', {
    workflows: realtimeData.workflows,
    aiMetrics: realtimeData.aiMetrics,
    blockchainStats: realtimeData.blockchainStats,
    systemHealth: realtimeData.systemHealth
  });
  
  // Handle client subscriptions
  socket.on('subscribe', (channels) => {
    const client = connectedClients.get(clientId);
    if (client) {
      channels.forEach(channel => client.subscriptions.add(channel));
      console.log(`📡 Client ${clientId} subscribed to:`, channels);
    }
  });
  
  socket.on('unsubscribe', (channels) => {
    const client = connectedClients.get(clientId);
    if (client) {
      channels.forEach(channel => client.subscriptions.delete(channel));
      console.log(`📡 Client ${clientId} unsubscribed from:`, channels);
    }
  });
  
  // Handle workflow operations
  socket.on('create_workflow', async (workflowData) => {
    try {
      const response = await axios.post(`${SERVICES.aiWorkflow}/workflows`, workflowData);
      socket.emit('workflow_created', response.data);
    } catch (error) {
      socket.emit('workflow_error', { error: error.message });
    }
  });
  
  socket.on('execute_workflow', async (workflowId) => {
    try {
      const response = await axios.post(`${SERVICES.aiWorkflow}/workflows/${workflowId}/execute`);
      socket.emit('workflow_execution_started', response.data);
    } catch (error) {
      socket.emit('workflow_error', { error: error.message });
    }
  });
  
  // Handle AI prompt execution
  socket.on('execute_ai_prompt', async (promptData) => {
    try {
      const response = await axios.post(`${SERVICES.aiWorkflow}/ai/prompt`, promptData);
      socket.emit('ai_prompt_result', response.data);
    } catch (error) {
      socket.emit('ai_prompt_error', { error: error.message });
    }
  });
  
  socket.on('disconnect', () => {
    connectedClients.delete(clientId);
    console.log(`🔌 Client disconnected: ${clientId}`);
  });
});

// REST API Endpoints

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'ai-enhanced-backend',
    timestamp: new Date().toISOString(),
    connectedClients: connectedClients.size,
    activeWorkflows: activeWorkflows.size,
    services: SERVICES
  });
});

// AI Workflow Management
app.get('/api/workflows', async (req, res) => {
  try {
    const response = await axios.get(`${SERVICES.aiWorkflow}/workflows`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching workflows:', error);
    res.status(500).json({ error: 'Failed to fetch workflows' });
  }
});

app.post('/api/workflows', async (req, res) => {
  try {
    const response = await axios.post(`${SERVICES.aiWorkflow}/workflows`, req.body);
    res.json(response.data);
  } catch (error) {
    console.error('Error creating workflow:', error);
    res.status(500).json({ error: 'Failed to create workflow' });
  }
});

app.get('/api/workflows/:id', async (req, res) => {
  try {
    const response = await axios.get(`${SERVICES.aiWorkflow}/workflows/${req.params.id}`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching workflow:', error);
    res.status(500).json({ error: 'Failed to fetch workflow' });
  }
});

app.post('/api/workflows/:id/execute', async (req, res) => {
  try {
    const response = await axios.post(`${SERVICES.aiWorkflow}/workflows/${req.params.id}/execute`);
    res.json(response.data);
  } catch (error) {
    console.error('Error executing workflow:', error);
    res.status(500).json({ error: 'Failed to execute workflow' });
  }
});

// AI Prompt Execution
app.post('/api/ai/prompt', async (req, res) => {
  try {
    const response = await axios.post(`${SERVICES.aiWorkflow}/ai/prompt`, req.body);
    res.json(response.data);
  } catch (error) {
    console.error('Error executing AI prompt:', error);
    res.status(500).json({ error: 'Failed to execute AI prompt' });
  }
});

// Service Integration Endpoints
app.get('/api/services/status', async (req, res) => {
  const serviceStatus = {};
  
  for (const [name, url] of Object.entries(SERVICES)) {
    try {
      const response = await axios.get(`${url}/health`, { timeout: 5000 });
      serviceStatus[name] = {
        status: 'healthy',
        url,
        response: response.data
      };
    } catch (error) {
      serviceStatus[name] = {
        status: 'unhealthy',
        url,
        error: error.message
      };
    }
  }
  
  res.json(serviceStatus);
});

// Real-time Data Endpoints
app.get('/api/realtime/metrics', (req, res) => {
  res.json(realtimeData);
});

// Blockchain Integration
app.get('/api/blockchain/stats', async (req, res) => {
  try {
    // Mock blockchain stats - replace with actual blockchain service call
    const stats = {
      blockHeight: Math.floor(Math.random() * 1000000),
      totalTransactions: Math.floor(Math.random() * 5000000),
      networkHashRate: Math.floor(Math.random() * 1000000000),
      difficulty: Math.floor(Math.random() * 1000000),
      activeNodes: Math.floor(Math.random() * 100) + 50,
      lastBlockTime: new Date().toISOString()
    };
    
    realtimeData.blockchainStats = stats;
    res.json(stats);
  } catch (error) {
    console.error('Error fetching blockchain stats:', error);
    res.status(500).json({ error: 'Failed to fetch blockchain stats' });
  }
});

// AI Metrics
app.get('/api/ai/metrics', async (req, res) => {
  try {
    const metrics = {
      totalPrompts: Math.floor(Math.random() * 10000),
      successRate: 0.95 + Math.random() * 0.05,
      averageResponseTime: Math.random() * 2000 + 500,
      activeModels: ['gpt-4', 'claude-3', 'gemini-pro', 'deepseek-coder'],
      tokensUsed: Math.floor(Math.random() * 1000000),
      costToday: Math.random() * 100
    };
    
    realtimeData.aiMetrics = metrics;
    res.json(metrics);
  } catch (error) {
    console.error('Error fetching AI metrics:', error);
    res.status(500).json({ error: 'Failed to fetch AI metrics' });
  }
});

// System Health
app.get('/api/system/health', (req, res) => {
  const health = {
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: process.cpuUsage(),
    connectedClients: connectedClients.size,
    activeWorkflows: activeWorkflows.size,
    timestamp: new Date().toISOString()
  };
  
  realtimeData.systemHealth = health;
  res.json(health);
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: error.message
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`🚀 AI-Enhanced Backend Server running on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/health`);
  
  // Connect to AI Workflow service
  connectToAIWorkflowService();
  
  // Start real-time data updates
  setInterval(() => {
    // Update system metrics
    realtimeData.systemHealth = {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      connectedClients: connectedClients.size,
      activeWorkflows: activeWorkflows.size,
      timestamp: new Date().toISOString()
    };
    
    // Broadcast to subscribed clients
    connectedClients.forEach((client, clientId) => {
      if (client.subscriptions.has('system_health')) {
        client.socket.emit('system_health_update', realtimeData.systemHealth);
      }
    });
  }, 5000);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Shutting down AI-Enhanced Backend Server...');
  server.close(() => {
    console.log('✅ Server shut down gracefully');
    process.exit(0);
  });
});

module.exports = app;
