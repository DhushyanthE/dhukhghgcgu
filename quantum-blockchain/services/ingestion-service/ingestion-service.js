/**
 * Ingestion Service for Genomics + Blockchain + Quantum + AGI Workflow
 * 
 * This service:
 * - Validates requester identity (e.g. via Decentralized IDs / DIDs)
 * - Verifies data format, computes cryptographic proofs (e.g. Merkle roots)
 * - Publishes events to the Event Bus
 */

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { create } = require('ipfs-http-client');
const { ethers } = require('ethers');
const axios = require('axios');
const crypto = require('crypto');
const { Resolver } = require('did-resolver');
const { getResolver } = require('ethr-did-resolver');
const dotenv = require('dotenv');
const { MerkleTree } = require('merkletreejs');
const keccak256 = require('keccak256');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

// Connect to IPFS
const ipfs = create({
  host: process.env.IPFS_HOST || 'localhost',
  port: process.env.IPFS_PORT || 5001,
  protocol: process.env.IPFS_PROTOCOL || 'http'
});

// Connect to Ethereum provider
const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// Initialize DID resolver
const ethrDidResolver = getResolver({ 
  networks: [
    { name: 'mainnet', rpcUrl: process.env.RPC_URL },
    { name: 'goerli', rpcUrl: process.env.RPC_URL }
  ] 
});
const didResolver = new Resolver(ethrDidResolver);

// Event Bus API endpoint
const eventBusUrl = process.env.EVENT_BUS_URL || 'http://localhost:3000/api/events';

// Genomic file formats and their signatures
const GENOMIC_FILE_FORMATS = {
  'FASTA': {
    signature: /^>/,
    validator: validateFasta
  },
  'FASTQ': {
    signature: /^@/,
    validator: validateFastq
  },
  'SAM': {
    signature: /^@HD/,
    validator: validateSam
  },
  'BAM': {
    signature: Buffer.from([0x1F, 0x8B, 0x08]), // gzip magic number
    validator: validateBam
  },
  'VCF': {
    signature: /^##fileformat=VCF/,
    validator: validateVcf
  }
};

// Validate FASTA format
function validateFasta(buffer) {
  const content = buffer.toString('utf8', 0, Math.min(buffer.length, 1000));
  const lines = content.split('\n');
  
  // Check if file starts with '>'
  if (!lines[0].startsWith('>')) {
    return { valid: false, reason: 'File does not start with ">"' };
  }
  
  // Check if sequences only contain valid characters
  const sequenceLines = lines.filter(line => !line.startsWith('>') && line.trim().length > 0);
  const validSequence = sequenceLines.every(line => /^[A-Za-z\s]+$/.test(line));
  
  if (!validSequence) {
    return { valid: false, reason: 'Sequences contain invalid characters' };
  }
  
  return { valid: true };
}

// Validate FASTQ format
function validateFastq(buffer) {
  const content = buffer.toString('utf8', 0, Math.min(buffer.length, 1000));
  const lines = content.split('\n');
  
  // FASTQ format has 4 lines per entry
  if (lines.length < 4) {
    return { valid: false, reason: 'File too short for FASTQ format' };
  }
  
  // Check pattern: @header, sequence, +, quality
  for (let i = 0; i < Math.min(lines.length, 12); i += 4) {
    if (!lines[i].startsWith('@')) {
      return { valid: false, reason: 'Sequence header does not start with @' };
    }
    if (i + 2 < lines.length && !lines[i + 2].startsWith('+')) {
      return { valid: false, reason: 'Quality header does not start with +' };
    }
  }
  
  return { valid: true };
}

// Validate SAM format
function validateSam(buffer) {
  const content = buffer.toString('utf8', 0, Math.min(buffer.length, 1000));
  const lines = content.split('\n');
  
  // Check if file starts with @HD
  if (!lines[0].startsWith('@HD')) {
    return { valid: false, reason: 'File does not start with @HD' };
  }
  
  // Check for required header lines
  const hasHeaderLines = lines.some(line => line.startsWith('@SQ'));
  if (!hasHeaderLines) {
    return { valid: false, reason: 'Missing @SQ header lines' };
  }
  
  return { valid: true };
}

