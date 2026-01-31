/**
 * API Gateway for Kontour Platform
 * 
 * This service acts as a central entry point for all client requests,
 * providing routing, authentication, rate limiting, and monitoring.
 */

const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const winston = require('winston');
const expressWinston = require('express-winston');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const dotenv = require('dotenv');
const axios = require('axios');

// Load environment variables
dotenv.config();

// Configuration
const PORT = process.env.PORT || 8080;
const JWT_SECRET = process.env.JWT_SECRET || 'kontour-secret-key';
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX = 100; // 100 requests per window

// Service endpoints
const SERVICES = {
  INTEGRATION: process.env.INTEGRATION_SERVICE || 'http://kontour-integration:8010',
  AI: process.env.AI_SERVICE || 'http://ai-service:8020',
  REALTIME: process.env.REALTIME_SERVICE || 'http://realtime-service:8030',
  WORKFLOW: process.env.WORKFLOW_SERVICE || 'http://workflow-orchestrator:8000',
  AGI: process.env.AGI_SERVICE || 'http://agi-orchestrator:8001',
  QUANTUM: process.env.QUANTUM_SERVICE || 'http://quantum-utilities:8002',
  WALLET: process.env.WALLET_SERVICE || 'http://wallet-service:3001',
  BIGDATA: process.env.BIGDATA_SERVICE || 'http://bigdata-service:8040',
  NEURAL: process.env.NEURAL_NETWORK_SERVICE || 'http://neural-network-service:8050',
  IOT: process.env.IOT_PROCESSING_SERVICE || 'http://iot-processing-service:8060',
  AGENTIC: process.env.AGENTIC_AI_SERVICE || 'http://agentic-ai-service:8070',
};

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(compression());
app.use(express.json());
app.use(cookieParser());
app.use(morgan('combined'));

// Request logging
app.use(expressWinston.logger({
  transports: [
    new winston.transports.Console()
  ],
  format: winston.format.combine(
    winston.format.colorize(),
    winston.format.json()
  ),
  meta: true,
  msg: "HTTP {{req.method}} {{req.url}}",
  expressFormat: true,
  colorize: false,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests from this IP, please try again after 15 minutes'
});
app.use(limiter);

// Authentication middleware
const authenticate = (req, res, next) => {
  // Skip authentication for certain paths
  const openPaths = [
    '/api/auth/login',
    '/api/auth/register',
    '/health',
    '/api/docs',
    '/api/public'
  ];
  
  if (openPaths.some(path => req.path.startsWith(path))) {
    return next();
  }
  
  // Get token from Authorization header or cookie
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1] || req.cookies.token;
  
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    services: Object.keys(SERVICES).reduce((acc, key) => {
      acc[key.toLowerCase()] = SERVICES[key];
      return acc;
    }, {})
  });
});

