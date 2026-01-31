// WebSocket service for real-time workflow updates
const WebSocket = require('ws');
const redis = require('redis');
const { v4: uuidv4 } = require('uuid');

class WorkflowWebSocket {
  constructor(server) {
    this.wss = new WebSocket.Server({ server });
    this.redisClient = redis.createClient(process.env.REDIS_URL);
    this.activeSessions = new Map();

    this.redisClient.on('connect', () => {
      console.log('Connected to Redis for WebSocket service');
    });

    this.wss.on('connection', (ws, req) => {
      const workflowId = new URL(req.url, `http://${req.headers.host}`).searchParams.get('workflowId');
      const sessionId = uuidv4();

      // Store WebSocket connection with workflow context
      this.activeSessions.set(sessionId, { ws, workflowId });

      // Subscribe to Redis channel for workflow updates
      this.redisClient.subscribe(`workflow:${workflowId}`);

      ws.on('message', (message) => {
        this.handleClientMessage(sessionId, message);
      });

      ws.on('close', () => {
        this.handleConnectionClose(sessionId);
      });
    });

    this.redisClient.on('message', (channel, message) => {
      this.broadcastUpdate(channel, message);
    });
  }

  handleClientMessage(sessionId, message) {
    // Handle client-initiated workflow actions
    const session = this.activeSessions.get(sessionId);
    if (session) {
      try {
        const { type, data } = JSON.parse(message);
        console.log(`Received ${type} message for workflow ${session.workflowId}`);
      } catch (error) {
        console.error('Error processing client message:', error);
      }
    }
  }

  broadcastUpdate(channel, message) {
    const workflowId = channel.split(':')[1];
    this.activeSessions.forEach((session, sessionId) => {
      if (session.workflowId === workflowId && session.ws.readyState === WebSocket.OPEN) {
        session.ws.send(JSON.stringify({
          type: 'workflow_update',
          data: JSON.parse(message),
          timestamp: new Date().toISOString()
        }));
      }
    });
  }

  handleConnectionClose(sessionId) {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      this.redisClient.unsubscribe(`workflow:${session.workflowId}`);
      this.activeSessions.delete(sessionId);
    }
  }
}

module.exports = WorkflowWebSocket;