// Validate BAM format (simplified)
function validateBam(buffer) {
  // BAM is binary, just check for gzip magic number
  if (buffer.length < 3 || 
      buffer[0] !== 0x1F || 
      buffer[1] !== 0x8B || 
      buffer[2] !== 0x08) {
    return { valid: false, reason: 'Not a valid BAM file (missing gzip header)' };
  }
  
  return { valid: true };
}

// Validate VCF format
function validateVcf(buffer) {
  const content = buffer.toString('utf8', 0, Math.min(buffer.length, 1000));
  const lines = content.split('\n');
  
  // Check if file starts with ##fileformat=VCF
  if (!lines.some(line => line.startsWith('##fileformat=VCF'))) {
    return { valid: false, reason: 'Missing ##fileformat=VCF header' };
  }
  
  // Check for required header columns
  const headerLine = lines.find(line => line.startsWith('#CHROM'));
  if (!headerLine) {
    return { valid: false, reason: 'Missing #CHROM header line' };
  }
  
  const columns = headerLine.split('\t');
  const requiredColumns = ['#CHROM', 'POS', 'ID', 'REF', 'ALT', 'QUAL', 'FILTER', 'INFO'];
  for (const col of requiredColumns) {
    if (!columns.includes(col)) {
      return { valid: false, reason: `Missing required column: ${col}` };
    }
  }
  
  return { valid: true };
}

// Detect file format
function detectFileFormat(buffer) {
  for (const [format, { signature, validator }] of Object.entries(GENOMIC_FILE_FORMATS)) {
    if (signature instanceof RegExp) {
      const content = buffer.toString('utf8', 0, Math.min(buffer.length, 1000));
      if (signature.test(content)) {
        const validation = validator(buffer);
        if (validation.valid) {
          return { format, valid: true };
        }
      }
    } else if (Buffer.isBuffer(signature)) {
      let match = true;
      for (let i = 0; i < signature.length; i++) {
        if (buffer[i] !== signature[i]) {
          match = false;
          break;
        }
      }
      if (match) {
        const validation = validator(buffer);
        if (validation.valid) {
          return { format, valid: true };
        }
      }
    }
  }
  
  return { format: 'Unknown', valid: false };
}

// Compute Merkle root from file chunks
function computeMerkleRoot(buffer, chunkSize = 1024 * 1024) {
  const chunks = [];
  
  // Split buffer into chunks
  for (let i = 0; i < buffer.length; i += chunkSize) {
    const chunk = buffer.slice(i, Math.min(i + chunkSize, buffer.length));
    chunks.push(chunk);
  }
  
  // Hash each chunk
  const leaves = chunks.map(chunk => keccak256(chunk));
  
  // Create Merkle tree
  const tree = new MerkleTree(leaves, keccak256, { sort: true });
  
  return {
    root: tree.getHexRoot(),
    proofs: leaves.map((leaf, index) => tree.getHexProof(leaf))
  };
}

// Verify DID
async function verifyDid(did, signature, message) {
  try {
    // Resolve DID document
    const resolution = await didResolver.resolve(did);
    
    if (!resolution || !resolution.didDocument) {
      return { valid: false, reason: 'Failed to resolve DID' };
    }
    
    const didDocument = resolution.didDocument;
    
    // Get verification methods
    const verificationMethods = didDocument.verificationMethod || [];
    
    // Try to verify signature with each verification method
    for (const method of verificationMethods) {
      try {
        if (method.type === 'EcdsaSecp256k1RecoveryMethod2020') {
          // Ethereum-style signature
          const address = ethers.utils.verifyMessage(message, signature);
          
          // Check if the recovered address matches the DID controller
          if (method.blockchainAccountId.toLowerCase().includes(address.toLowerCase())) {
            return { valid: true, address };
          }
        }
      } catch (error) {
        console.error('Signature verification error:', error);
      }
    }
    
    return { valid: false, reason: 'Invalid signature' };
  } catch (error) {
    console.error('DID verification error:', error);
    return { valid: false, reason: 'DID verification failed' };
  }
}

// Encrypt file with symmetric key
function encryptFile(buffer, key) {
  // Generate random IV
  const iv = crypto.randomBytes(16);
  
  // Create cipher
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key, 'hex'), iv);
  
  // Encrypt
  const encrypted = Buffer.concat([
    cipher.update(buffer),
    cipher.final()
  ]);
  
  // Return IV + encrypted data
  return Buffer.concat([iv, encrypted]);
}

