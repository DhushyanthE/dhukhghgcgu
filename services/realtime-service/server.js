const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const winston = require('winston');
const { Server } = require('socket.io');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 8030;

// Configure Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'kontour-realtime' },
  transports: [
    new winston.transports.File({ filename: 'logs/realtime-error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/realtime-combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Global state
let connectedClients = 0;
let activeStreams = new Map();

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'kontour-realtime',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: process.uptime(),
    connections: {
      websocket: connectedClients,
      activeStreams: activeStreams.size
    }
  });
});

// Real-time data endpoints
app.get('/api/streams/active', (req, res) => {
  const streams = Array.from(activeStreams.entries()).map(([id, stream]) => ({
    id,
    type: stream.type,
    subscribers: stream.subscribers,
    startTime: stream.startTime
  }));
  
  res.json({
    success: true,
    streams,
    total: streams.length
  });
});

app.post('/api/streams/create', (req, res) => {
  const { type, config } = req.body;
  const streamId = 'stream_' + Date.now();
  
  activeStreams.set(streamId, {
    type,
    config,
    subscribers: 0,
    startTime: new Date().toISOString()
  });
  
  logger.info(`Stream created`, { streamId, type });
  
  res.json({
    success: true,
    streamId,
    type,
    status: 'created'
  });
});

// WebSocket connection handling
io.on('connection', (socket) => {
  connectedClients++;
  logger.info(`Client connected`, { socketId: socket.id, totalClients: connectedClients });
  
  // Send welcome message
  socket.emit('welcome', {
    message: 'Connected to Kontour Real-time Service',
    socketId: socket.id,
    timestamp: new Date().toISOString()
  });
  
  // Handle price data subscription
  socket.on('subscribe_prices', (data) => {
    const { symbols } = data;
    logger.info(`Price subscription`, { socketId: socket.id, symbols });
    
    socket.join('price_updates');
    socket.emit('subscription_confirmed', {
      type: 'prices',
      symbols,
      status: 'active'
    });
  });
  
  // Handle transaction subscription
  socket.on('subscribe_transactions', (data) => {
    const { address } = data;
    logger.info(`Transaction subscription`, { socketId: socket.id, address });
    
    socket.join('transaction_updates');
    socket.emit('subscription_confirmed', {
      type: 'transactions',
      address,
      status: 'active'
    });
  });
  
  // Handle market data subscription
  socket.on('subscribe_market', (data) => {
    const { markets } = data;
    logger.info(`Market subscription`, { socketId: socket.id, markets });
    
    socket.join('market_updates');
    socket.emit('subscription_confirmed', {
      type: 'market',
      markets,
      status: 'active'
    });
  });
  
  // Handle AI insights subscription
  socket.on('subscribe_ai_insights', (data) => {
    logger.info(`AI insights subscription`, { socketId: socket.id });
    
    socket.join('ai_insights');
    socket.emit('subscription_confirmed', {
      type: 'ai_insights',
      status: 'active'
    });
  });
  
  // Handle custom stream subscription
  socket.on('subscribe_stream', (data) => {
    const { streamId } = data;
    
    if (activeStreams.has(streamId)) {
      const stream = activeStreams.get(streamId);
      stream.subscribers++;
      
      socket.join(streamId);
      socket.emit('subscription_confirmed', {
        type: 'custom_stream',
        streamId,
        status: 'active'
      });
      
      logger.info(`Stream subscription`, { socketId: socket.id, streamId });
    } else {
      socket.emit('error', {
        message: 'Stream not found',
        streamId
      });
    }
  });
  
  // Handle unsubscribe
  socket.on('unsubscribe', (data) => {
    const { type, streamId } = data;
    
    if (streamId && activeStreams.has(streamId)) {
      const stream = activeStreams.get(streamId);
      stream.subscribers = Math.max(0, stream.subscribers - 1);
      socket.leave(streamId);
    }
    
    socket.emit('unsubscribe_confirmed', { type, streamId });
    logger.info(`Unsubscribed`, { socketId: socket.id, type, streamId });
  });
  
  // Handle disconnect
  socket.on('disconnect', () => {
    connectedClients--;
    logger.info(`Client disconnected`, { socketId: socket.id, totalClients: connectedClients });
  });
});