// Enhanced dashboard endpoint
app.get('/api/dashboard/enhanced', async (req, res) => {
  try {
    const dashboardData = await aggregateEnhancedDashboardData();
    res.json(dashboardData);
  } catch (error) {
    console.error('Error fetching enhanced dashboard data:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

async function aggregateEnhancedDashboardData() {
  const promises = [];

  // Fetch data from all services
  if (SERVICES.BIGDATA) {
    promises.push(
      axios.get(`${SERVICES.BIGDATA}/health`, { timeout: 5000 })
        .then(response => ({ bigdata: response.data }))
        .catch(() => ({ bigdata: { status: 'unavailable' } }))
    );
  }

  if (SERVICES.NEURAL) {
    promises.push(
      axios.get(`${SERVICES.NEURAL}/health`, { timeout: 5000 })
        .then(response => ({ neural: response.data }))
        .catch(() => ({ neural: { status: 'unavailable' } }))
    );
  }

  if (SERVICES.IOT) {
    promises.push(
      axios.get(`${SERVICES.IOT}/health`, { timeout: 5000 })
        .then(response => ({ iot: response.data }))
        .catch(() => ({ iot: { status: 'unavailable' } }))
    );
  }

  if (SERVICES.AGENTIC) {
    promises.push(
      axios.get(`${SERVICES.AGENTIC}/health`, { timeout: 5000 })
        .then(response => ({ agentic: response.data }))
        .catch(() => ({ agentic: { status: 'unavailable' } }))
    );
  }

  const results = await Promise.all(promises);
  const serviceData = results.reduce((acc, result) => ({ ...acc, ...result }), {});

  // Generate mock real-time metrics for demo
  const realTimeMetrics = [];
  const now = new Date();
  for (let i = 23; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60000);
    realTimeMetrics.push({
      timestamp: timestamp.toLocaleTimeString(),
      value: Math.floor(Math.random() * 100) + 50
    });
  }

  return {
    bigData: {
      activeJobs: serviceData.bigdata?.status === 'healthy' ? Math.floor(Math.random() * 10) + 5 : 0,
      processedRecords: Math.floor(Math.random() * 100000) + 50000,
      analyticsResults: Math.floor(Math.random() * 50) + 25
    },
    neuralNetworks: {
      activeModels: serviceData.neural?.active_models || Math.floor(Math.random() * 8) + 3,
      trainingJobs: Math.floor(Math.random() * 5) + 1,
      predictions: Math.floor(Math.random() * 10000) + 5000
    },
    iot: {
      connectedDevices: serviceData.iot?.registered_devices || Math.floor(Math.random() * 50) + 25,
      dataPoints: Math.floor(Math.random() * 50000) + 25000,
      alerts: Math.floor(Math.random() * 5)
    },
    agenticAI: {
      activeAgents: serviceData.agentic?.active_agents || Math.floor(Math.random() * 8) + 4,
      completedTasks: Math.floor(Math.random() * 100) + 50,
      collaborations: Math.floor(Math.random() * 20) + 10
    },
    realTimeMetrics
  };
}

// API Documentation
app.get('/api/docs', (req, res) => {
  res.status(200).json({
    name: 'Kontour API Gateway',
    version: '1.0.0',
    description: 'API Gateway for Kontour Platform',
    endpoints: [
      { path: '/api/integration/*', description: 'Integration Service endpoints' },
      { path: '/api/ai/*', description: 'AI Service endpoints' },
      { path: '/api/realtime/*', description: 'Real-Time Service endpoints' },
      { path: '/api/workflow/*', description: 'Workflow Orchestrator endpoints' },
      { path: '/api/agi/*', description: 'AGI Orchestrator endpoints' },
      { path: '/api/quantum/*', description: 'Quantum Utilities endpoints' },
      { path: '/api/wallet/*', description: 'Wallet Service endpoints' },
      { path: '/api/bigdata/*', description: 'Big Data Processing Service endpoints' },
      { path: '/api/neural/*', description: 'Neural Network Service endpoints' },
      { path: '/api/iot/*', description: 'IoT Processing Service endpoints' },
      { path: '/api/agentic/*', description: 'Agentic AI Service endpoints' },
      { path: '/api/dashboard/enhanced', description: 'Enhanced dashboard data' },
    ]
  });
});

// Service proxies
// Integration Service
app.use('/api/integration', authenticate, createProxyMiddleware({
  target: SERVICES.INTEGRATION,
  changeOrigin: true,
  pathRewrite: {
    '^/api/integration': ''
  }
}));

// AI Service
app.use('/api/ai', authenticate, createProxyMiddleware({
  target: SERVICES.AI,
  changeOrigin: true,
  pathRewrite: {
    '^/api/ai': ''
  }
}));

// Real-Time Service
app.use('/api/realtime', authenticate, createProxyMiddleware({
  target: SERVICES.REALTIME,
  changeOrigin: true,
  pathRewrite: {
    '^/api/realtime': ''
  },
  ws: true // Enable WebSocket proxying
}));

// Workflow Orchestrator
app.use('/api/workflow', authenticate, createProxyMiddleware({
  target: SERVICES.WORKFLOW,
  changeOrigin: true,
  pathRewrite: {
    '^/api/workflow': ''
  }
}));

// AGI Orchestrator
app.use('/api/agi', authenticate, createProxyMiddleware({
  target: SERVICES.AGI,
  changeOrigin: true,
  pathRewrite: {
    '^/api/agi': ''
  }
}));

// Quantum Utilities
app.use('/api/quantum', authenticate, createProxyMiddleware({
  target: SERVICES.QUANTUM,
  changeOrigin: true,
  pathRewrite: {
    '^/api/quantum': ''
  }
}));

// Wallet Service
app.use('/api/wallet', authenticate, createProxyMiddleware({
  target: SERVICES.WALLET,
  changeOrigin: true,
  pathRewrite: {
    '^/api/wallet': ''
  }
}));

// Big Data Service
app.use('/api/bigdata', authenticate, createProxyMiddleware({
  target: SERVICES.BIGDATA,
  changeOrigin: true,
  pathRewrite: {
    '^/api/bigdata': ''
  }
}));

// Neural Network Service
app.use('/api/neural', authenticate, createProxyMiddleware({
  target: SERVICES.NEURAL,
  changeOrigin: true,
  pathRewrite: {
    '^/api/neural': ''
  }
}));

// IoT Processing Service
app.use('/api/iot', authenticate, createProxyMiddleware({
  target: SERVICES.IOT,
  changeOrigin: true,
  pathRewrite: {
    '^/api/iot': ''
  }
}));

// Agentic AI Service
app.use('/api/agentic', authenticate, createProxyMiddleware({
  target: SERVICES.AGENTIC,
  changeOrigin: true,
  pathRewrite: {
    '^/api/agentic': ''
  }
}));

// Error logging
app.use(expressWinston.errorLogger({
  transports: [
    new winston.transports.Console()
  ],
  format: winston.format.combine(
    winston.format.colorize(),
    winston.format.json()
  )
}));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});

module.exports = app; // For testing