// Generate random symmetric key
function generateSymmetricKey() {
  return crypto.randomBytes(32).toString('hex');
}

// Upload to IPFS
async function uploadToIpfs(buffer) {
  try {
    const result = await ipfs.add(buffer);
    return result.cid.toString();
  } catch (error) {
    console.error('IPFS upload error:', error);
    throw new Error('Failed to upload to IPFS');
  }
}

// Publish event to Event Bus
async function publishEvent(topic, event) {
  try {
    const response = await axios.post(`${eventBusUrl}/${topic}`, event);
    return response.data;
  } catch (error) {
    console.error('Event Bus error:', error);
    throw new Error('Failed to publish event to Event Bus');
  }
}

// API Routes

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Upload and register genomic data
app.post('/api/genomic-data', upload.single('file'), async (req, res) => {
  try {
    const { 
      did, 
      signature, 
      metadata, 
      price = '0',
      encrypt = 'true'
    } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    if (!did || !signature) {
      return res.status(400).json({ error: 'DID and signature are required' });
    }
    
    // Verify DID and signature
    const message = `Register genomic data with metadata: ${metadata}`;
    const didVerification = await verifyDid(did, signature, message);
    
    if (!didVerification.valid) {
      return res.status(401).json({ error: `DID verification failed: ${didVerification.reason}` });
    }
    
    // Detect file format
    const fileFormat = detectFileFormat(req.file.buffer);
    
    if (!fileFormat.valid) {
      return res.status(400).json({ error: 'Invalid genomic file format' });
    }
    
    // Compute Merkle root
    const merkleData = computeMerkleRoot(req.file.buffer);
    
    // Process file (encrypt if requested)
    let processedBuffer = req.file.buffer;
    let encryptionKey = null;
    
    if (encrypt === 'true') {
      encryptionKey = generateSymmetricKey();
      processedBuffer = encryptFile(req.file.buffer, encryptionKey);
    }
    
    // Upload to IPFS
    const ipfsHash = await uploadToIpfs(processedBuffer);
    
    // Prepare metadata
    const enrichedMetadata = JSON.stringify({
      ...JSON.parse(metadata || '{}'),
      fileFormat: fileFormat.format,
      fileSize: req.file.size,
      merkleRoot: merkleData.root,
      encrypted: encrypt === 'true',
      timestamp: Date.now()
    });
    
    // Publish event to Event Bus
    const event = {
      ipfsHash,
      owner: didVerification.address,
      metadata: enrichedMetadata,
      price: ethers.utils.parseEther(price).toString(),
      merkleRoot: merkleData.root,
      did
    };
    
    await publishEvent('data:registered', event);
    
    // Return response
    const response = {
      ipfsHash,
      metadata: JSON.parse(enrichedMetadata),
      merkleRoot: merkleData.root
    };
    
    // Include encryption key if file was encrypted
    if (encryptionKey) {
      response.encryptionKey = encryptionKey;
    }
    
    res.status(201).json(response);
  } catch (error) {
    console.error('Error processing genomic data:', error);
    res.status(500).json({ error: 'Failed to process genomic data' });
  }
});

// Request access to genomic data
app.post('/api/access-request', async (req, res) => {
  try {
    const { 
      did, 
      signature, 
      dataId,
      purpose
    } = req.body;
    
    if (!did || !signature || !dataId) {
      return res.status(400).json({ error: 'DID, signature, and dataId are required' });
    }
    
    // Verify DID and signature
    const message = `Request access to genomic data ID: ${dataId} for purpose: ${purpose || 'research'}`;
    const didVerification = await verifyDid(did, signature, message);
    
    if (!didVerification.valid) {
      return res.status(401).json({ error: `DID verification failed: ${didVerification.reason}` });
    }
    
    // Publish event to Event Bus
    const event = {
      dataId,
      requester: didVerification.address,
      purpose: purpose || 'research',
      did,
      timestamp: Date.now()
    };
    
    await publishEvent('access:requested', event);
    
    res.status(201).json({
      dataId,
      requester: didVerification.address,
      status: 'pending'
    });
  } catch (error) {
    console.error('Error processing access request:', error);
    res.status(500).json({ error: 'Failed to process access request' });
  }
});

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Ingestion Service running on port ${PORT}`);
});