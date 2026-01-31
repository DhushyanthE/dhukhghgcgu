import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import simpleGit from 'simple-git';
import fs from 'fs-extra';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

// Setup for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const app = express();
const http = createServer(app);
const io = new Server(http, { cors: { origin: '*' } });
const git = simpleGit(process.env.REPO_PATH);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Store for quantum results
const quantumResults = [];

// Ensure results directory exists
const resultsDir = path.join(process.env.REPO_PATH, 'results');
fs.ensureDirSync(resultsDir);

// AGI-style plan stub
app.post('/agi/plan', (req, res) => {
  // In reality: call your AGI orchestrator
  const workflowId = Date.now().toString();
  const plan = [{ type: 'quantumCoin', params: req.body.params || { flips: 3 } }];
  
  console.log(`Created AGI plan with workflowId: ${workflowId}`);
  
  res.json({ workflowId, plan });
});

// Quantum coin toss endpoint
app.post('/quantum/coin', async (req, res) => {
  try {
    const { flips = 1, workflowId } = req.body;
    const id = workflowId || Date.now().toString();
    
    console.log(`Performing ${flips} quantum coin flips for workflowId: ${id}`);
    
    // Generate quantum coin flips (simulated)
    const results = Array.from({ length: flips }, () =>
      Math.random() < 0.5 ? 'H' : 'T'
    );
    
    // Create result object
    const resultData = { 
      id, 
      timestamp: Date.now(), 
      results,
      summary: {
        heads: results.filter(r => r === 'H').length,
        tails: results.filter(r => r === 'T').length
      }
    };
    
    // Store in memory
    quantumResults.push(resultData);
    
    // Broadcast in real time
    io.emit('quantum:flip', resultData);
    
    // Auto-commit to Git
    try {
      const filePath = `results/quantum_flip_${id}.json`;
      const fullPath = path.join(process.env.REPO_PATH, filePath);
      
      await fs.writeJson(fullPath, resultData, { spaces: 2 });
      console.log(`Saved quantum results to ${fullPath}`);
      
      // Try to commit directly
      try {
        await git.add(filePath);
        await git.commit(`Auto-commit: quantum results for ${id}`);
        console.log(`Committed quantum results to Git`);
      } catch (gitError) {
        console.error('Git commit error:', gitError);
      }
    } catch (fileError) {
      console.error('File write error:', fileError);
    }
    
    res.json(resultData);
  } catch (error) {
    console.error('Error in quantum coin endpoint:', error);
    res.status(500).json({ error: 'Failed to process quantum coin flip' });
  }
});

// Git-Smarter commit hook
app.post('/git/commit', async (req, res) => {
  try {
    const { path: filePath, content } = req.body;
    
    if (!filePath || !content) {
      return res.status(400).json({ error: 'Missing path or content' });
    }
    
    const fullPath = path.join(process.env.REPO_PATH, filePath);
    
    // Ensure directory exists
    await fs.ensureDir(path.dirname(fullPath));
    
    // Write file
    await fs.writeJson(fullPath, content, { spaces: 2 });
    
    // Commit to Git
    await git.add(filePath);
    await git.commit(`Auto-commit: ${filePath}`);
    
    console.log(`Git-Smarter committed: ${filePath}`);
    
    res.json({ success: true, path: filePath });
  } catch (error) {
    console.error('Error in git commit endpoint:', error);
    res.status(500).json({ error: 'Failed to commit to Git' });
  }
});

// Get all quantum results
app.get('/quantum/results', (req, res) => {
  res.json(quantumResults);
});

// Get specific quantum result
app.get('/quantum/results/:id', (req, res) => {
  const result = quantumResults.find(r => r.id === req.params.id);
  
  if (result) {
    res.json(result);
  } else {
    res.status(404).json({ error: 'Result not found' });
  }
});

