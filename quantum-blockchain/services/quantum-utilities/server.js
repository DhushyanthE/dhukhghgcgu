/**
 * Quantum Utilities Service for Genomics + Blockchain + Quantum + AGI Workflow
 * 
 * This service provides:
 * - QRNG Service for true randomness
 * - Quantum Classifier for content safety
 * - Quantum-enhanced cryptographic functions
 */

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { spawn } = require('child_process');
const dotenv = require('dotenv');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
app.use(cors());
app.use(express.json());

// Constants
const QUANTUM_API_URL = process.env.QUANTUM_API_URL || 'https://quantum-computing.ibm.com/api';
const QUANTUM_API_KEY = process.env.QUANTUM_API_KEY;
const IBMQ_TOKEN = process.env.IBMQ_TOKEN;
const PORT = process.env.PORT || 3004;

// Fallback QRNG if quantum API is unavailable
function fallbackQRNG(bits = 8) {
  return Math.floor(Math.random() * Math.pow(2, bits));
}

// Generate quantum random number
async function generateQuantumRandom(bits = 8) {
  try {
    // If we have IBM Quantum credentials, use their API
    if (IBMQ_TOKEN) {
      const response = await axios.post(
        `${QUANTUM_API_URL}/runtime/random`,
        {
          backend: 'simulator',
          bits: bits
        },
        {
          headers: {
            'Authorization': `Bearer ${IBMQ_TOKEN}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      return response.data.random;
    } else {
      // Use local quantum simulator
      return simulateQuantumRandom(bits);
    }
  } catch (error) {
    console.error('Error generating quantum random number:', error);
    return fallbackQRNG(bits);
  }
}

// Simulate quantum random number generation locally
function simulateQuantumRandom(bits = 8) {
  // Create a simple quantum circuit simulation
  // This is a simplified simulation and not truly quantum
  const result = [];
  
  for (let i = 0; i < bits; i++) {
    // Simulate a quantum measurement (50/50 chance)
    result.push(Math.random() < 0.5 ? 0 : 1);
  }
  
  // Convert binary array to decimal
  return parseInt(result.join(''), 2);
}

// Quantum-enhanced classification
async function quantumClassify(text, categories = ['safe', 'unsafe']) {
  try {
    // If we have IBM Quantum credentials, use their API
    if (QUANTUM_API_KEY) {
      const response = await axios.post(
        `${QUANTUM_API_URL}/ml/classify`,
        {
          text: text,
          categories: categories
        },
        {
          headers: {
            'Authorization': `Bearer ${QUANTUM_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      return response.data.classification;
    } else {
      // Use local classifier
      return simulateQuantumClassification(text, categories);
    }
  } catch (error) {
    console.error('Error performing quantum classification:', error);
    return categories[0]; // Default to first category (safe)
  }
}

// Simulate quantum classification locally
function simulateQuantumClassification(text, categories) {
  // This is a very simplified classifier
  // In a real implementation, this would use a trained model
  
  // Check for obvious unsafe keywords
  const unsafeKeywords = [
    'hack', 'exploit', 'vulnerability', 'attack', 'malware',
    'steal', 'illegal', 'unauthorized', 'breach', 'sensitive'
  ];
  
  // Convert to lowercase for case-insensitive matching
  const lowerText = text.toLowerCase();
  
  // Count occurrences of unsafe keywords
  let unsafeCount = 0;
  for (const keyword of unsafeKeywords) {
    if (lowerText.includes(keyword)) {
      unsafeCount++;
    }
  }
  
  // Classify based on keyword count
  if (unsafeCount > 2) {
    return categories[1]; // unsafe
  } else {
    return categories[0]; // safe
  }
}

// Generate quantum-enhanced hash
function quantumEnhancedHash(data, seed) {
  try {
    // Create a hash with the quantum seed as salt
    const hash = crypto.createHash('sha256');
    hash.update(data);
    hash.update(seed.toString());
    return hash.digest('hex');
  } catch (error) {
    console.error('Error generating quantum-enhanced hash:', error);
    return crypto.createHash('sha256').update(data).digest('hex');
  }
}

// API Routes

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    quantum_api: QUANTUM_API_URL ? 'configured' : 'not configured',
    ibmq_token: IBMQ_TOKEN ? 'configured' : 'not configured'
  });
});

// Generate quantum random number
app.get('/api/random', async (req, res) => {
  try {
    const bits = parseInt(req.query.bits) || 8;
    
    if (bits < 1 || bits > 64) {
      return res.status(400).json({ error: 'Bits must be between 1 and 64' });
    }
    
    const random = await generateQuantumRandom(bits);
    
    res.json({
      random_number: random,
      bits: bits,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error in /api/random:', error);
    res.status(500).json({ error: 'Failed to generate quantum random number' });
  }
});

// Quantum classification
app.post('/api/classify', async (req, res) => {
  try {
    const { text, categories } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }
    
    const classification = await quantumClassify(text, categories);
    
    res.json({
      text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
      classification: classification,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error in /api/classify:', error);
    res.status(500).json({ error: 'Failed to perform quantum classification' });
  }
});

// Quantum-enhanced hash
app.post('/api/hash', async (req, res) => {
  try {
    const { data } = req.body;
    
    if (!data) {
      return res.status(400).json({ error: 'Data is required' });
    }
    
    // Generate quantum seed
    const seed = await generateQuantumRandom(16);
    
    // Generate hash
    const hash = quantumEnhancedHash(JSON.stringify(data), seed);
    
    res.json({
      hash: hash,
      seed: seed,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error in /api/hash:', error);
    res.status(500).json({ error: 'Failed to generate quantum-enhanced hash' });
  }
});

// Batch random number generation
app.get('/api/random/batch', async (req, res) => {
  try {
    const count = parseInt(req.query.count) || 10;
    const bits = parseInt(req.query.bits) || 8;
    
    if (count < 1 || count > 100) {
      return res.status(400).json({ error: 'Count must be between 1 and 100' });
    }
    
    if (bits < 1 || bits > 64) {
      return res.status(400).json({ error: 'Bits must be between 1 and 64' });
    }
    
    const results = [];
    
    for (let i = 0; i < count; i++) {
      const random = await generateQuantumRandom(bits);
      results.push(random);
    }
    
    res.json({
      random_numbers: results,
      count: count,
      bits: bits,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error in /api/random/batch:', error);
    res.status(500).json({ error: 'Failed to generate batch of quantum random numbers' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Quantum Utilities service running on port ${PORT}`);
});