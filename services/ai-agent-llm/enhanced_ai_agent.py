import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Union
import aioredis
import json
from dataclasses import dataclass, asdict
from enum import Enum
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestRegressor, VotingRegressor
from sklearn.linear_model import LinearRegression
from sklearn.svm import SVR
import openai
import anthropic
import google.generativeai as genai
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import yfinance as yf
import requests
from concurrent.futures import ThreadPoolExecutor
import hashlib
import time
import tiktoken
from transformers import pipeline, AutoTokenizer, AutoModel
import torch
from sentence_transformers import SentenceTransformer
import networkx as nx
from collections import defaultdict, deque
import statistics
import ta
from textblob import TextBlob
import nltk
from nltk.sentiment import SentimentIntensityAnalyzer

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AIModelType(Enum):
    GPT4 = "gpt-4"
    GPT35_TURBO = "gpt-3.5-turbo"
    CLAUDE_3_OPUS = "claude-3-opus-20240229"
    CLAUDE_3_SONNET = "claude-3-sonnet-20240229"
    GEMINI_PRO = "gemini-pro"
    DEEPSEEK_CODER = "deepseek-coder"
    LOCAL_LLAMA = "llama-2-70b"

class AnalysisType(Enum):
    MARKET_ANALYSIS = "market_analysis"
    TECHNICAL_ANALYSIS = "technical_analysis"
    SENTIMENT_ANALYSIS = "sentiment_analysis"
    RISK_ASSESSMENT = "risk_assessment"
    PORTFOLIO_OPTIMIZATION = "portfolio_optimization"
    TRADING_STRATEGY = "trading_strategy"
    NEWS_ANALYSIS = "news_analysis"
    REGULATORY_COMPLIANCE = "regulatory_compliance"

class ConfidenceLevel(Enum):
    VERY_LOW = "very_low"
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    VERY_HIGH = "very_high"

@dataclass
class AIAnalysisResult:
    model_type: AIModelType
    analysis_type: AnalysisType
    result: Dict[str, Any]
    confidence: float
    reasoning: str
    timestamp: datetime
    processing_time: float
    token_usage: int

@dataclass
class ConsensusResult:
    analysis_type: AnalysisType
    consensus_result: Dict[str, Any]
    individual_results: List[AIAnalysisResult]
    consensus_confidence: float
    agreement_score: float
    timestamp: datetime
    recommendation: str

