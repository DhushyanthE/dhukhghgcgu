import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Line, Bar } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface PredictionModel {
  id: string;
  name: string;
  description: string;
  type: 'price' | 'anomaly' | 'sentiment' | 'quantum';
  accuracy: number;
  lastUpdated: number;
  status: 'active' | 'training' | 'inactive';
}

interface PredictionResult {
  timestamp: number;
  value: number;
  confidence: number;
  actual?: number;
}

interface MarketData {
  timestamp: number;
  price: number;
  volume: number;
  marketCap: number;
}

const AILabPage: React.FC = () => {
  const [models, setModels] = useState<PredictionModel[]>([]);
  const [selectedModel, setSelectedModel] = useState<PredictionModel | null>(null);
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<'1d' | '7d' | '30d' | '90d'>('7d');
  const [predictionHorizon, setPredictionHorizon] = useState<'1d' | '7d' | '30d'>('7d');
  const [predictionChartData, setPredictionChartData] = useState<any>(null);
  const [modelPerformanceData, setModelPerformanceData] = useState<any>(null);
  
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
  
  // Fetch AI models
  useEffect(() => {
    const fetchModels = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/ai/models`);
        setModels(response.data);
        
        if (response.data.length > 0 && !selectedModel) {
          setSelectedModel(response.data[0]);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching AI models:', err);
        setError('Failed to load AI models. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchModels();
  }, [API_URL, selectedModel]);
  
  // Fetch market data
  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const response = await axios.get(`${API_URL}/market/data`, {
          params: { timeframe }
        });
        setMarketData(response.data);
      } catch (err) {
        console.error('Error fetching market data:', err);
        setError('Failed to load market data. Please try again later.');
      }
    };
    
    fetchMarketData();
  }, [API_URL, timeframe]);
  
  // Fetch predictions when model or timeframe changes
  useEffect(() => {
    if (!selectedModel) return;
    
    const fetchPredictions = async () => {
      try {
        setPredicting(true);
        const response = await axios.get(`${API_URL}/ai/predictions/${selectedModel.id}`, {
          params: { timeframe }
        });
        setPredictions(response.data);
        setPredicting(false);
      } catch (err) {
        console.error('Error fetching predictions:', err);
        setError('Failed to load predictions. Please try again later.');
        setPredicting(false);
      }
    };
    
    fetchPredictions();
  }, [API_URL, selectedModel, timeframe]);
  
  // Prepare prediction chart data
  useEffect(() => {
    if (!predictions.length || !marketData.length) return;
    
    // Sort data by timestamp
    const sortedPredictions = [...predictions].sort((a, b) => a.timestamp - b.timestamp);
    const sortedMarketData = [...marketData].sort((a, b) => a.timestamp - b.timestamp);
    
    // Prepare labels (dates)
    const labels = sortedPredictions.map(pred => {
      const date = new Date(pred.timestamp * 1000);
      return date.toLocaleDateString();
    });
    
    // Prepare datasets
    const predictionValues = sortedPredictions.map(pred => pred.value);
    const actualValues = sortedPredictions.map(pred => {
      const marketDataPoint = sortedMarketData.find(md => md.timestamp === pred.timestamp);
      return marketDataPoint ? marketDataPoint.price : null;
    });
    
    // Create chart data
    setPredictionChartData({
      labels,
      datasets: [
        {
          label: 'Predicted',
          data: predictionValues,
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
          tension: 0.1
        },
        {
          label: 'Actual',
          data: actualValues,
          borderColor: 'rgb(255, 99, 132)',
          backgroundColor: 'rgba(255, 99, 132, 0.5)',
          tension: 0.1
        }
      ]
    });
    
    // Calculate model performance metrics
    const accuracyData = models.map(model => ({
      model: model.name,
      accuracy: model.accuracy * 100
    }));
    
    setModelPerformanceData({
      labels: accuracyData.map(item => item.model),
      datasets: [
        {
          label: 'Model Accuracy (%)',
          data: accuracyData.map(item => item.accuracy),
          backgroundColor: 'rgba(54, 162, 235, 0.5)',
          borderColor: 'rgb(54, 162, 235)',
          borderWidth: 1
        }
      ]
    });
    
  }, [predictions, marketData, models]);
  
  // Generate new predictions
  const handleGeneratePredictions = async () => {
    if (!selectedModel) return;
    
    try {
      setPredicting(true);
      const response = await axios.post(`${API_URL}/ai/predict`, {
        modelId: selectedModel.id,
        horizon: predictionHorizon
      });
      
      setPredictions(response.data);
      setPredicting(false);
    } catch (err) {
      console.error('Error generating predictions:', err);
      setError('Failed to generate predictions. Please try again.');
      setPredicting(false);
    }
  };
  
  // Format timestamp
  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };
  
  return (
    <div className="ai-lab-page">
      <h1>AI Prediction Lab</h1>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="ai-lab-container">
        <div className="model-selection-panel">
          <h2>Prediction Models</h2>
          
          {loading ? (
            <div className="loading">Loading models...</div>
          ) : models.length > 0 ? (
            <div className="models-list">
              {models.map(model => (
                <div 
                  key={model.id}
                  className={`model-card ${selectedModel?.id === model.id ? 'selected' : ''} ${model.status}`}
                  onClick={() => setSelectedModel(model)}
                >
                  <div className="model-header">
                    <h3>{model.name}</h3>
                    <span className={`model-status status-${model.status}`}>
                      {model.status}
                    </span>
                  </div>
                  <p className="model-description">{model.description}</p>
                  <div className="model-meta">
                    <div className="model-type">
                      Type: <span>{model.type}</span>
                    </div>
                    <div className="model-accuracy">
                      Accuracy: <span>{(model.accuracy * 100).toFixed(2)}%</span>
                    </div>
                  </div>
                  <div className="model-updated">
                    Last updated: {formatTimestamp(model.lastUpdated)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No prediction models available</p>
          )}
          
          <div className="model-performance">
            <h3>Model Performance Comparison</h3>
            {modelPerformanceData && (
              <Bar 
                data={modelPerformanceData}
                options={{
                  responsive: true,
                  scales: {
                    y: {
                      beginAtZero: true,
                      max: 100
                    }
                  }
                }}
              />
            )}
          </div>
        </div>
        
        <div className="prediction-panel">
          {selectedModel ? (
            <>
              <div className="prediction-header">
                <h2>{selectedModel.name} Predictions</h2>
                <div className="prediction-controls">
                  <div className="control-group">
                    <label htmlFor="timeframe-select">Timeframe:</label>
                    <select 
                      id="timeframe-select"
                      value={timeframe}
                      onChange={(e) => setTimeframe(e.target.value as any)}
                    >
                      <option value="1d">1 Day</option>
                      <option value="7d">7 Days</option>
                      <option value="30d">30 Days</option>
                      <option value="90d">90 Days</option>
                    </select>
                  </div>
                  
                  <div className="control-group">
                    <label htmlFor="horizon-select">Prediction Horizon:</label>
                    <select 
                      id="horizon-select"
                      value={predictionHorizon}
                      onChange={(e) => setPredictionHorizon(e.target.value as any)}
                    >
                      <option value="1d">1 Day</option>
                      <option value="7d">7 Days</option>
                      <option value="30d">30 Days</option>
                    </select>
                  </div>
                  
                  <button 
                    className="btn btn-primary"
                    onClick={handleGeneratePredictions}
                    disabled={predicting}
                  >
                    {predicting ? 'Generating...' : 'Generate Predictions'}
                  </button>
                </div>
              </div>
              
              <div className="prediction-chart">
                <h3>Price Predictions vs Actual</h3>
                {predictionChartData ? (
                  <Line 
                    data={predictionChartData}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'top',
                        },
                        tooltip: {
                          mode: 'index',
                          intersect: false,
                        }
                      }
                    }}
                  />
                ) : (
                  <div className="no-data">No prediction data available</div>
                )}
              </div>
              
              <div className="prediction-details">
                <h3>Prediction Details</h3>
                
                {predictions.length > 0 ? (
                  <div className="predictions-table-container">
                    <table className="predictions-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Predicted Value</th>
                          <th>Actual Value</th>
                          <th>Difference</th>
                          <th>Confidence</th>
                        </tr>
                      </thead>
                      <tbody>
                        {predictions.map((pred, index) => {
                          const marketDataPoint = marketData.find(md => md.timestamp === pred.timestamp);
                          const actualValue = marketDataPoint?.price;
                          const difference = actualValue !== undefined 
                            ? ((pred.value - actualValue) / actualValue * 100)
                            : null;
                            
                          return (
                            <tr key={index}>
                              <td>{formatTimestamp(pred.timestamp)}</td>
                              <td>${pred.value.toFixed(2)}</td>
                              <td>
                                {actualValue !== undefined 
                                  ? `$${actualValue.toFixed(2)}`
                                  : 'N/A'
                                }
                              </td>
                              <td className={difference !== null 
                                ? (Math.abs(difference) < 5 ? 'accurate' : 'inaccurate')
                                : ''
                              }>
                                {difference !== null 
                                  ? `${difference > 0 ? '+' : ''}${difference.toFixed(2)}%`
                                  : 'N/A'
                                }
                              </td>
                              <td>
                                <div className="confidence-bar">
                                  <div 
                                    className="confidence-level"
                                    style={{ width: `${pred.confidence * 100}%` }}
                                  ></div>
                                  <span>{(pred.confidence * 100).toFixed(1)}%</span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p>No prediction details available</p>
                )}
              </div>
              
              <div className="model-explanation">
                <h3>How This Model Works</h3>
                <p>
                  {selectedModel.type === 'quantum' 
                    ? 'This quantum-enhanced model leverages quantum computing principles to analyze market patterns that traditional models might miss. It uses quantum algorithms for feature selection and pattern recognition, potentially offering advantages in identifying complex market behaviors.'
                    : 'This model uses advanced machine learning techniques to analyze historical market data and identify patterns. It considers various factors such as price movements, trading volume, market sentiment, and external events to generate predictions.'}
                </p>
                <p>
                  Model accuracy is calculated based on historical performance and is updated regularly as new market data becomes available. Higher accuracy indicates better prediction reliability, but all predictions should be considered as estimates rather than guarantees.
                </p>
              </div>
            </>
          ) : (
            <div className="no-model-selected">
              <p>Select a prediction model from the list to view predictions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AILabPage;