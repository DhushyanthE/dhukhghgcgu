import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import './App.css';

// Configuration
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:6000';
const socket = io(API_URL);

function App() {
  const [planId, setPlanId] = useState(null);
  const [flips, setFlips] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [numFlips, setNumFlips] = useState(3);
  const [workflowStatus, setWorkflowStatus] = useState(null);
  
  // Connect to socket.io for real-time updates
  useEffect(() => {
    // Listen for quantum flip events
    socket.on('quantum:flip', ({ id, results }) => {
      console.log('Received quantum flip:', id, results);
      setFlips((prevFlips) => [...prevFlips, { id, results }]);
      
      // Auto-commit results to Git
      autoCommitResults(id, results);
    });
    
    // Listen for workflow step events
    socket.on('workflow:step', (data) => {
      console.log('Workflow step completed:', data);
      setWorkflowStatus(`Step ${data.step} completed`);
    });
    
    // Cleanup on unmount
    return () => {
      socket.off('quantum:flip');
      socket.off('workflow:step');
    };
  }, []);
  
  // Auto-commit results to Git
  const autoCommitResults = async (id, results) => {
    try {
      const response = await axios.post(`${API_URL}/git/commit`, {
        path: `results/quantum_flip_${id}.json`,
        content: { id, timestamp: Date.now(), results }
      });
      
      console.log('Auto-commit successful:', response.data);
    } catch (error) {
      console.error('Error auto-committing results:', error);
    }
  };
  
  // Start a new workflow
  const startWorkflow = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setWorkflowStatus('Starting workflow...');
      
      // 1) Get AGI plan
      const planResponse = await axios.post(`${API_URL}/agi/plan`, {
        params: { flips: numFlips }
      });
      
      const { workflowId, plan } = planResponse.data;
      setPlanId(workflowId);
      setWorkflowStatus(`Plan created with ID: ${workflowId}`);
      
      console.log('AGI plan created:', workflowId, plan);
      
      // 2) Execute quantum coin flip
      const flipResponse = await axios.post(`${API_URL}/quantum/coin`, { 
        flips: numFlips,
        workflowId
      });
      
      console.log('Quantum flip executed:', flipResponse.data);
      setWorkflowStatus(`Quantum flips executed for workflow: ${workflowId}`);
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error starting workflow:', error);
      setError('Failed to start workflow. See console for details.');
      setWorkflowStatus('Workflow failed');
      setIsLoading(false);
    }
  };
  
  // Execute a complete workflow using the YAML definition
  const executeFullWorkflow = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setWorkflowStatus('Executing full workflow...');
      
      const workflow = {
        name: 'quantum-coin-demo',
        steps: [
          {
            name: 'plan_flip',
            type: 'agiPlan',
            params: {
              goal: `Flip a quantum-style coin ${numFlips} times`
            }
          },
          {
            name: 'do_flip',
            type: 'quantumCoin',
            params: {
              flips: numFlips
            }
          },
          {
            name: 'commit_results',
            type: 'gitCommit',
            params: {
              path: 'results/quantum_coin_${workflowId}.json'
            }
          }
        ]
      };
      
      const response = await axios.post(`${API_URL}/workflow/execute`, { workflow });
      
      console.log('Workflow executed:', response.data);
      setWorkflowStatus(`Workflow completed with ID: ${response.data.workflowId}`);
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error executing workflow:', error);
      setError('Failed to execute workflow. See console for details.');
      setWorkflowStatus('Workflow failed');
      setIsLoading(false);
    }
  };
  
  // Format results for display
  const formatResults = (results) => {
    return results.map(result => 
      result === 'H' 
        ? <span className="heads">H</span> 
        : <span className="tails">T</span>
    );
  };
  
  return (
    <div className="App">
      <header className="App-header">
        <h1>Quantum Coin Demo</h1>
        <p>Real-time quantum-style coin flips with Git-Smarter integration</p>
      </header>
      
      <main className="App-main">
        <section className="control-panel">
          <div className="form-group">
            <label htmlFor="num-flips">Number of flips:</label>
            <input 
              type="number" 
              id="num-flips" 
              min="1" 
              max="100" 
              value={numFlips} 
              onChange={(e) => setNumFlips(parseInt(e.target.value) || 1)}
              disabled={isLoading}
            />
          </div>
          
          <div className="button-group">
            <button 
              className="primary-button" 
              onClick={startWorkflow} 
              disabled={isLoading}
            >
              {isLoading ? 'Running...' : 'Run Quantum Coin Workflow'}
            </button>
            
            <button 
              className="secondary-button" 
              onClick={executeFullWorkflow} 
              disabled={isLoading}
            >
              Execute Full Workflow
            </button>
          </div>
          
          {workflowStatus && (
            <div className="workflow-status">
              <h3>Workflow Status:</h3>
              <p>{workflowStatus}</p>
            </div>
          )}
          
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
        </section>
        
        <section className="results-panel">
          <h2>Quantum Flip Results</h2>
          
          {flips.length === 0 ? (
            <p className="no-results">No results yet. Run a workflow to see quantum coin flips.</p>
          ) : (
            <ul className="results-list">
              {flips.map((flip) => (
                <li key={flip.id} className="result-item">
                  <div className="result-id">#{flip.id}</div>
                  <div className="result-values">
                    {formatResults(flip.results)}
                  </div>
                  <div className="result-summary">
                    <span className="heads-count">
                      {flip.results.filter(r => r === 'H').length} Heads
                    </span>
                    {' / '}
                    <span className="tails-count">
                      {flip.results.filter(r => r === 'T').length} Tails
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      
      <footer className="App-footer">
        <p>Kontour Coin Platform - Quantum Service</p>
      </footer>
    </div>
  );
}

export default App;import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import './App.css';

// Configuration
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:6000';
const socket = io(API_URL);

function App() {
  const [planId, setPlanId] = useState(null);
  const [flips, setFlips] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [numFlips, setNumFlips] = useState(3);
  const [workflowStatus, setWorkflowStatus] = useState(null);
  
  // Connect to socket.io for real-time updates
  useEffect(() => {
    // Listen for quantum flip events
    socket.on('quantum:flip', ({ id, results }) => {
      console.log('Received quantum flip:', id, results);
      setFlips((prevFlips) => [...prevFlips, { id, results }]);
      
      // Auto-commit results to Git
      autoCommitResults(id, results);
    });
    
    // Listen for workflow step events
    socket.on('workflow:step', (data) => {
      console.log('Workflow step completed:', data);
      setWorkflowStatus(`Step ${data.step} completed`);
    });
    
    // Cleanup on unmount
    return () => {
      socket.off('quantum:flip');
      socket.off('workflow:step');
    };
  }, []);
  
  // Auto-commit results to Git
  const autoCommitResults = async (id, results) => {
    try {
      const response = await axios.post(`${API_URL}/git/commit`, {
        path: `results/quantum_flip_${id}.json`,
        content: { id, timestamp: Date.now(), results }
      });
      
      console.log('Auto-commit successful:', response.data);
    } catch (error) {
      console.error('Error auto-committing results:', error);
    }
  };
  
  // Start a new workflow
  const startWorkflow = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setWorkflowStatus('Starting workflow...');
      
      // 1) Get AGI plan
      const planResponse = await axios.post(`${API_URL}/agi/plan`, {
        params: { flips: numFlips }
      });
      
      const { workflowId, plan } = planResponse.data;
      setPlanId(workflowId);
      setWorkflowStatus(`Plan created with ID: ${workflowId}`);
      
      console.log('AGI plan created:', workflowId, plan);
      
      // 2) Execute quantum coin flip
      const flipResponse = await axios.post(`${API_URL}/quantum/coin`, { 
        flips: numFlips,
        workflowId
      });
      
      console.log('Quantum flip executed:', flipResponse.data);
      setWorkflowStatus(`Quantum flips executed for workflow: ${workflowId}`);
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error starting workflow:', error);
      setError('Failed to start workflow. See console for details.');
      setWorkflowStatus('Workflow failed');
      setIsLoading(false);
    }
  };
  
  // Execute a complete workflow using the YAML definition
  const executeFullWorkflow = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setWorkflowStatus('Executing full workflow...');
      
      const workflow = {
        name: 'quantum-coin-demo',
        steps: [
          {
            name: 'plan_flip',
            type: 'agiPlan',
            params: {
              goal: `Flip a quantum-style coin ${numFlips} times`
            }
          },
          {
            name: 'do_flip',
            type: 'quantumCoin',
            params: {
              flips: numFlips
            }
          },
          {
            name: 'commit_results',
            type: 'gitCommit',
            params: {
              path: 'results/quantum_coin_${workflowId}.json'
            }
          }
        ]
      };
      
      const response = await axios.post(`${API_URL}/workflow/execute`, { workflow });
      
      console.log('Workflow executed:', response.data);
      setWorkflowStatus(`Workflow completed with ID: ${response.data.workflowId}`);
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error executing workflow:', error);
      setError('Failed to execute workflow. See console for details.');
      setWorkflowStatus('Workflow failed');
      setIsLoading(false);
    }
  };
  
  // Format results for display
  const formatResults = (results) => {
    return results.map(result => 
      result === 'H' 
        ? <span className="heads">H</span> 
        : <span className="tails">T</span>
    );
  };
  
  return (
    <div className="App">
      <header className="App-header">
        <h1>Quantum Coin Demo</h1>
        <p>Real-time quantum-style coin flips with Git-Smarter integration</p>
      </header>
      
      <main className="App-main">
        <section className="control-panel">
          <div className="form-group">
            <label htmlFor="num-flips">Number of flips:</label>
            <input 
              type="number" 
              id="num-flips" 
              min="1" 
              max="100" 
              value={numFlips} 
              onChange={(e) => setNumFlips(parseInt(e.target.value) || 1)}
              disabled={isLoading}
            />
          </div>
          
          <div className="button-group">
            <button 
              className="primary-button" 
              onClick={startWorkflow} 
              disabled={isLoading}
            >
              {isLoading ? 'Running...' : 'Run Quantum Coin Workflow'}
            </button>
            
            <button 
              className="secondary-button" 
              onClick={executeFullWorkflow} 
              disabled={isLoading}
            >
              Execute Full Workflow
            </button>
          </div>
          
          {workflowStatus && (
            <div className="workflow-status">
              <h3>Workflow Status:</h3>
              <p>{workflowStatus}</p>
            </div>
          )}
          
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
        </section>
        
        <section className="results-panel">
          <h2>Quantum Flip Results</h2>
          
          {flips.length === 0 ? (
            <p className="no-results">No results yet. Run a workflow to see quantum coin flips.</p>
          ) : (
            <ul className="results-list">
              {flips.map((flip) => (
                <li key={flip.id} className="result-item">
                  <div className="result-id">#{flip.id}</div>
                  <div className="result-values">
                    {formatResults(flip.results)}
                  </div>
                  <div className="result-summary">
                    <span className="heads-count">
                      {flip.results.filter(r => r === 'H').length} Heads
                    </span>
                    {' / '}
                    <span className="tails-count">
                      {flip.results.filter(r => r === 'T').length} Tails
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      
      <footer className="App-footer">
        <p>Kontour Coin Platform - Quantum Service</p>
      </footer>
    </div>
  );
}

export default App;import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import './App.css';

// Configuration
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:6000';
const socket = io(API_URL);

function App() {
  const [planId, setPlanId] = useState(null);
  const [flips, setFlips] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [numFlips, setNumFlips] = useState(3);
  const [workflowStatus, setWorkflowStatus] = useState(null);
  
  // Connect to socket.io for real-time updates
  useEffect(() => {
    // Listen for quantum flip events
    socket.on('quantum:flip', ({ id, results }) => {
      console.log('Received quantum flip:', id, results);
      setFlips((prevFlips) => [...prevFlips, { id, results }]);
      
      // Auto-commit results to Git
      autoCommitResults(id, results);
    });
    
    // Listen for workflow step events
    socket.on('workflow:step', (data) => {
      console.log('Workflow step completed:', data);
      setWorkflowStatus(`Step ${data.step} completed`);
    });
    
    // Cleanup on unmount
    return () => {
      socket.off('quantum:flip');
      socket.off('workflow:step');
    };
  }, []);
  
  // Auto-commit results to Git
  const autoCommitResults = async (id, results) => {
    try {
      const response = await axios.post(`${API_URL}/git/commit`, {
        path: `results/quantum_flip_${id}.json`,
        content: { id, timestamp: Date.now(), results }
      });
      
      console.log('Auto-commit successful:', response.data);
    } catch (error) {
      console.error('Error auto-committing results:', error);
    }
  };
  
  // Start a new workflow
  const startWorkflow = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setWorkflowStatus('Starting workflow...');
      
      // 1) Get AGI plan
      const planResponse = await axios.post(`${API_URL}/agi/plan`, {
        params: { flips: numFlips }
      });
      
      const { workflowId, plan } = planResponse.data;
      setPlanId(workflowId);
      setWorkflowStatus(`Plan created with ID: ${workflowId}`);
      
      console.log('AGI plan created:', workflowId, plan);
      
      // 2) Execute quantum coin flip
      const flipResponse = await axios.post(`${API_URL}/quantum/coin`, { 
        flips: numFlips,
        workflowId
      });
      
      console.log('Quantum flip executed:', flipResponse.data);
      setWorkflowStatus(`Quantum flips executed for workflow: ${workflowId}`);
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error starting workflow:', error);
      setError('Failed to start workflow. See console for details.');
      setWorkflowStatus('Workflow failed');
      setIsLoading(false);
    }
  };
  
  // Execute a complete workflow using the YAML definition
  const executeFullWorkflow = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setWorkflowStatus('Executing full workflow...');
      
      const workflow = {
        name: 'quantum-coin-demo',
        steps: [
          {
            name: 'plan_flip',
            type: 'agiPlan',
            params: {
              goal: `Flip a quantum-style coin ${numFlips} times`
            }
          },
          {
            name: 'do_flip',
            type: 'quantumCoin',
            params: {
              flips: numFlips
            }
          },
          {
            name: 'commit_results',
            type: 'gitCommit',
            params: {
              path: 'results/quantum_coin_${workflowId}.json'
            }
          }
        ]
      };
      
      const response = await axios.post(`${API_URL}/workflow/execute`, { workflow });
      
      console.log('Workflow executed:', response.data);
      setWorkflowStatus(`Workflow completed with ID: ${response.data.workflowId}`);
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error executing workflow:', error);
      setError('Failed to execute workflow. See console for details.');
      setWorkflowStatus('Workflow failed');
      setIsLoading(false);
    }
  };
  
  // Format results for display
  const formatResults = (results) => {
    return results.map(result => 
      result === 'H' 
        ? <span className="heads">H</span> 
        : <span className="tails">T</span>
    );
  };
  
  return (
    <div className="App">
      <header className="App-header">
        <h1>Quantum Coin Demo</h1>
        <p>Real-time quantum-style coin flips with Git-Smarter integration</p>
      </header>
      
      <main className="App-main">
        <section className="control-panel">
          <div className="form-group">
            <label htmlFor="num-flips">Number of flips:</label>
            <input 
              type="number" 
              id="num-flips" 
              min="1" 
              max="100" 
              value={numFlips} 
              onChange={(e) => setNumFlips(parseInt(e.target.value) || 1)}
              disabled={isLoading}
            />
          </div>
          
          <div className="button-group">
            <button 
              className="primary-button" 
              onClick={startWorkflow} 
              disabled={isLoading}
            >
              {isLoading ? 'Running...' : 'Run Quantum Coin Workflow'}
            </button>
            
            <button 
              className="secondary-button" 
              onClick={executeFullWorkflow} 
              disabled={isLoading}
            >
              Execute Full Workflow
            </button>
          </div>
          
          {workflowStatus && (
            <div className="workflow-status">
              <h3>Workflow Status:</h3>
              <p>{workflowStatus}</p>
            </div>
          )}
          
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
        </section>
        
        <section className="results-panel">
          <h2>Quantum Flip Results</h2>
          
          {flips.length === 0 ? (
            <p className="no-results">No results yet. Run a workflow to see quantum coin flips.</p>
          ) : (
            <ul className="results-list">
              {flips.map((flip) => (
                <li key={flip.id} className="result-item">
                  <div className="result-id">#{flip.id}</div>
                  <div className="result-values">
                    {formatResults(flip.results)}
                  </div>
                  <div className="result-summary">
                    <span className="heads-count">
                      {flip.results.filter(r => r === 'H').length} Heads
                    </span>
                    {' / '}
                    <span className="tails-count">
                      {flip.results.filter(r => r === 'T').length} Tails
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      
      <footer className="App-footer">
        <p>Kontour Coin Platform - Quantum Service</p>
      </footer>
    </div>
  );
}

export default App;