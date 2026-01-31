/**
 * Event Bus Service for Genomics + Blockchain + Quantum + AGI Workflow
 * 
 * This service provides a centralized event bus for communication between microservices.
 * It uses Socket.IO for real-time event distribution and Redis for persistence.
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const Redis = require('ioredis');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Initialize Redis client
const redisClient = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || '',
});

// Initialize Express app
const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Event topics
const TOPICS = {
  BLOCKCHAIN_EVENTS: 'blockchain:events',
  DATA_REGISTERED: 'data:registered',
  ACCESS_REQUESTED: 'access:requested',
  AGI_DECISION: 'agi:decision',
  AGI_SUMMARY: 'agi:summary',
  ACCESS_GRANTED: 'access:granted',
  ACCESS_DENIED: 'access:denied',
  QUANTUM_SEED: 'quantum:seed',
  SYSTEM_ERROR: 'system:error',
  SYSTEM_METRICS: 'system:metrics',
};

// Store active subscribers
const subscribers = new Map();

// Event history (limited size)
const MAX_HISTORY_SIZE = 1000;
const eventHistory = new Map();

// Initialize event history for each topic
Object.values(TOPICS).forEach(topic => {
  eventHistory.set(topic, []);
});

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  
  // Generate a unique subscriber ID
  const subscriberId = uuidv4();
  subscribers.set(socket.id, { id: subscriberId, topics: new Set() });
  
  // Send available topics to the client
  socket.emit('topics', Object.values(TOPICS));
  
  // Subscribe to topics
  socket.on('subscribe', (topics) => {
    if (!Array.isArray(topics)) topics = [topics];
    
    const subscriber = subscribers.get(socket.id);
    if (subscriber) {
      topics.forEach(topic => {
        if (Object.values(TOPICS).includes(topic)) {
          subscriber.topics.add(topic);
          console.log(`Client ${socket.id} subscribed to ${topic}`);
          
          // Send recent events from history
          const history = eventHistory.get(topic) || [];
          socket.emit('history', { topic, events: history });
        }
      });
    }
  });
  
  // Unsubscribe from topics
  socket.on('unsubscribe', (topics) => {
    if (!Array.isArray(topics)) topics = [topics];
    
    const subscriber = subscribers.get(socket.id);
    if (subscriber) {
      topics.forEach(topic => {
        subscriber.topics.delete(topic);
        console.log(`Client ${socket.id} unsubscribed from ${topic}`);
      });
    }
  });
  
  // Publish event
  socket.on('publish', async (data) => {
    try {
      const { topic, event } = data;
      
      if (!topic || !event) {
        socket.emit('error', { message: 'Invalid event format' });
        return;
      }
      
      if (!Object.values(TOPICS).includes(topic)) {
        socket.emit('error', { message: `Unknown topic: ${topic}` });
        return;
      }
      
      // Add timestamp and event ID if not present
      const enrichedEvent = {
        ...event,
        timestamp: event.timestamp || Date.now(),
        id: event.id || uuidv4(),
      };
      
      // Store event in Redis
      await storeEvent(topic, enrichedEvent);
      
      // Add to history
      addToHistory(topic, enrichedEvent);
      
      // Broadcast to all subscribers of this topic
      broadcastEvent(topic, enrichedEvent);
      
      console.log(`Event published to ${topic}: ${enrichedEvent.id}`);
    } catch (error) {
      console.error('Error publishing event:', error);
      socket.emit('error', { message: 'Failed to publish event' });
    }
  });
  
  // Disconnect handler
  socket.on('disconnect', () => {
    subscribers.delete(socket.id);
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// Store event in Redis
async function storeEvent(topic, event) {
  try {
    const key = `event:${topic}:${event.id}`;
    await redisClient.set(key, JSON.stringify(event));
    await redisClient.expire(key, 60 * 60 * 24 * 7); // 7 days TTL
    
    // Add to topic list
    await redisClient.lpush(`events:${topic}`, event.id);
    await redisClient.ltrim(`events:${topic}`, 0, 999); // Keep last 1000 events
  } catch (error) {
    console.error('Redis error:', error);
  }
}

// Add event to in-memory history
function addToHistory(topic, event) {
  const history = eventHistory.get(topic) || [];
  history.unshift(event);
  
  // Trim history if needed
  if (history.length > MAX_HISTORY_SIZE) {
    history.length = MAX_HISTORY_SIZE;
  }
  
  eventHistory.set(topic, history);
}

// Broadcast event to all subscribers
function broadcastEvent(topic, event) {
  // Broadcast to all subscribers of this topic
  for (const [socketId, subscriber] of subscribers.entries()) {
    if (subscriber.topics.has(topic)) {
      io.to(socketId).emit('event', { topic, event });
    }
  }
}

// REST API routes
app.get('/api/topics', (req, res) => {
  res.json({ topics: Object.values(TOPICS) });
});

app.get('/api/events/:topic', async (req, res) => {
  const { topic } = req.params;
  const { limit = 100, offset = 0 } = req.query;
  
  if (!Object.values(TOPICS).includes(topic)) {
    return res.status(404).json({ error: `Unknown topic: ${topic}` });
  }
  
  try {
    // Get event IDs from Redis
    const eventIds = await redisClient.lrange(`events:${topic}`, offset, offset + limit - 1);
    
    // Get events
    const events = [];
    for (const eventId of eventIds) {
      const eventJson = await redisClient.get(`event:${topic}:${eventId}`);
      if (eventJson) {
        events.push(JSON.parse(eventJson));
      }
    }
    
    res.json({ topic, events, total: await redisClient.llen(`events:${topic}`) });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

app.post('/api/events/:topic', async (req, res) => {
  const { topic } = req.params;
  const event = req.body;
  
  if (!Object.values(TOPICS).includes(topic)) {
    return res.status(404).json({ error: `Unknown topic: ${topic}` });
  }
  
  try {
    // Add timestamp and event ID if not present
    const enrichedEvent = {
      ...event,
      timestamp: event.timestamp || Date.now(),
      id: event.id || uuidv4(),
    };
    
    // Store event in Redis
    await storeEvent(topic, enrichedEvent);
    
    // Add to history
    addToHistory(topic, enrichedEvent);
    
    // Broadcast to all subscribers
    broadcastEvent(topic, enrichedEvent);
    
    res.status(201).json({ id: enrichedEvent.id });
  } catch (error) {
    console.error('Error publishing event:', error);
    res.status(500).json({ error: 'Failed to publish event' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    subscribers: subscribers.size,
    topics: Object.values(TOPICS)
  });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Event Bus service running on port ${PORT}`);
});