// Execute workflow
app.post('/workflow/execute', async (req, res) => {
  try {
    const { workflow } = req.body;
    
    if (!workflow) {
      return res.status(400).json({ error: 'Missing workflow definition' });
    }
    
    const workflowId = Date.now().toString();
    const results = [];
    
    console.log(`Executing workflow with ID: ${workflowId}`);
    
    // Process each step
    for (const step of workflow.steps) {
      console.log(`Executing step: ${step.name} (${step.type})`);
      
      let stepResult;
      
      switch (step.type) {
        case 'agiPlan':
          // Call AGI plan endpoint
          const planResponse = await fetch(`http://localhost:${process.env.PORT}/agi/plan`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ params: step.params })
          });
          stepResult = await planResponse.json();
          break;
          
        case 'quantumCoin':
          // Call quantum coin endpoint
          const coinResponse = await fetch(`http://localhost:${process.env.PORT}/quantum/coin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              flips: step.params.flips, 
              workflowId 
            })
          });
          stepResult = await coinResponse.json();
          break;
          
        case 'gitCommit':
          // Replace variables in path
          let commitPath = step.params.path.replace('${workflowId}', workflowId);
          
          // Get the content to commit (all previous results)
          const commitContent = {
            workflowId,
            timestamp: Date.now(),
            steps: results
          };
          
          // Call git commit endpoint
          const gitResponse = await fetch(`http://localhost:${process.env.PORT}/git/commit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              path: commitPath, 
              content: commitContent 
            })
          });
          stepResult = await gitResponse.json();
          break;
          
        default:
          stepResult = { error: `Unknown step type: ${step.type}` };
      }
      
      // Store step result
      results.push({
        name: step.name,
        type: step.type,
        params: step.params,
        result: stepResult,
        timestamp: Date.now()
      });
      
      // Broadcast step completion
      io.emit('workflow:step', {
        workflowId,
        step: step.name,
        result: stepResult,
        timestamp: Date.now()
      });
    }
    
    // Return workflow results
    res.json({
      workflowId,
      status: 'completed',
      results
    });
  } catch (error) {
    console.error('Error executing workflow:', error);
    res.status(500).json({ error: 'Failed to execute workflow' });
  }
});

// Real-time connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  // Send last 10 results to newly connected client
  socket.emit('quantum:history', quantumResults.slice(-10));
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 6000;
http.listen(PORT, () => {
  console.log(`🔮 Quantum service running on port ${PORT}`);
  console.log(`🔌 Socket.IO ready for real-time connections`);
});import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import simpleGit from 'simple-git';
import fs from 'fs-extra';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

// Setup for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const app = express();
const http = createServer(app);
const io = new Server(http, { cors: { origin: '*' } });
const git = simpleGit(process.env.REPO_PATH);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Store for quantum results
const quantumResults = [];

// Ensure results directory exists
const resultsDir = path.join(process.env.REPO_PATH, 'results');
fs.ensureDirSync(resultsDir);

// AGI-style plan stub
app.post('/agi/plan', (req, res) => {
  // In reality: call your AGI orchestrator
  const workflowId = Date.now().toString();
  const plan = [{ type: 'quantumCoin', params: req.body.params || { flips: 3 } }];
  
  console.log(`Created AGI plan with workflowId: ${workflowId}`);
  
  res.json({ workflowId, plan });
});

// Quantum coin toss endpoint
app.post('/quantum/coin', async (req, res) => {
  try {
    const { flips = 1, workflowId } = req.body;
    const id = workflowId || Date.now().toString();
    
    console.log(`Performing ${flips} quantum coin flips for workflowId: ${id}`);
    
    // Generate quantum coin flips (simulated)
    const results = Array.from({ length: flips }, () =>
      Math.random() < 0.5 ? 'H' : 'T'
    );
    
    // Create result object
    const resultData = { 
      id, 
      timestamp: Date.now(), 
      results,
      summary: {
        heads: results.filter(r => r === 'H').length,
        tails: results.filter(r => r === 'T').length
      }
    };
    
    // Store in memory
    quantumResults.push(resultData);
    
    // Broadcast in real time
    io.emit('quantum:flip', resultData);
    
    // Auto-commit to Git
    try {
      const filePath = `results/quantum_flip_${id}.json`;
      const fullPath = path.join(process.env.REPO_PATH, filePath);
      
      await fs.writeJson(fullPath, resultData, { spaces: 2 });
      console.log(`Saved quantum results to ${fullPath}`);
      
      // Try to commit directly
      try {
        await git.add(filePath);
        await git.commit(`Auto-commit: quantum results for ${id}`);
        console.log(`Committed quantum results to Git`);
      } catch (gitError) {
        console.error('Git commit error:', gitError);
      }
    } catch (fileError) {
      console.error('File write error:', fileError);
    }
    
    res.json(resultData);
  } catch (error) {
    console.error('Error in quantum coin endpoint:', error);
    res.status(500).json({ error: 'Failed to process quantum coin flip' });
  }
});

// Git-Smarter commit hook
app.post('/git/commit', async (req, res) => {
  try {
    const { path: filePath, content } = req.body;
    
    if (!filePath || !content) {
      return res.status(400).json({ error: 'Missing path or content' });
    }
    
    const fullPath = path.join(process.env.REPO_PATH, filePath);
    
    // Ensure directory exists
    await fs.ensureDir(path.dirname(fullPath));
    
    // Write file
    await fs.writeJson(fullPath, content, { spaces: 2 });
    
    // Commit to Git
    await git.add(filePath);
    await git.commit(`Auto-commit: ${filePath}`);
    
    console.log(`Git-Smarter committed: ${filePath}`);
    
    res.json({ success: true, path: filePath });
  } catch (error) {
    console.error('Error in git commit endpoint:', error);
    res.status(500).json({ error: 'Failed to commit to Git' });
  }
});

