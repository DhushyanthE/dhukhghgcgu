import express from 'express'
import crypto from 'crypto'
import dotenv from 'dotenv'
import axios from 'axios'
import cors from 'cors'
import multer from 'multer'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

// Setup __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()
const app = express()

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, process.env.STORAGE_PATH || './data')
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname)
  }
})
const upload = multer({ storage: storage })

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static('public'))

// In-memory database for demo purposes
const genomicRecords = [];

// Routes
app.post('/genomics/hash', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' })
    }
    
    const { path: filePath, originalname, mimetype, size } = req.file
    const { metadata } = req.body || {}
    
    // Read file and compute hash
    const fileBuffer = fs.readFileSync(filePath)
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex')
    
    // Create genomic record
    const record = {
      id: Date.now().toString(),
      filename: originalname,
      mimetype,
      size,
      hash,
      metadata: metadata ? JSON.parse(metadata) : {},
      timestamp: Date.now(),
      verified: false,
      blockchainTx: null
    }
    
    // Store record
    genomicRecords.push(record)
    
    res.json(record)
  } catch (error) {
    console.error('Error processing genomic file:', error)
    res.status(500).json({ error: 'Failed to process genomic file' })
  }
})

app.post('/genomics/verify/:id', async (req, res) => {
  try {
    const { id } = req.params
    const record = genomicRecords.find(r => r.id === id)
    
    if (!record) {
      return res.status(404).json({ error: 'Record not found' })
    }
    
    // Simulate blockchain verification
    // In a real implementation, this would interact with a blockchain
    const blockchainTx = {
      txHash: crypto.randomBytes(32).toString('hex'),
      blockNumber: Math.floor(Math.random() * 1000000),
      timestamp: Date.now()
    }
    
    // Try to call actual blockchain API if available
    try {
      const response = await axios.post(process.env.BLOCKCHAIN_API_URL + '/verify', {
        hash: record.hash,
        metadata: record.metadata
      })
      
      if (response.data && response.data.txHash) {
        blockchainTx.txHash = response.data.txHash
        blockchainTx.blockNumber = response.data.blockNumber
      }
    } catch (error) {
      console.log('Using simulated blockchain verification')
    }
    
    // Update record
    record.verified = true
    record.blockchainTx = blockchainTx
    record.verificationTimestamp = Date.now()
    
    // Notify Project Mariner about the verification (optional)
    try {
      await axios.post(process.env.MARINER_API_URL, {
        query: `
          mutation StartWorkflow($yaml: String!) {
            startWorkflow(yaml: $yaml) {
              workflowId
              status
            }
          }
        `,
        variables: {
          yaml: JSON.stringify({
            type: 'genomicVerification',
            recordId: record.id,
            hash: record.hash,
            blockchainTx
          })
        }
      })
    } catch (error) {
      console.error('Failed to notify Project Mariner:', error)
    }
    
    res.json(record)
  } catch (error) {
    console.error('Error verifying genomic record:', error)
    res.status(500).json({ error: 'Failed to verify genomic record' })
  }
})

app.get('/genomics/records', (req, res) => {
  res.json(genomicRecords)
})

app.get('/genomics/records/:id', (req, res) => {
  const { id } = req.params
  const record = genomicRecords.find(r => r.id === id)
  
  if (record) {
    res.json(record)
  } else {
    res.status(404).json({ error: 'Record not found' })
  }
})

// Start server
const PORT = process.env.PORT || 6500
app.listen(PORT, () => {
  console.log(`🧬 Genomics Service running on port ${PORT}`)
})