// Simulate real-time data streams
function startDataStreams() {
  // Price updates every 2 seconds
  setInterval(() => {
    const priceUpdate = {
      symbol: 'KONTOUR',
      price: (Math.random() * 100 + 50).toFixed(2),
      change: (Math.random() * 10 - 5).toFixed(2),
      volume: Math.floor(Math.random() * 1000000),
      timestamp: new Date().toISOString()
    };
    
    io.to('price_updates').emit('price_update', priceUpdate);
  }, 2000);
  
  // Transaction updates every 5 seconds
  setInterval(() => {
    const transactionUpdate = {
      hash: '0x' + Math.random().toString(16).substr(2, 64),
      from: '0x' + Math.random().toString(16).substr(2, 40),
      to: '0x' + Math.random().toString(16).substr(2, 40),
      value: (Math.random() * 1000).toFixed(2),
      status: 'confirmed',
      timestamp: new Date().toISOString()
    };
    
    io.to('transaction_updates').emit('transaction_update', transactionUpdate);
  }, 5000);
  
  // Market updates every 10 seconds
  setInterval(() => {
    const marketUpdate = {
      totalMarketCap: (Math.random() * 1000000000000 + 2000000000000).toFixed(0),
      totalVolume: (Math.random() * 100000000000 + 50000000000).toFixed(0),
      btcDominance: (Math.random() * 20 + 40).toFixed(1),
      activeCoins: Math.floor(Math.random() * 1000 + 8000),
      timestamp: new Date().toISOString()
    };
    
    io.to('market_updates').emit('market_update', marketUpdate);
  }, 10000);
  
  // AI insights every 30 seconds
  setInterval(() => {
    const insights = [
      'Strong buying pressure detected in DeFi tokens',
      'Institutional interest increasing in Layer 2 solutions',
      'Market sentiment turning bullish based on social media analysis',
      'Whale movements suggest accumulation phase',
      'Technical indicators showing potential breakout'
    ];
    
    const aiInsight = {
      insight: insights[Math.floor(Math.random() * insights.length)],
      confidence: (Math.random() * 0.3 + 0.7).toFixed(2),
      category: ['technical', 'fundamental', 'sentiment'][Math.floor(Math.random() * 3)],
      timestamp: new Date().toISOString()
    };
    
    io.to('ai_insights').emit('ai_insight', aiInsight);
  }, 30000);
}

// REST API for broadcasting data
app.post('/api/broadcast/price', (req, res) => {
  const { symbol, price, change, volume } = req.body;
  
  const priceUpdate = {
    symbol,
    price,
    change,
    volume,
    timestamp: new Date().toISOString()
  };
  
  io.to('price_updates').emit('price_update', priceUpdate);
  
  res.json({
    success: true,
    message: 'Price update broadcasted',
    recipients: io.sockets.adapter.rooms.get('price_updates')?.size || 0
  });
});

app.post('/api/broadcast/custom', (req, res) => {
  const { streamId, data } = req.body;
  
  if (activeStreams.has(streamId)) {
    io.to(streamId).emit('stream_data', {
      streamId,
      data,
      timestamp: new Date().toISOString()
    });
    
    res.json({
      success: true,
      message: 'Data broadcasted to stream',
      streamId,
      recipients: io.sockets.adapter.rooms.get(streamId)?.size || 0
    });
  } else {
    res.status(404).json({
      success: false,
      error: 'Stream not found'
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    timestamp: new Date().toISOString()
  });
});

// Start server
server.listen(PORT, () => {
  logger.info(`Kontour Real-time Service running on port ${PORT}`);
  console.log(`⚡ Kontour Real-time Service running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔌 WebSocket endpoint: ws://localhost:${PORT}`);
  
  // Start data streams
  startDataStreams();
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    process.exit(0);
  });
});

module.exports = app;