// Get all quantum results
app.get('/quantum/results', (req, res) => {
  res.json(quantumResults);
});

// Get specific quantum result
app.get('/quantum/results/:id', (req, res) => {
  const result = quantumResults.find(r => r.id === req.params.id);
  
  if (result) {
    res.json(result);
  } else {
    res.status(404).json({ error: 'Result not found' });
  }
});

// Execute workflow
app.post('/workflow/execute', async (req, res) => {
  try {
    const { workflow } = req.body;
    
    if (!workflow) {
      return res.status(400).json({ error: 'Missing workflow definition' });
    }
    
    const workflowId = Date.now().toString();
    const results = [];
    
    console.log(`Executing workflow with ID: ${workflowId}`);
    
    // Process each step
    for (const step of workflow.steps) {
      console.log(`Executing step: ${step.name} (${step.type})`);
      
      let stepResult;
      
      switch (step.type) {
        case 'agiPlan':
          // Call AGI plan endpoint
          const planResponse = await fetch(`http://localhost:${process.env.PORT}/agi/plan`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ params: step.params })
          });
          stepResult = await planResponse.json();
          break;
          
        case 'quantumCoin':
          // Call quantum coin endpoint
          const coinResponse = await fetch(`http://localhost:${process.env.PORT}/quantum/coin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              flips: step.params.flips, 
              workflowId 
            })
          });
          stepResult = await coinResponse.json();
          break;
          
        case 'gitCommit':
          // Replace variables in path
          let commitPath = step.params.path.replace('${workflowId}', workflowId);
          
          // Get the content to commit (all previous results)
          const commitContent = {
            workflowId,
            timestamp: Date.now(),
            steps: results
          };
          
          // Call git commit endpoint
          const gitResponse = await fetch(`http://localhost:${process.env.PORT}/git/commit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              path: commitPath, 
              content: commitContent 
            })
          });
          stepResult = await gitResponse.json();
          break;
          
        default:
          stepResult = { error: `Unknown step type: ${step.type}` };
      }
      
      // Store step result
      results.push({
        name: step.name,
        type: step.type,
        params: step.params,
        result: stepResult,
        timestamp: Date.now()
      });
      
      // Broadcast step completion
      io.emit('workflow:step', {
        workflowId,
        step: step.name,
        result: stepResult,
        timestamp: Date.now()
      });
    }
    
    // Return workflow results
    res.json({
      workflowId,
      status: 'completed',
      results
    });
  } catch (error) {
    console.error('Error executing workflow:', error);
    res.status(500).json({ error: 'Failed to execute workflow' });
  }
});

// Real-time connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  // Send last 10 results to newly connected client
  socket.emit('quantum:history', quantumResults.slice(-10));
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 6000;
http.listen(PORT, () => {
  console.log(`🔮 Quantum service running on port ${PORT}`);
  console.log(`🔌 Socket.IO ready for real-time connections`);
});import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import simpleGit from 'simple-git';
import fs from 'fs-extra';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

// Setup for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const app = express();
const http = createServer(app);
const io = new Server(http, { cors: { origin: '*' } });
const git = simpleGit(process.env.REPO_PATH);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Store for quantum results
const quantumResults = [];

// Ensure results directory exists
const resultsDir = path.join(process.env.REPO_PATH, 'results');
fs.ensureDirSync(resultsDir);

// AGI-style plan stub
app.post('/agi/plan', (req, res) => {
  // In reality: call your AGI orchestrator
  const workflowId = Date.now().toString();
  const plan = [{ type: 'quantumCoin', params: req.body.params || { flips: 3 } }];
  
  console.log(`Created AGI plan with workflowId: ${workflowId}`);
  
  res.json({ workflowId, plan });
});

