import express from 'express'
import { createServer } from 'http'
import { Server as IOServer } from 'socket.io'
import dotenv from 'dotenv'
import simpleGit from 'simple-git'
import fs from 'fs-extra'
import axios from 'axios'
import path from 'path'

dotenv.config()
const app = express()
const http = createServer(app)
const io = new IOServer(http, { cors: { origin: '*' } })
const git = simpleGit(process.env.REPO_PATH)

app.use(express.json())
app.use(express.static('public'))

// Store quantum results
const quantumResults = [];

// 1) AGI Plan stub
app.post('/agi/plan', (req, res) => {
  // real world → call your AGI orchestrator
  const { params } = req.body
  const workflowId = Date.now().toString()
  
  // Create a plan with quantum coin flips
  const plan = [{ type: 'quantumCoin', params }]
  
  // Notify Project Mariner about the new workflow (optional)
  try {
    axios.post(process.env.MARINER_API_URL, {
      query: `
        mutation StartWorkflow($yaml: String!) {
          startWorkflow(yaml: $yaml) {
            workflowId
            status
          }
        }
      `,
      variables: {
        yaml: JSON.stringify({ workflowId, plan })
      }
    })
  } catch (error) {
    console.error('Failed to notify Project Mariner:', error)
  }
  
  res.json({
    workflowId,
    plan
  })
})

// 2) Quantum Coin flips
app.post('/quantum/coin', async (req, res) => {
  const { flips = 1 } = req.body
  const id = Date.now().toString()
  
  // Generate quantum coin flips (simulated)
  const results = Array.from({ length: flips }, () =>
    Math.random() < 0.5 ? 'H' : 'T'
  )
  
  // Store results
  const resultRecord = { id, timestamp: Date.now(), results }
  quantumResults.push(resultRecord)
  
  // Broadcast to all connected clients
  io.emit('quantum:flip', resultRecord)

  // Auto-commit via Git-Smarter
  try {
    // Save results to a file
    const resultsDir = path.join(process.env.REPO_PATH, 'quantum-results')
    await fs.ensureDir(resultsDir)
    
    const resultsFile = path.join(resultsDir, `${id}.json`)
    await fs.writeJson(resultsFile, resultRecord, { spaces: 2 })
    
    // Try to use Git-Smarter service if available
    try {
      await axios.post(process.env.GIT_SMARTER_URL, {
        files: [resultsFile],
        message: `Quantum flip results: ${results.join('')}`
      })
    } catch (error) {
      // Fallback to direct git commit
      await git.add(resultsFile)
      await git.commit(`Quantum flip results: ${results.join('')}`)
      console.log('Committed quantum results directly')
    }
  } catch (error) {
    console.error('Error saving or committing results:', error)
  }

  res.json(resultRecord)
})

// Get all quantum results
app.get('/quantum/results', (req, res) => {
  res.json(quantumResults)
})

// Get specific quantum result
app.get('/quantum/results/:id', (req, res) => {
  const result = quantumResults.find(r => r.id === req.params.id)
  if (result) {
    res.json(result)
  } else {
    res.status(404).json({ error: 'Result not found' })
  }
})

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)
  
  // Send last 10 results to newly connected client
  socket.emit('quantum:history', quantumResults.slice(-10))
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
  })
})

// Start server
const PORT = process.env.PORT || 6000
http.listen(PORT, () => {
  console.log(`🔮 Quantum Service running on port ${PORT}`)
  console.log(`🔌 Socket.IO ready for real-time connections`)
})