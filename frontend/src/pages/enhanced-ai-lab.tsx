import React, { useState, useEffect, useContext } from 'react';
import { IntegrationContext } from '../contexts/IntegrationContext';
import { RealtimeContext } from '../contexts/RealtimeContext';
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

// API URL
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8010';
const AI_SERVICE_URL = process.env.REACT_APP_AI_SERVICE_URL || 'http://localhost:8020';

// Types
interface TextGenerationRequest {
  prompt: string;
  max_tokens?: number;
  temperature?: number;
  model?: string;
}

interface ImageGenerationRequest {
  prompt: string;
  size?: string;
  n?: number;
}

interface SentimentAnalysisRequest {
  text: string;
}

interface SummarizationRequest {
  text: string;
  max_tokens?: number;
}

interface DataAnalysisRequest {
  data: any[];
  analysis_type: string;
  parameters?: any;
}

const EnhancedAILabPage: React.FC = () => {
  const { isAuthenticated, error: authError } = useContext(IntegrationContext);
  const { isConnected, subscribe, messages } = useContext(RealtimeContext);
  
  // State for text generation
  const [textPrompt, setTextPrompt] = useState<string>('');
  const [generatedText, setGeneratedText] = useState<string>('');
  const [isGeneratingText, setIsGeneratingText] = useState<boolean>(false);
  
  // State for image generation
  const [imagePrompt, setImagePrompt] = useState<string>('');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);
  
  // State for sentiment analysis
  const [sentimentText, setSentimentText] = useState<string>('');
  const [sentimentResult, setSentimentResult] = useState<any>(null);
  const [isAnalyzingSentiment, setIsAnalyzingSentiment] = useState<boolean>(false);
  
  // State for text summarization
  const [summarizationText, setSummarizationText] = useState<string>('');
  const [summarizationResult, setSummarizationResult] = useState<string>('');
  const [isSummarizing, setIsSummarizing] = useState<boolean>(false);
  
  // State for data analysis
  const [dataAnalysisType, setDataAnalysisType] = useState<string>('trend');
  const [dataAnalysisResult, setDataAnalysisResult] = useState<any>(null);
  const [isAnalyzingData, setIsAnalyzingData] = useState<boolean>(false);
  
  // Sample data for analysis
  const sampleData = [
    { date: '2025-01-01', price: 100, volume: 1000 },
    { date: '2025-01-02', price: 105, volume: 1200 },
    { date: '2025-01-03', price: 110, volume: 1500 },
    { date: '2025-01-04', price: 108, volume: 1300 },
    { date: '2025-01-05', price: 112, volume: 1400 },
    { date: '2025-01-06', price: 115, volume: 1600 },
    { date: '2025-01-07', price: 120, volume: 1800 },
  ];
  
  // Subscribe to AI model training updates
  useEffect(() => {
    if (isConnected) {
      subscribe('ai-model-training');
    }
  }, [isConnected, subscribe]);
  
  // Handle AI model training updates
  useEffect(() => {
    const aiModelTrainingMessages = messages['ai-model-training'] || [];
    
    if (aiModelTrainingMessages.length > 0) {
      // Process the latest message
      const latestMessage = aiModelTrainingMessages[aiModelTrainingMessages.length - 1];
      console.log('AI model training update:', latestMessage);
      
      // Update UI based on the message
      // ...
    }
  }, [messages]);
  
  // Generate text
  const handleTextGeneration = async () => {
    if (!textPrompt) return;
    
    try {
      setIsGeneratingText(true);
      
      const request: TextGenerationRequest = {
        prompt: textPrompt,
        max_tokens: 150,
        temperature: 0.7,
        model: 'gpt-4'
      };
      
      const response = await axios.post(`${AI_SERVICE_URL}/text/generate`, request, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('kontour_token')}`
        }
      });
      
      setGeneratedText(response.data.text);
    } catch (error) {
      console.error('Error generating text:', error);
    } finally {
      setIsGeneratingText(false);
    }
  };
  
  // Generate image
  const handleImageGeneration = async () => {
    if (!imagePrompt) return;
    
    try {
      setIsGeneratingImage(true);
      
      const request: ImageGenerationRequest = {
        prompt: imagePrompt,
        size: '1024x1024',
        n: 1
      };
      
      const response = await axios.post(`${AI_SERVICE_URL}/image/generate`, request, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('kontour_token')}`
        }
      });
      
      setGeneratedImages(response.data.images.map((img: any) => img.url));
    } catch (error) {
      console.error('Error generating image:', error);
    } finally {
      setIsGeneratingImage(false);
    }
  };
  
  // Analyze sentiment
  const handleSentimentAnalysis = async () => {
    if (!sentimentText) return;
    
    try {
      setIsAnalyzingSentiment(true);
      
      const request: SentimentAnalysisRequest = {
        text: sentimentText
      };
      
      const response = await axios.post(`${AI_SERVICE_URL}/text/sentiment`, request, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('kontour_token')}`
        }
      });
      
      setSentimentResult(response.data);
    } catch (error) {
      console.error('Error analyzing sentiment:', error);
    } finally {
      setIsAnalyzingSentiment(false);
    }
  };
  
  // Summarize text
  const handleTextSummarization = async () => {
    if (!summarizationText) return;
    
    try {
      setIsSummarizing(true);
      
      const request: SummarizationRequest = {
        text: summarizationText,
        max_tokens: 100
      };
      
      const response = await axios.post(`${AI_SERVICE_URL}/text/summarize`, request, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('kontour_token')}`
        }
      });
      
      setSummarizationResult(response.data.summary);
    } catch (error) {
      console.error('Error summarizing text:', error);
    } finally {
      setIsSummarizing(false);
    }
  };
  
  // Analyze data
  const handleDataAnalysis = async () => {
    try {
      setIsAnalyzingData(true);
      
      const request: DataAnalysisRequest = {
        data: sampleData,
        analysis_type: dataAnalysisType
      };
      
      const response = await axios.post(`${AI_SERVICE_URL}/data/analyze`, request, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('kontour_token')}`
        }
      });
      
      setDataAnalysisResult(response.data);
    } catch (error) {
      console.error('Error analyzing data:', error);
    } finally {
      setIsAnalyzingData(false);
    }
  };
  
  // Chart data for price trend
  const priceChartData = {
    labels: sampleData.map(item => item.date),
    datasets: [
      {
        label: 'Price',
        data: sampleData.map(item => item.price),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
      }
    ]
  };
  
  // Chart data for volume
  const volumeChartData = {
    labels: sampleData.map(item => item.date),
    datasets: [
      {
        label: 'Volume',
        data: sampleData.map(item => item.volume),
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
      }
    ]
  };
  
  // Chart options
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Kontour Coin Data',
      },
    },
  };
  
  return (
    <div className="ai-lab-container">
      <h1>Enhanced AI Lab</h1>
      
      {!isAuthenticated && (
        <div className="auth-warning">
          <p>Please log in to use the AI Lab features.</p>
        </div>
      )}
      
      {isAuthenticated && (
        <div className="ai-features">
          {/* Text Generation */}
          <section className="ai-feature">
            <h2>Text Generation</h2>
            <div className="input-group">
              <textarea
                value={textPrompt}
                onChange={(e) => setTextPrompt(e.target.value)}
                placeholder="Enter a prompt for text generation..."
                rows={4}
              />
              <button 
                onClick={handleTextGeneration}
                disabled={isGeneratingText || !textPrompt}
              >
                {isGeneratingText ? 'Generating...' : 'Generate Text'}
              </button>
            </div>
            {generatedText && (
              <div className="result-box">
                <h3>Generated Text:</h3>
                <p>{generatedText}</p>
              </div>
            )}
          </section>
          
          {/* Image Generation */}
          <section className="ai-feature">
            <h2>Image Generation</h2>
            <div className="input-group">
              <textarea
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                placeholder="Describe the image you want to generate..."
                rows={4}
              />
              <button 
                onClick={handleImageGeneration}
                disabled={isGeneratingImage || !imagePrompt}
              >
                {isGeneratingImage ? 'Generating...' : 'Generate Image'}
              </button>
            </div>
            {generatedImages.length > 0 && (
              <div className="result-box">
                <h3>Generated Images:</h3>
                <div className="image-gallery">
                  {generatedImages.map((url, index) => (
                    <img key={index} src={url} alt={`Generated ${index}`} />
                  ))}
                </div>
              </div>
            )}
          </section>
          
          {/* Sentiment Analysis */}
          <section className="ai-feature">
            <h2>Sentiment Analysis</h2>
            <div className="input-group">
              <textarea
                value={sentimentText}
                onChange={(e) => setSentimentText(e.target.value)}
                placeholder="Enter text to analyze sentiment..."
                rows={4}
              />
              <button 
                onClick={handleSentimentAnalysis}
                disabled={isAnalyzingSentiment || !sentimentText}
              >
                {isAnalyzingSentiment ? 'Analyzing...' : 'Analyze Sentiment'}
              </button>
            </div>
            {sentimentResult && (
              <div className="result-box">
                <h3>Sentiment Analysis:</h3>
                <p><strong>Sentiment:</strong> {sentimentResult.sentiment}</p>
                <p><strong>Score:</strong> {sentimentResult.score}</p>
                <p><strong>Explanation:</strong> {sentimentResult.explanation}</p>
              </div>
            )}
          </section>
          
          {/* Text Summarization */}
          <section className="ai-feature">
            <h2>Text Summarization</h2>
            <div className="input-group">
              <textarea
                value={summarizationText}
                onChange={(e) => setSummarizationText(e.target.value)}
                placeholder="Enter text to summarize..."
                rows={6}
              />
              <button 
                onClick={handleTextSummarization}
                disabled={isSummarizing || !summarizationText}
              >
                {isSummarizing ? 'Summarizing...' : 'Summarize Text'}
              </button>
            </div>
            {summarizationResult && (
              <div className="result-box">
                <h3>Summary:</h3>
                <p>{summarizationResult}</p>
              </div>
            )}
          </section>
          
          {/* Data Analysis */}
          <section className="ai-feature">
            <h2>Data Analysis</h2>
            <div className="input-group">
              <select
                value={dataAnalysisType}
                onChange={(e) => setDataAnalysisType(e.target.value)}
              >
                <option value="trend">Trend Analysis</option>
                <option value="correlation">Correlation Analysis</option>
                <option value="prediction">Prediction</option>
              </select>
              <button 
                onClick={handleDataAnalysis}
                disabled={isAnalyzingData}
              >
                {isAnalyzingData ? 'Analyzing...' : 'Analyze Data'}
              </button>
            </div>
            
            <div className="charts-container">
              <div className="chart">
                <Line data={priceChartData} options={chartOptions} />
              </div>
              <div className="chart">
                <Bar data={volumeChartData} options={chartOptions} />
              </div>
            </div>
            
            {dataAnalysisResult && (
              <div className="result-box">
                <h3>Analysis Results:</h3>
                <pre>{JSON.stringify(dataAnalysisResult, null, 2)}</pre>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default EnhancedAILabPage;