// Quantum coin toss endpoint
app.post('/quantum/coin', async (req, res) => {
  try {
    const { flips = 1, workflowId } = req.body;
    const id = workflowId || Date.now().toString();
    
    console.log(`Performing ${flips} quantum coin flips for workflowId: ${id}`);
    
    // Generate quantum coin flips (simulated)
    const results = Array.from({ length: flips }, () =>
      Math.random() < 0.5 ? 'H' : 'T'
    );
    
    // Create result object
    const resultData = { 
      id, 
      timestamp: Date.now(), 
      results,
      summary: {
        heads: results.filter(r => r === 'H').length,
        tails: results.filter(r => r === 'T').length
      }
    };
    
    // Store in memory
    quantumResults.push(resultData);
    
    // Broadcast in real time
    io.emit('quantum:flip', resultData);
    
    // Auto-commit to Git
    try {
      const filePath = `results/quantum_flip_${id}.json`;
      const fullPath = path.join(process.env.REPO_PATH, filePath);
      
      await fs.writeJson(fullPath, resultData, { spaces: 2 });
      console.log(`Saved quantum results to ${fullPath}`);
      
      // Try to commit directly
      try {
        await git.add(filePath);
        await git.commit(`Auto-commit: quantum results for ${id}`);
        console.log(`Committed quantum results to Git`);
      } catch (gitError) {
        console.error('Git commit error:', gitError);
      }
    } catch (fileError) {
      console.error('File write error:', fileError);
    }
    
    res.json(resultData);
  } catch (error) {
    console.error('Error in quantum coin endpoint:', error);
    res.status(500).json({ error: 'Failed to process quantum coin flip' });
  }
});

// Git-Smarter commit hook
app.post('/git/commit', async (req, res) => {
  try {
    const { path: filePath, content } = req.body;
    
    if (!filePath || !content) {
      return res.status(400).json({ error: 'Missing path or content' });
    }
    
    const fullPath = path.join(process.env.REPO_PATH, filePath);
    
    // Ensure directory exists
    await fs.ensureDir(path.dirname(fullPath));
    
    // Write file
    await fs.writeJson(fullPath, content, { spaces: 2 });
    
    // Commit to Git
    await git.add(filePath);
    await git.commit(`Auto-commit: ${filePath}`);
    
    console.log(`Git-Smarter committed: ${filePath}`);
    
    res.json({ success: true, path: filePath });
  } catch (error) {
    console.error('Error in git commit endpoint:', error);
    res.status(500).json({ error: 'Failed to commit to Git' });
  }
});

// Get all quantum results
app.get('/quantum/results', (req, res) => {
  res.json(quantumResults);
});

// Get specific quantum result
app.get('/quantum/results/:id', (req, res) => {
  const result = quantumResults.find(r => r.id === req.params.id);
  
  if (result) {
    res.json(result);
  } else {
    res.status(404).json({ error: 'Result not found' });
  }
});

// Execute workflow
app.post('/workflow/execute', async (req, res) => {
  try {
    const { workflow } = req.body;
    
    if (!workflow) {
      return res.status(400).json({ error: 'Missing workflow definition' });
    }
    
    const workflowId = Date.now().toString();
    const results = [];
    
    console.log(`Executing workflow with ID: ${workflowId}`);
    
    // Process each step
    for (const step of workflow.steps) {
      console.log(`Executing step: ${step.name} (${step.type})`);
      
      let stepResult;
      
      switch (step.type) {
        case 'agiPlan':
          // Call AGI plan endpoint
          const planResponse = await fetch(`http://localhost:${process.env.PORT}/agi/plan`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ params: step.params })
          });
          stepResult = await planResponse.json();
          break;
          
        case 'quantumCoin':
          // Call quantum coin endpoint
          const coinResponse = await fetch(`http://localhost:${process.env.PORT}/quantum/coin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              flips: step.params.flips, 
              workflowId 
            })
          });
          stepResult = await coinResponse.json();
          break;
          
        case 'gitCommit':
          // Replace variables in path
          let commitPath = step.params.path.replace('${workflowId}', workflowId);
          
          // Get the content to commit (all previous results)
          const commitContent = {
            workflowId,
            timestamp: Date.now(),
            steps: results
          };
          
          // Call git commit endpoint
          const gitResponse = await fetch(`http://localhost:${process.env.PORT}/git/commit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              path: commitPath, 
              content: commitContent 
            })
          });
          stepResult = await gitResponse.json();
          break;
          
        default:
          stepResult = { error: `Unknown step type: ${step.type}` };
      }
      
      // Store step result
      results.push({
        name: step.name,
        type: step.type,
        params: step.params,
        result: stepResult,
        timestamp: Date.now()
      });
      
      // Broadcast step completion
      io.emit('workflow:step', {
        workflowId,
        step: step.name,
        result: stepResult,
        timestamp: Date.now()
      });
    }
    
    // Return workflow results
    res.json({
      workflowId,
      status: 'completed',
      results
    });
  } catch (error) {
    console.error('Error executing workflow:', error);
    res.status(500).json({ error: 'Failed to execute workflow' });
  }
});

// Real-time connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  // Send last 10 results to newly connected client
  socket.emit('quantum:history', quantumResults.slice(-10));
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 6000;
http.listen(PORT, () => {
  console.log(`🔮 Quantum service running on port ${PORT}`);
  console.log(`🔌 Socket.IO ready for real-time connections`);
});