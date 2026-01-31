const express = require('express');
const http = require('http');
const WorkflowWebSocket = require('./websocket/workflowService');

const app = express();
const server = http.createServer(app);
const port = process.env.PORT || 3001;

// Initialize WebSocket service
new WorkflowWebSocket(server);

// Configure middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'operational',
    services: {
      websocket: true,
      workflowOrchestrator: true
    }
  });
});

// Start server
server.listen(port, () => {
  console.log(`AI-enhanced backend running on port ${port}`);
  console.log('WebSocket service initialized for real-time workflow updates');
});