class EnhancedMultiLLMAIAgent:
    def __init__(self):
        self.app = FastAPI(title="Enhanced Multi-LLM AI Agent", version="2.0.0")
        self.redis_client = None
        self.executor = ThreadPoolExecutor(max_workers=10)
        
        # Initialize AI models
        self.openai_client = None
        self.anthropic_client = None
        self.genai_client = None
        
        # Initialize ML models
        self.sentiment_analyzer = None
        self.sentence_transformer = None
        self.technical_analyzer = None
        
        # Analysis history and caching
        self.analysis_cache = {}
        self.consensus_history = deque(maxlen=1000)
        self.model_performance = defaultdict(list)
        
        # Market data
        self.market_data_cache = {}
        self.news_cache = {}
        
        # Setup routes
        self.setup_routes()
        
        # Setup CORS
        self.app.add_middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

    async def initialize(self):
        """Initialize the enhanced AI agent service"""
        try:
            # Connect to Redis
            self.redis_client = await aioredis.from_url(
                "redis://localhost:6379",
                encoding="utf-8",
                decode_responses=True
            )
            
            # Initialize AI clients
            await self.initialize_ai_clients()
            
            # Initialize ML models
            await self.initialize_ml_models()
            
            # Start background tasks
            asyncio.create_task(self.continuous_market_monitoring())
            asyncio.create_task(self.model_performance_tracking())
            asyncio.create_task(self.cache_cleanup())
            
            logger.info("Enhanced Multi-LLM AI Agent initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize AI agent: {e}")
            raise

    async def initialize_ai_clients(self):
        """Initialize AI model clients"""
        try:
            # OpenAI
            openai.api_key = os.getenv("OPENAI_API_KEY")
            self.openai_client = openai.AsyncOpenAI()
            
            # Anthropic
            self.anthropic_client = anthropic.AsyncAnthropic(
                api_key=os.getenv("ANTHROPIC_API_KEY")
            )
            
            # Google Gemini
            genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
            self.genai_client = genai.GenerativeModel('gemini-pro')
            
            logger.info("AI clients initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize AI clients: {e}")

    async def initialize_ml_models(self):
        """Initialize machine learning models"""
        try:
            # Sentiment analysis
            nltk.download('vader_lexicon', quiet=True)
            self.sentiment_analyzer = SentimentIntensityAnalyzer()
            
            # Sentence transformer for embeddings
            self.sentence_transformer = SentenceTransformer('all-MiniLM-L6-v2')
            
            # Technical analysis indicators
            self.technical_analyzer = TechnicalAnalyzer()
            
            # Ensemble ML model for price prediction
            self.price_predictor = VotingRegressor([
                ('rf', RandomForestRegressor(n_estimators=100, random_state=42)),
                ('lr', LinearRegression()),
                ('svr', SVR(kernel='rbf'))
            ])
            
            logger.info("ML models initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize ML models: {e}")

    async def analyze_with_consensus(self, 
                                   analysis_type: AnalysisType, 
                                   data: Dict[str, Any],
                                   models: List[AIModelType] = None) -> ConsensusResult:
        """Perform analysis with multiple AI models and generate consensus"""
        try:
            if models is None:
                models = [AIModelType.GPT4, AIModelType.CLAUDE_3_OPUS, AIModelType.GEMINI_PRO]
            
            # Run analysis with multiple models concurrently
            tasks = []
            for model in models:
                task = asyncio.create_task(
                    self.analyze_with_model(model, analysis_type, data)
                )
                tasks.append(task)
            
            # Wait for all analyses to complete
            individual_results = await asyncio.gather(*tasks, return_exceptions=True)
            
            # Filter out exceptions
            valid_results = [r for r in individual_results if isinstance(r, AIAnalysisResult)]
            
            if not valid_results:
                raise HTTPException(status_code=500, detail="All AI models failed to analyze")
            
            # Generate consensus
            consensus = await self.generate_consensus(analysis_type, valid_results)
            
            # Store in cache and history
            await self.store_consensus_result(consensus)
            
            return consensus
            
        except Exception as e:
            logger.error(f"Error in consensus analysis: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    async def analyze_with_model(self, 
                               model_type: AIModelType, 
                               analysis_type: AnalysisType, 
                               data: Dict[str, Any]) -> AIAnalysisResult:
        """Analyze data with a specific AI model"""
        start_time = time.time()
        
        try:
            # Prepare prompt based on analysis type
            prompt = await self.prepare_prompt(analysis_type, data)
            
            # Call appropriate AI model
            if model_type in [AIModelType.GPT4, AIModelType.GPT35_TURBO]:
                result = await self.analyze_with_openai(model_type, prompt)
            elif model_type in [AIModelType.CLAUDE_3_OPUS, AIModelType.CLAUDE_3_SONNET]:
                result = await self.analyze_with_anthropic(model_type, prompt)
            elif model_type == AIModelType.GEMINI_PRO:
                result = await self.analyze_with_gemini(prompt)
            else:
                raise ValueError(f"Unsupported model type: {model_type}")
            
            processing_time = time.time() - start_time
            
            # Parse and validate result
            parsed_result = await self.parse_ai_response(result, analysis_type)
            
            return AIAnalysisResult(
                model_type=model_type,
                analysis_type=analysis_type,
                result=parsed_result['result'],
                confidence=parsed_result['confidence'],
                reasoning=parsed_result['reasoning'],
                timestamp=datetime.now(),
                processing_time=processing_time,
                token_usage=parsed_result.get('token_usage', 0)
            )
            
        except Exception as e:
            logger.error(f"Error analyzing with {model_type.value}: {e}")
            raise

    async def analyze_with_openai(self, model_type: AIModelType, prompt: str) -> str:
        """Analyze with OpenAI models"""
        try:
            response = await self.openai_client.chat.completions.create(
                model=model_type.value,
                messages=[
                    {"role": "system", "content": "You are an expert financial analyst and trading advisor for Kontour Coin cryptocurrency platform."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=2000
            )
            
            return response.choices[0].message.content
            
        except Exception as e:
            logger.error(f"OpenAI API error: {e}")
            raise

    async def analyze_with_anthropic(self, model_type: AIModelType, prompt: str) -> str:
        """Analyze with Anthropic Claude models"""
        try:
            response = await self.anthropic_client.messages.create(
                model=model_type.value,
                max_tokens=2000,
                temperature=0.3,
                messages=[
                    {"role": "user", "content": f"You are an expert financial analyst for Kontour Coin. {prompt}"}
                ]
            )
            
            return response.content[0].text
            
        except Exception as e:
            logger.error(f"Anthropic API error: {e}")
            raise

    async def analyze_with_gemini(self, prompt: str) -> str:
        """Analyze with Google Gemini"""
        try:
            response = await self.genai_client.generate_content_async(
                f"You are an expert financial analyst for Kontour Coin cryptocurrency platform. {prompt}"
            )
            
            return response.text
            
        except Exception as e:
            logger.error(f"Gemini API error: {e}")
            raise

    async def prepare_prompt(self, analysis_type: AnalysisType, data: Dict[str, Any]) -> str:
        """Prepare analysis prompt based on type and data"""
        base_context = """
        You are analyzing data for Kontour Coin, a professional cryptocurrency trading platform.
        Provide detailed analysis with specific recommendations, confidence levels, and reasoning.
        Format your response as JSON with the following structure:
        {
            "result": {
                "recommendation": "buy/sell/hold",
                "target_price": number,
                "stop_loss": number,
                "risk_level": "low/medium/high",
                "time_horizon": "short/medium/long",
                "key_factors": ["factor1", "factor2", ...],
                "additional_data": {}
            },
            "confidence": 0.0-1.0,
            "reasoning": "detailed explanation"
        }
        """
        
        if analysis_type == AnalysisType.MARKET_ANALYSIS:
            return f"""
            {base_context}
            
            Analyze the following market data and provide trading recommendations:
            
            Market Data: {json.dumps(data.get('market_data', {}), indent=2)}
            Current Price: ${data.get('current_price', 'N/A')}
            Volume: {data.get('volume', 'N/A')}
            Market Cap: {data.get('market_cap', 'N/A')}
            
            Consider technical indicators, market sentiment, and overall market conditions.
            """
            
        elif analysis_type == AnalysisType.TECHNICAL_ANALYSIS:
            return f"""
            {base_context}
            
            Perform technical analysis on the following price data:
            
            Price Data: {json.dumps(data.get('price_data', {}), indent=2)}
            Technical Indicators: {json.dumps(data.get('indicators', {}), indent=2)}
            
            Analyze chart patterns, support/resistance levels, and momentum indicators.
            """
            
        elif analysis_type == AnalysisType.SENTIMENT_ANALYSIS:
            return f"""
            {base_context}
            
            Analyze market sentiment from the following sources:
            
            News Headlines: {json.dumps(data.get('news', []), indent=2)}
            Social Media Data: {json.dumps(data.get('social_media', {}), indent=2)}
            Market Sentiment Indicators: {json.dumps(data.get('sentiment_indicators', {}), indent=2)}
            
            Provide sentiment score and impact on price movement.
            """
            
        elif analysis_type == AnalysisType.RISK_ASSESSMENT:
            return f"""
            {base_context}
            
            Assess risk for the following portfolio/position:
            
            Portfolio Data: {json.dumps(data.get('portfolio', {}), indent=2)}
            Market Conditions: {json.dumps(data.get('market_conditions', {}), indent=2)}
            Historical Volatility: {data.get('volatility', 'N/A')}
            
            Calculate risk metrics and provide risk management recommendations.
            """
            
        else:
            return f"""
            {base_context}
            
            Analyze the following data for {analysis_type.value}:
            
            Data: {json.dumps(data, indent=2)}
            
            Provide comprehensive analysis and actionable recommendations.
            """

    async def parse_ai_response(self, response: str, analysis_type: AnalysisType) -> Dict[str, Any]:
        """Parse and validate AI model response"""
        try:
            # Try to extract JSON from response
            json_start = response.find('{')
            json_end = response.rfind('}') + 1
            
            if json_start != -1 and json_end != -1:
                json_str = response[json_start:json_end]
                parsed = json.loads(json_str)
            else:
                # Fallback parsing if JSON not found
                parsed = {
                    "result": {"recommendation": "hold", "risk_level": "medium"},
                    "confidence": 0.5,
                    "reasoning": response
                }
            
            # Validate required fields
            if 'result' not in parsed:
                parsed['result'] = {}
            if 'confidence' not in parsed:
                parsed['confidence'] = 0.5
            if 'reasoning' not in parsed:
                parsed['reasoning'] = "Analysis completed"
            
            # Ensure confidence is between 0 and 1
            parsed['confidence'] = max(0.0, min(1.0, float(parsed['confidence'])))
            
            return parsed
            
        except Exception as e:
            logger.error(f"Error parsing AI response: {e}")
            return {
                "result": {"recommendation": "hold", "risk_level": "medium"},
                "confidence": 0.3,
                "reasoning": f"Error parsing response: {str(e)}"
            }

    async def generate_consensus(self, 
                               analysis_type: AnalysisType, 
                               results: List[AIAnalysisResult]) -> ConsensusResult:
        """Generate consensus from multiple AI model results"""
        try:
            if not results:
                raise ValueError("No results to generate consensus from")
            
            # Calculate agreement score
            agreement_score = await self.calculate_agreement_score(results)
            
            # Weight results by confidence and model performance
            weighted_results = await self.weight_results(results)
            
            # Generate consensus result
            consensus_result = await self.merge_results(weighted_results, analysis_type)
            
            # Calculate consensus confidence
            consensus_confidence = await self.calculate_consensus_confidence(results, agreement_score)
            
            # Generate final recommendation
            recommendation = await self.generate_recommendation(consensus_result, consensus_confidence)
            
            return ConsensusResult(
                analysis_type=analysis_type,
                consensus_result=consensus_result,
                individual_results=results,
                consensus_confidence=consensus_confidence,
                agreement_score=agreement_score,
                timestamp=datetime.now(),
                recommendation=recommendation
            )
            
        except Exception as e:
            logger.error(f"Error generating consensus: {e}")
            raise

    async def calculate_agreement_score(self, results: List[AIAnalysisResult]) -> float:
        """Calculate agreement score between AI models"""
        try:
            if len(results) < 2:
                return 1.0
            
            recommendations = [r.result.get('recommendation', 'hold') for r in results]
            
            # Count agreement on recommendations
            recommendation_counts = defaultdict(int)
            for rec in recommendations:
                recommendation_counts[rec] += 1
            
            # Calculate agreement percentage
            max_agreement = max(recommendation_counts.values())
            agreement_score = max_agreement / len(results)
            
            return agreement_score
            
        except Exception as e:
            logger.error(f"Error calculating agreement score: {e}")
            return 0.5

    async def weight_results(self, results: List[AIAnalysisResult]) -> List[Dict[str, Any]]:
        """Weight results based on model performance and confidence"""
        try:
            weighted_results = []
            
            for result in results:
                # Get historical performance for this model
                model_performance = await self.get_model_performance(result.model_type)
                
                # Calculate weight based on confidence and performance
                confidence_weight = result.confidence
                performance_weight = model_performance.get('accuracy', 0.5)
                
                # Combined weight
                total_weight = (confidence_weight * 0.6) + (performance_weight * 0.4)
                
                weighted_results.append({
                    'result': result,
                    'weight': total_weight
                })
            
            return weighted_results
            
        except Exception as e:
            logger.error(f"Error weighting results: {e}")
            return [{'result': r, 'weight': 1.0} for r in results]

    async def merge_results(self, 
                          weighted_results: List[Dict[str, Any]], 
                          analysis_type: AnalysisType) -> Dict[str, Any]:
        """Merge weighted results into consensus"""
        try:
            if not weighted_results:
                return {}
            
            # Initialize consensus result
            consensus = {
                'recommendation': 'hold',
                'target_price': 0,
                'stop_loss': 0,
                'risk_level': 'medium',
                'time_horizon': 'medium',
                'key_factors': [],
                'confidence_distribution': {}
            }
            
            # Weighted voting for recommendation
            rec_votes = defaultdict(float)
            total_weight = sum(wr['weight'] for wr in weighted_results)
            
            for wr in weighted_results:
                result = wr['result']
                weight = wr['weight'] / total_weight
                
                rec = result.result.get('recommendation', 'hold')
                rec_votes[rec] += weight
                
                # Aggregate numerical values
                if 'target_price' in result.result:
                    consensus['target_price'] += result.result['target_price'] * weight
                if 'stop_loss' in result.result:
                    consensus['stop_loss'] += result.result['stop_loss'] * weight
                
                # Collect key factors
                factors = result.result.get('key_factors', [])
                consensus['key_factors'].extend(factors)
            
            # Set consensus recommendation
            consensus['recommendation'] = max(rec_votes.items(), key=lambda x: x[1])[0]
            
            # Remove duplicate key factors
            consensus['key_factors'] = list(set(consensus['key_factors']))
            
            # Add confidence distribution
            consensus['confidence_distribution'] = dict(rec_votes)
            
            return consensus
            
        except Exception as e:
            logger.error(f"Error merging results: {e}")
            return {'recommendation': 'hold', 'risk_level': 'medium'}

    async def calculate_consensus_confidence(self, 
                                           results: List[AIAnalysisResult], 
                                           agreement_score: float) -> float:
        """Calculate overall consensus confidence"""
        try:
            # Average individual confidences
            avg_confidence = statistics.mean([r.confidence for r in results])
            
            # Weight by agreement score
            consensus_confidence = (avg_confidence * 0.7) + (agreement_score * 0.3)
            
            return min(1.0, max(0.0, consensus_confidence))
            
        except Exception as e:
            logger.error(f"Error calculating consensus confidence: {e}")
            return 0.5

    async def generate_recommendation(self, 
                                    consensus_result: Dict[str, Any], 
                                    confidence: float) -> str:
        """Generate final recommendation text"""
        try:
            recommendation = consensus_result.get('recommendation', 'hold')
            risk_level = consensus_result.get('risk_level', 'medium')
            
            confidence_text = "high" if confidence > 0.8 else "medium" if confidence > 0.6 else "low"
            
            rec_text = f"Consensus recommendation: {recommendation.upper()} with {confidence_text} confidence ({confidence:.2f}). "
            rec_text += f"Risk level: {risk_level}. "
            
            if consensus_result.get('target_price'):
                rec_text += f"Target price: ${consensus_result['target_price']:.2f}. "
            
            if consensus_result.get('key_factors'):
                factors = ', '.join(consensus_result['key_factors'][:3])
                rec_text += f"Key factors: {factors}."
            
            return rec_text
            
        except Exception as e:
            logger.error(f"Error generating recommendation: {e}")
            return "Unable to generate recommendation due to analysis error."

    async def get_model_performance(self, model_type: AIModelType) -> Dict[str, float]:
        """Get historical performance metrics for a model"""
        try:
            performance_key = f"model_performance:{model_type.value}"
            cached_performance = await self.redis_client.get(performance_key)
            
            if cached_performance:
                return json.loads(cached_performance)
            
            # Default performance metrics
            return {
                'accuracy': 0.7,
                'precision': 0.65,
                'recall': 0.6,
                'f1_score': 0.62
            }
            
        except Exception as e:
            logger.error(f"Error getting model performance: {e}")
            return {'accuracy': 0.5}

    async def store_consensus_result(self, consensus: ConsensusResult):
        """Store consensus result in cache and history"""
        try:
            # Add to history
            self.consensus_history.append(consensus)
            
            # Store in Redis
            consensus_key = f"consensus:{consensus.analysis_type.value}:{int(consensus.timestamp.timestamp())}"
            await self.redis_client.setex(
                consensus_key,
                3600,  # 1 hour TTL
                json.dumps(asdict(consensus), default=str)
            )
            
            # Update model performance tracking
            for result in consensus.individual_results:
                await self.update_model_performance(result)
            
        except Exception as e:
            logger.error(f"Error storing consensus result: {e}")

    async def update_model_performance(self, result: AIAnalysisResult):
        """Update model performance metrics"""
        try:
            # This would be implemented with actual performance tracking
            # For now, just log the result
            performance_key = f"model_performance:{result.model_type.value}"
            
            # In production, this would calculate actual accuracy based on
            # prediction vs actual market outcomes
            
        except Exception as e:
            logger.error(f"Error updating model performance: {e}")

    async def continuous_market_monitoring(self):
        """Continuous market monitoring background task"""
        while True:
            try:
                # Monitor major cryptocurrencies
                symbols = ['BTC-USD', 'ETH-USD', 'ADA-USD', 'SOL-USD']
                
                for symbol in symbols:
                    # Get market data
                    market_data = await self.get_market_data(symbol)
                    
                    # Perform automated analysis
                    if market_data:
                        analysis_data = {
                            'market_data': market_data,
                            'current_price': market_data.get('current_price'),
                            'volume': market_data.get('volume'),
                            'market_cap': market_data.get('market_cap')
                        }
                        
                        # Run consensus analysis
                        consensus = await self.analyze_with_consensus(
                            AnalysisType.MARKET_ANALYSIS,
                            analysis_data,
                            [AIModelType.GPT4, AIModelType.CLAUDE_3_SONNET]
                        )
                        
                        # Store result
                        await self.store_market_analysis(symbol, consensus)
                
                await asyncio.sleep(300)  # 5 minutes
                
            except Exception as e:
                logger.error(f"Error in continuous monitoring: {e}")
                await asyncio.sleep(300)

    async def get_market_data(self, symbol: str) -> Dict[str, Any]:
        """Get market data for a symbol"""
        try:
            # Check cache first
            cache_key = f"market_data:{symbol}"
            cached_data = await self.redis_client.get(cache_key)
            
            if cached_data:
                return json.loads(cached_data)
            
            # Fetch from Yahoo Finance
            ticker = yf.Ticker(symbol)
            info = ticker.info
            hist = ticker.history(period="1d", interval="1m")
            
            if hist.empty:
                return {}
            
            current_price = hist['Close'].iloc[-1]
            volume = hist['Volume'].sum()
            
            market_data = {
                'symbol': symbol,
                'current_price': float(current_price),
                'volume': int(volume),
                'market_cap': info.get('marketCap', 0),
                'price_change_24h': float(hist['Close'].iloc[-1] - hist['Close'].iloc[0]),
                'high_24h': float(hist['High'].max()),
                'low_24h': float(hist['Low'].min()),
                'timestamp': datetime.now().isoformat()
            }
            
            # Cache for 1 minute
            await self.redis_client.setex(cache_key, 60, json.dumps(market_data))
            
            return market_data
            
        except Exception as e:
            logger.error(f"Error getting market data for {symbol}: {e}")
            return {}

    async def store_market_analysis(self, symbol: str, consensus: ConsensusResult):
        """Store market analysis result"""
        try:
            analysis_key = f"market_analysis:{symbol}:{int(consensus.timestamp.timestamp())}"
            await self.redis_client.setex(
                analysis_key,
                1800,  # 30 minutes TTL
                json.dumps(asdict(consensus), default=str)
            )
            
        except Exception as e:
            logger.error(f"Error storing market analysis: {e}")

    async def model_performance_tracking(self):
        """Track and update model performance metrics"""
        while True:
            try:
                # This would implement actual performance tracking
                # by comparing predictions with actual market outcomes
                await asyncio.sleep(3600)  # 1 hour
                
            except Exception as e:
                logger.error(f"Error in performance tracking: {e}")
                await asyncio.sleep(3600)

    async def cache_cleanup(self):
        """Clean up expired cache entries"""
        while True:
            try:
                # Clean up old analysis results
                current_time = datetime.now()
                cutoff_time = current_time - timedelta(hours=24)
                
                # This would implement cache cleanup logic
                await asyncio.sleep(3600)  # 1 hour
                
            except Exception as e:
                logger.error(f"Error in cache cleanup: {e}")
                await asyncio.sleep(3600)

    def setup_routes(self):
        """Setup FastAPI routes"""
        
        @self.app.get("/health")
        async def health_check():
            return {"status": "healthy", "timestamp": datetime.now().isoformat()}
        
        @self.app.post("/analyze/consensus")
        async def consensus_analysis(request: dict):
            analysis_type = AnalysisType(request.get('analysis_type', 'market_analysis'))
            data = request.get('data', {})
            models = request.get('models', [AIModelType.GPT4, AIModelType.CLAUDE_3_OPUS, AIModelType.GEMINI_PRO])
            
            if isinstance(models[0], str):
                models = [AIModelType(m) for m in models]
            
            result = await self.analyze_with_consensus(analysis_type, data, models)
            return asdict(result)
        
        @self.app.get("/analysis/history")
        async def get_analysis_history(limit: int = 50):
            history = list(self.consensus_history)[-limit:]
            return [asdict(consensus) for consensus in history]
        
        @self.app.get("/models/performance")
        async def get_model_performance():
            performance = {}
            for model_type in AIModelType:
                performance[model_type.value] = await self.get_model_performance(model_type)
            return performance
        
        @self.app.get("/market/analysis/{symbol}")
        async def get_market_analysis(symbol: str):
            # Get latest market analysis for symbol
            pattern = f"market_analysis:{symbol}:*"
            keys = await self.redis_client.keys(pattern)
            
            if not keys:
                return {"error": "No analysis found for symbol"}
            
            # Get most recent analysis
            latest_key = sorted(keys)[-1]
            analysis_data = await self.redis_client.get(latest_key)
            
            if analysis_data:
                return json.loads(analysis_data)
            
            return {"error": "Analysis data not found"}

class TechnicalAnalyzer:
    """Technical analysis helper class"""
    
    def __init__(self):
        self.indicators = {}
    
    def calculate_indicators(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Calculate technical indicators"""
        try:
            indicators = {}
            
            # Moving averages
            indicators['sma_20'] = ta.trend.sma_indicator(df['Close'], window=20).iloc[-1]
            indicators['sma_50'] = ta.trend.sma_indicator(df['Close'], window=50).iloc[-1]
            indicators['ema_12'] = ta.trend.ema_indicator(df['Close'], window=12).iloc[-1]
            indicators['ema_26'] = ta.trend.ema_indicator(df['Close'], window=26).iloc[-1]
            
            # RSI
            indicators['rsi'] = ta.momentum.rsi(df['Close'], window=14).iloc[-1]
            
            # MACD
            macd = ta.trend.MACD(df['Close'])
            indicators['macd'] = macd.macd().iloc[-1]
            indicators['macd_signal'] = macd.macd_signal().iloc[-1]
            indicators['macd_histogram'] = macd.macd_diff().iloc[-1]
            
            # Bollinger Bands
            bb = ta.volatility.BollingerBands(df['Close'])
            indicators['bb_upper'] = bb.bollinger_hband().iloc[-1]
            indicators['bb_middle'] = bb.bollinger_mavg().iloc[-1]
            indicators['bb_lower'] = bb.bollinger_lband().iloc[-1]
            
            # Volume indicators
            indicators['volume_sma'] = ta.volume.volume_sma(df['Close'], df['Volume']).iloc[-1]
            
            return indicators
            
        except Exception as e:
            logger.error(f"Error calculating technical indicators: {e}")
            return {}

# Initialize the service
enhanced_ai_agent = EnhancedMultiLLMAIAgent()

if __name__ == "__main__":
    asyncio.run(enhanced_ai_agent.initialize())
    uvicorn.run(
        enhanced_ai_agent.app,
        host="0.0.0.0",
        port=8025,
        log_level="info"
    )
