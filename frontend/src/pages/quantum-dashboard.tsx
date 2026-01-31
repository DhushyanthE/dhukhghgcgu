import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Line, Doughnut } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  ArcElement,
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import QuantumSecurityVisualizer from '../components/QuantumSecurityVisualizer';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface QuantumMetric {
  timestamp: number;
  qubits: number;
  coherenceTime: number;
  errorRate: number;
  securityScore: number;
  transactionsProcessed: number;
}

interface QuantumCircuit {
  id: string;
  name: string;
  description: string;
  qubits: number;
  gates: number;
  depth: number;
  createdAt: number;
  lastRun: number;
  status: 'active' | 'inactive' | 'optimizing';
}

interface SecurityThreat {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  detectedAt: number;
  status: 'active' | 'mitigated' | 'investigating';
  quantumResistant: boolean;
}

const QuantumDashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<QuantumMetric[]>([]);
  const [circuits, setCircuits] = useState<QuantumCircuit[]>([]);
  const [threats, setThreats] = useState<SecurityThreat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<'1d' | '7d' | '30d'>('7d');
  const [selectedCircuit, setSelectedCircuit] = useState<QuantumCircuit | null>(null);
  const [metricsChartData, setMetricsChartData] = useState<any>(null);
  const [securityDistribution, setSecurityDistribution] = useState<any>(null);
  
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
  
  // Fetch quantum metrics
  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/quantum/metrics`, {
          params: { timeframe }
        });
        setMetrics(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching quantum metrics:', err);
        setError('Failed to load quantum metrics. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchMetrics();
  }, [API_URL, timeframe]);
  
  // Fetch quantum circuits
  useEffect(() => {
    const fetchCircuits = async () => {
      try {
        const response = await axios.get(`${API_URL}/quantum/circuits`);
        setCircuits(response.data);
        
        if (response.data.length > 0 && !selectedCircuit) {
          setSelectedCircuit(response.data[0]);
        }
      } catch (err) {
        console.error('Error fetching quantum circuits:', err);
        setError('Failed to load quantum circuits. Please try again later.');
      }
    };
    
    fetchCircuits();
  }, [API_URL, selectedCircuit]);
  
  // Fetch security threats
  useEffect(() => {
    const fetchThreats = async () => {
      try {
        const response = await axios.get(`${API_URL}/quantum/threats`);
        setThreats(response.data);
      } catch (err) {
        console.error('Error fetching security threats:', err);
        setError('Failed to load security threats. Please try again later.');
      }
    };
    
    fetchThreats();
  }, [API_URL]);
  
  // Prepare metrics chart data
  useEffect(() => {
    if (!metrics.length) return;
    
    // Sort metrics by timestamp
    const sortedMetrics = [...metrics].sort((a, b) => a.timestamp - b.timestamp);
    
    // Prepare labels (dates)
    const labels = sortedMetrics.map(metric => {
      const date = new Date(metric.timestamp * 1000);
      return date.toLocaleDateString();
    });
    
    // Prepare datasets
    const securityScores = sortedMetrics.map(metric => metric.securityScore);
    const errorRates = sortedMetrics.map(metric => metric.errorRate * 100); // Convert to percentage
    const coherenceTimes = sortedMetrics.map(metric => metric.coherenceTime);
    
    // Create chart data
    setMetricsChartData({
      labels,
      datasets: [
        {
          label: 'Security Score',
          data: securityScores,
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
          yAxisID: 'y',
          tension: 0.1
        },
        {
          label: 'Error Rate (%)',
          data: errorRates,
          borderColor: 'rgb(255, 99, 132)',
          backgroundColor: 'rgba(255, 99, 132, 0.5)',
          yAxisID: 'y1',
          tension: 0.1
        },
        {
          label: 'Coherence Time (μs)',
          data: coherenceTimes,
          borderColor: 'rgb(54, 162, 235)',
          backgroundColor: 'rgba(54, 162, 235, 0.5)',
          yAxisID: 'y2',
          tension: 0.1
        }
      ]
    });
    
    // Calculate security distribution
    const threatCounts = {
      quantumResistant: threats.filter(t => t.quantumResistant).length,
      vulnerable: threats.filter(t => !t.quantumResistant).length
    };
    
    setSecurityDistribution({
      labels: ['Quantum-Resistant', 'Quantum-Vulnerable'],
      datasets: [
        {
          data: [threatCounts.quantumResistant, threatCounts.vulnerable],
          backgroundColor: [
            'rgba(75, 192, 192, 0.5)',
            'rgba(255, 99, 132, 0.5)'
          ],
          borderColor: [
            'rgb(75, 192, 192)',
            'rgb(255, 99, 132)'
          ],
          borderWidth: 1
        }
      ]
    });
    
  }, [metrics, threats]);
  
  // Format timestamp
  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };
  
  // Get latest metric
  const getLatestMetric = () => {
    if (!metrics.length) return null;
    return metrics.reduce((latest, current) => 
      current.timestamp > latest.timestamp ? current : latest
    );
  };
  
  // Get severity class
  const getSeverityClass = (severity: string) => {
    switch (severity) {
      case 'low': return 'severity-low';
      case 'medium': return 'severity-medium';
      case 'high': return 'severity-high';
      case 'critical': return 'severity-critical';
      default: return '';
    }
  };
  
  const latestMetric = getLatestMetric();
  
  return (
    <div className="quantum-dashboard-page">
      <h1>Quantum Security Dashboard</h1>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="timeframe-selector">
        <label htmlFor="timeframe-select">Timeframe:</label>
        <select 
          id="timeframe-select"
          value={timeframe}
          onChange={(e) => setTimeframe(e.target.value as any)}
        >
          <option value="1d">1 Day</option>
          <option value="7d">7 Days</option>
          <option value="30d">30 Days</option>
        </select>
      </div>
      
      <div className="dashboard-grid">
        {/* Key Metrics */}
        <div className="metrics-panel">
          <h2>Key Quantum Metrics</h2>
          
          {loading ? (
            <div className="loading">Loading metrics...</div>
          ) : latestMetric ? (
            <div className="metrics-cards">
              <div className="metric-card">
                <h3>Security Score</h3>
                <div className="metric-value">{latestMetric.securityScore}%</div>
                <div className="metric-chart">
                  <div 
                    className="metric-bar" 
                    style={{ width: `${latestMetric.securityScore}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="metric-card">
                <h3>Active Qubits</h3>
                <div className="metric-value">{latestMetric.qubits}</div>
                <div className="metric-description">
                  Quantum processing units
                </div>
              </div>
              
              <div className="metric-card">
                <h3>Coherence Time</h3>
                <div className="metric-value">{latestMetric.coherenceTime} μs</div>
                <div className="metric-description">
                  Quantum state stability
                </div>
              </div>
              
              <div className="metric-card">
                <h3>Error Rate</h3>
                <div className="metric-value">{(latestMetric.errorRate * 100).toFixed(2)}%</div>
                <div className="metric-description">
                  Quantum computation errors
                </div>
              </div>
              
              <div className="metric-card">
                <h3>Transactions</h3>
                <div className="metric-value">{latestMetric.transactionsProcessed.toLocaleString()}</div>
                <div className="metric-description">
                  Quantum-verified transactions
                </div>
              </div>
            </div>
          ) : (
            <p>No metrics available</p>
          )}
        </div>
        
        {/* Metrics Chart */}
        <div className="metrics-chart-panel">
          <h2>Quantum Metrics Trends</h2>
          
          {metricsChartData ? (
            <Line 
              data={metricsChartData}
              options={{
                responsive: true,
                interaction: {
                  mode: 'index',
                  intersect: false,
                },
                scales: {
                  y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                      display: true,
                      text: 'Security Score'
                    },
                    min: 0,
                    max: 100
                  },
                  y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                      display: true,
                      text: 'Error Rate (%)'
                    },
                    min: 0,
                    max: 10,
                    grid: {
                      drawOnChartArea: false,
                    },
                  },
                  y2: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                      display: true,
                      text: 'Coherence Time (μs)'
                    },
                    min: 0,
                    grid: {
                      drawOnChartArea: false,
                    },
                  },
                }
              }}
            />
          ) : (
            <div className="no-data">No chart data available</div>
          )}
        </div>
        
        {/* Security Visualization */}
        <div className="security-visualization-panel">
          <h2>Quantum vs Classical Security</h2>
          
          <QuantumSecurityVisualizer 
            quantumData={metrics}
            classicalData={[]} // This would be replaced with actual classical security data
          />
        </div>
        
        {/* Security Distribution */}
        <div className="security-distribution-panel">
          <h2>Security Threat Distribution</h2>
          
          {securityDistribution ? (
            <div className="distribution-chart">
              <Doughnut 
                data={securityDistribution}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top',
                    }
                  }
                }}
              />
            </div>
          ) : (
            <div className="no-data">No distribution data available</div>
          )}
        </div>
        
        {/* Quantum Circuits */}
        <div className="quantum-circuits-panel">
          <h2>Quantum Circuits</h2>
          
          {circuits.length > 0 ? (
            <div className="circuits-list">
              {circuits.map(circuit => (
                <div 
                  key={circuit.id}
                  className={`circuit-card ${selectedCircuit?.id === circuit.id ? 'selected' : ''} ${circuit.status}`}
                  onClick={() => setSelectedCircuit(circuit)}
                >
                  <div className="circuit-header">
                    <h3>{circuit.name}</h3>
                    <span className={`circuit-status status-${circuit.status}`}>
                      {circuit.status}
                    </span>
                  </div>
                  <p className="circuit-description">{circuit.description}</p>
                  <div className="circuit-meta">
                    <div className="circuit-qubits">
                      Qubits: <span>{circuit.qubits}</span>
                    </div>
                    <div className="circuit-gates">
                      Gates: <span>{circuit.gates}</span>
                    </div>
                    <div className="circuit-depth">
                      Depth: <span>{circuit.depth}</span>
                    </div>
                  </div>
                  <div className="circuit-last-run">
                    Last run: {formatTimestamp(circuit.lastRun)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No quantum circuits available</p>
          )}
        </div>
        
        {/* Security Threats */}
        <div className="security-threats-panel">
          <h2>Security Threats</h2>
          
          {threats.length > 0 ? (
            <div className="threats-table-container">
              <table className="threats-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Severity</th>
                    <th>Detected</th>
                    <th>Status</th>
                    <th>Quantum Resistant</th>
                  </tr>
                </thead>
                <tbody>
                  {threats.map(threat => (
                    <tr key={threat.id}>
                      <td>{threat.type}</td>
                      <td>
                        <span className={`severity ${getSeverityClass(threat.severity)}`}>
                          {threat.severity}
                        </span>
                      </td>
                      <td>{formatTimestamp(threat.detectedAt)}</td>
                      <td>
                        <span className={`status status-${threat.status}`}>
                          {threat.status}
                        </span>
                      </td>
                      <td>
                        <span className={`quantum-resistant ${threat.quantumResistant ? 'yes' : 'no'}`}>
                          {threat.quantumResistant ? 'Yes' : 'No'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No security threats detected</p>
          )}
        </div>
      </div>
      
      {/* Selected Circuit Details */}
      {selectedCircuit && (
        <div className="circuit-details-panel">
          <h2>Circuit Details: {selectedCircuit.name}</h2>
          
          <div className="circuit-details">
            <div className="circuit-info">
              <p className="circuit-description">{selectedCircuit.description}</p>
              
              <div className="circuit-properties">
                <div className="property">
                  <span className="property-label">Qubits:</span>
                  <span className="property-value">{selectedCircuit.qubits}</span>
                </div>
                <div className="property">
                  <span className="property-label">Gates:</span>
                  <span className="property-value">{selectedCircuit.gates}</span>
                </div>
                <div className="property">
                  <span className="property-label">Circuit Depth:</span>
                  <span className="property-value">{selectedCircuit.depth}</span>
                </div>
                <div className="property">
                  <span className="property-label">Created:</span>
                  <span className="property-value">{formatTimestamp(selectedCircuit.createdAt)}</span>
                </div>
                <div className="property">
                  <span className="property-label">Last Run:</span>
                  <span className="property-value">{formatTimestamp(selectedCircuit.lastRun)}</span>
                </div>
                <div className="property">
                  <span className="property-label">Status:</span>
                  <span className={`property-value status-${selectedCircuit.status}`}>
                    {selectedCircuit.status}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="circuit-visualization">
              <h3>Circuit Visualization</h3>
              <div className="circuit-diagram">
                {/* This would be replaced with an actual quantum circuit visualization */}
                <div className="placeholder-diagram">
                  <p>Quantum circuit visualization would be displayed here</p>
                  <p>Using a library like Qiskit or a custom visualization component</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuantumDashboardPage;