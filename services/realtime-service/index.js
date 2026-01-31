/**
 * Kontour Coin Platform - Real-Time Communication Service
 * 
 * This service provides:
 * 1. WebSocket connections for real-time updates
 * 2. GraphQL subscriptions for data synchronization
 * 3. Event broadcasting from Kafka to connected clients
 * 4. Connection management and authentication
 */

const express = require('express');
const http = require('http');
const { ApolloServer } = require('apollo-server-express');
const { execute, subscribe } = require('graphql');
const { SubscriptionServer } = require('subscriptions-transport-ws');
const { makeExecutableSchema } = require('@graphql-tools/schema');
const { Kafka } = require('kafkajs');
const { RedisPubSub } = require('graphql-redis-subscriptions');
const Redis = require('ioredis');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const winston = require('winston');

// Load environment variables
require('dotenv').config();

// Configure logging
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'realtime-service.log' })
  ]
});

// Initialize Express
const app = express();
app.use(cors());
app.use(express.json());

// Create HTTP server
const httpServer = http.createServer(app);

// Initialize Redis for PubSub
const options = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  retryStrategy: times => Math.min(times * 50, 2000)
};

const pubsub = new RedisPubSub({
  publisher: new Redis(options),
  subscriber: new Redis(options)
});

// Initialize Kafka consumer
const kafka = new Kafka({
  clientId: 'realtime-service',
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(',')
});

const consumer = kafka.consumer({ groupId: 'realtime-service-group' });

// GraphQL Schema
const typeDefs = `
  type Query {
    _dummy: String
  }
  
  type BlockchainEvent {
    id: ID!
    type: String!
    data: String!
    timestamp: Float!
  }
  
  type QuantumEvent {
    id: ID!
    type: String!
    data: String!
    timestamp: Float!
  }
  
  type GenomicEvent {
    id: ID!
    type: String!
    data: String!
    timestamp: Float!
  }
  
  type AGIEvent {
    id: ID!
    type: String!
    data: String!
    timestamp: Float!
  }
  
  type Subscription {
    blockchainEvents: BlockchainEvent!
    quantumEvents: QuantumEvent!
    genomicEvents: GenomicEvent!
    agiEvents: AGIEvent!
    userEvents(userId: ID!): BlockchainEvent!
  }
`;

const resolvers = {
  Query: {
    _dummy: () => 'dummy'
  },
  Subscription: {
    blockchainEvents: {
      subscribe: () => pubsub.asyncIterator(['BLOCKCHAIN_EVENT'])
    },
    quantumEvents: {
      subscribe: () => pubsub.asyncIterator(['QUANTUM_EVENT'])
    },
    genomicEvents: {
      subscribe: () => pubsub.asyncIterator(['GENOMIC_EVENT'])
    },
    agiEvents: {
      subscribe: () => pubsub.asyncIterator(['AGI_EVENT'])
    },
    userEvents: {
      subscribe: (_, { userId }) => {
        return pubsub.asyncIterator([`USER_EVENT_${userId}`]);
      }
    }
  }
};

const schema = makeExecutableSchema({ typeDefs, resolvers });

// Initialize Apollo Server
const apolloServer = new ApolloServer({
  schema,
  context: ({ req }) => {
    // Extract token from header
    const token = req?.headers?.authorization?.split(' ')[1] || '';
    
    if (token) {
      try {
        // Verify token
        const user = jwt.verify(token, process.env.JWT_SECRET || 'kontour-secret');
        return { user };
      } catch (error) {
        logger.error('Invalid token:', error);
      }
    }
    
    return {};
  }
});

// Start Kafka consumer
async function startKafkaConsumer() {
  try {
    await consumer.connect();
    
    // Subscribe to topics
    await consumer.subscribe({ topics: ['blockchain-events', 'quantum-events', 'genomic-events', 'agi-events'] });
    
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const eventData = JSON.parse(message.value.toString());
          logger.info(`Received Kafka message from topic ${topic}:`, eventData);
          
          // Map Kafka topics to PubSub channels
          const topicMap = {
            'blockchain-events': 'BLOCKCHAIN_EVENT',
            'quantum-events': 'QUANTUM_EVENT',
            'genomic-events': 'GENOMIC_EVENT',
            'agi-events': 'AGI_EVENT'
          };
          
          // Publish to Redis PubSub
          const channel = topicMap[topic];
          if (channel) {
            await pubsub.publish(channel, eventData);
            
            // If the event has a userId, also publish to user-specific channel
            if (eventData.userId) {
              await pubsub.publish(`USER_EVENT_${eventData.userId}`, eventData);
            }
          }
        } catch (error) {
          logger.error(`Error processing Kafka message from topic ${topic}:`, error);
        }
      }
    });
    
    logger.info('Kafka consumer started successfully');
  } catch (error) {
    logger.error('Failed to start Kafka consumer:', error);
    // Retry after delay
    setTimeout(startKafkaConsumer, 5000);
  }
}

// Start the server
async function startServer() {
  await apolloServer.start();
  apolloServer.applyMiddleware({ app });
  
  // Create subscription server
  SubscriptionServer.create(
    {
      schema,
      execute,
      subscribe,
      onConnect: (connectionParams) => {
        if (connectionParams.authorization) {
          try {
            const token = connectionParams.authorization.split(' ')[1];
            const user = jwt.verify(token, process.env.JWT_SECRET || 'kontour-secret');
            return { user };
          } catch (error) {
            logger.error('Invalid subscription token:', error);
            throw new Error('Invalid token');
          }
        }
        
        return {};
      }
    },
    { server: httpServer, path: '/graphql' }
  );
  
  // Start HTTP server
  const PORT = process.env.PORT || 8030;
  httpServer.listen(PORT, () => {
    logger.info(`Real-time service running at http://localhost:${PORT}${apolloServer.graphqlPath}`);
    logger.info(`WebSocket server ready at ws://localhost:${PORT}${apolloServer.graphqlPath}`);
  });
  
  // Start Kafka consumer
  await startKafkaConsumer();
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Manual event publishing endpoint (for testing)
app.post('/publish', async (req, res) => {
  try {
    const { channel, event } = req.body;
    
    if (!channel || !event) {
      return res.status(400).json({ error: 'Missing channel or event data' });
    }
    
    await pubsub.publish(channel, event);
    
    res.json({ success: true, message: `Event published to ${channel}` });
  } catch (error) {
    logger.error('Error publishing event:', error);
    res.status(500).json({ error: 'Failed to publish event' });
  }
});

// Start the server
startServer().catch(error => {
  logger.error('Failed to start server:', error);
  process.exit(1);
});

module.exports = { app, httpServer };
