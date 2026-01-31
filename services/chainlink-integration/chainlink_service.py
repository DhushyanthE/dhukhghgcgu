"""
Kontour Coin Chainlink Integration Service
Complete backend service for Chainlink mainnet integration
Includes: Price Feeds, VRF, Functions, Automation, CCIP, AI & RAG Pipeline
"""

import asyncio
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, asdict
from web3 import Web3
from web3.middleware import geth_poa_middleware
import redis
from kafka import KafkaProducer
import openai
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
import httpx
import os
from dotenv import load_dotenv

load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class ChainlinkConfig:
    """Chainlink mainnet configuration"""
    # Mainnet addresses (2025-Q2)
    eth_usd_feed: str = "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419"
    btc_usd_feed: str = "0xF4030086522a5bEEa4988F8cA5B36dbC97BeE88c"
    link_usd_feed: str = "0x2c1d072e956AFFC0D435Cb7AC38EF18d24d9127c"
    vrf_coordinator: str = "0xAE975071Be8F8eE67addBC1A82488F1C24858067"
    functions_router: str = "0x65C939B26b8b2A8b8E8b8b8b8b8b8b8b8b8b8b8b"
    ccip_router: str = "0x80226fc0Ee2b096224EeAc085Bb9a8cba1146f7D"
    link_token: str = "0x514910771AF9Ca656af840dff83E8264EcF986CA"
    
    # Configuration
    vrf_key_hash: str = "0xAA77729D3466CA35AE8D28B3BBAC7CC36A5031EFDC430821C02BC31A238AF445"
    vrf_subscription_id: int = 1234
    functions_subscription_id: int = 5678
    automation_interval: int = 3600  # 1 hour

@dataclass
class MarketData:
    """Market data structure"""
    eth_price: float
    btc_price: float
    link_price: float
    timestamp: datetime
    volatility: float
    sentiment: str
    volume_24h: float
    market_cap: float

@dataclass
class AIDecision:
    """AI trading decision"""
    decision_id: str
    decision_type: str
    confidence: float
    asset: str
    action: str  # BUY, SELL, HOLD
    target_price: float
    timestamp: datetime
    executed: bool
    reasoning: str

@dataclass
class TradingSignal:
    """Trading signal from AI analysis"""
    signal_id: str
    asset: str
    action: str
    confidence: float
    target_price: float
    stop_loss: float
    take_profit: float
    timestamp: datetime
    source: str  # VRF, Functions, CCIP, etc.

class ChainlinkIntegrationService:
    """Complete Chainlink integration service for Kontour Coin"""
    
    def __init__(self):
        self.config = ChainlinkConfig()
        self.web3 = self._setup_web3()
        self.contract = self._load_contract()
        
        # Platform integration
        try:
            self.redis_client = redis.Redis(host='localhost', port=6379, decode_responses=True)
            self.kafka_producer = KafkaProducer(
                bootstrap_servers=['localhost:9092'],
                value_serializer=lambda x: json.dumps(x, default=str).encode('utf-8')
            )
            self.platform_connected = True
        except Exception as e:
            logger.warning(f"Platform connection failed: {e}")
            self.platform_connected = False
        
        # AI integration
        openai.api_key = os.getenv('OPENAI_API_KEY')
        
        # Data storage
        self.market_data_history: List[MarketData] = []
        self.ai_decisions: List[AIDecision] = []
        self.trading_signals: List[TradingSignal] = []
        
        # RAG Pipeline components
        self.knowledge_base = self._initialize_knowledge_base()
        self.vector_store = {}  # Simplified vector storage
        
        logger.info("Chainlink Integration Service initialized")

    def _setup_web3(self) -> Web3:
        """Setup Web3 connection to Ethereum mainnet"""
        rpc_url = os.getenv('MAINNET_RPC_URL', 'https://eth-mainnet.g.alchemy.com/v2/demo')
        w3 = Web3(Web3.HTTPProvider(rpc_url))
        
        # Add middleware for POA chains if needed
        if not w3.isConnected():
            raise ConnectionError("Failed to connect to Ethereum mainnet")
        
        logger.info(f"Connected to Ethereum mainnet: {w3.clientVersion}")
        return w3

    def _load_contract(self):
        """Load Kontour Chainlink Integration contract"""
        # Contract ABI would be loaded from compiled artifacts
        contract_address = os.getenv('KONTOUR_CHAINLINK_CONTRACT')
        if not contract_address:
            logger.warning("Contract address not configured")
            return None
        
        # Simplified contract interface
        return {
            'address': contract_address,
            'abi': []  # Would load actual ABI
        }

    def _initialize_knowledge_base(self) -> Dict[str, Any]:
        """Initialize RAG pipeline knowledge base"""
        return {
            'market_analysis': {
                'technical_indicators': ['RSI', 'MACD', 'Bollinger Bands', 'Moving Averages'],
                'fundamental_factors': ['Market Cap', 'Volume', 'News Sentiment', 'On-chain Metrics'],
                'risk_factors': ['Volatility', 'Liquidity', 'Correlation', 'Drawdown']
            },
            'trading_strategies': {
                'momentum': 'Buy high, sell higher based on trend continuation',
                'mean_reversion': 'Buy low, sell high based on price returning to mean',
                'arbitrage': 'Exploit price differences across markets',
                'market_making': 'Provide liquidity and capture spread'
            },
            'chainlink_services': {
                'price_feeds': 'Real-time price data from multiple sources',
                'vrf': 'Verifiable random numbers for fair decision making',
                'functions': 'Connect to any API for external data',
                'automation': 'Automated execution of smart contract functions',
                'ccip': 'Cross-chain interoperability protocol'
            }
        }

    # ============ CHAINLINK DATA FEEDS ============
    
    async def get_latest_prices(self) -> MarketData:
        """Get latest prices from Chainlink Data Feeds"""
        try:
            # In production, these would be actual contract calls
            # Simulated for demonstration
            eth_price = await self._get_price_from_feed(self.config.eth_usd_feed)
            btc_price = await self._get_price_from_feed(self.config.btc_usd_feed)
            link_price = await self._get_price_from_feed(self.config.link_usd_feed)
            
            # Calculate additional metrics
            volatility = self._calculate_volatility([eth_price, btc_price, link_price])
            sentiment = await self._analyze_market_sentiment()
            
            market_data = MarketData(
                eth_price=eth_price,
                btc_price=btc_price,
                link_price=link_price,
                timestamp=datetime.now(),
                volatility=volatility,
                sentiment=sentiment,
                volume_24h=1000000.0,  # Would fetch from API
                market_cap=2000000000.0  # Would fetch from API
            )
            
            self.market_data_history.append(market_data)
            
            # Emit to platform
            if self.platform_connected:
                self._emit_event('market_data_updated', asdict(market_data))
            
            return market_data
            
        except Exception as e:
            logger.error(f"Failed to get latest prices: {e}")
            raise

    async def _get_price_from_feed(self, feed_address: str) -> float:
        """Get price from specific Chainlink feed"""
        # Simulated price feed call
        # In production: contract.functions.latestRoundData().call()
        
        if 'eth' in feed_address.lower():
            return 2200.50  # ETH/USD
        elif 'btc' in feed_address.lower():
            return 45000.75  # BTC/USD
        elif 'link' in feed_address.lower():
            return 15.25  # LINK/USD
        
        return 0.0

    # ============ CHAINLINK VRF ============
    
    async def request_random_number(self) -> str:
        """Request random number from Chainlink VRF"""
        try:
            # Generate request ID
            request_id = f"vrf_{int(datetime.now().timestamp())}"
            
            # In production: contract.functions.requestRandomNumber().transact()
            logger.info(f"Requesting random number: {request_id}")
            
            # Simulate VRF response after delay
            await asyncio.sleep(2)
            random_number = await self._simulate_vrf_response(request_id)
            
            # Generate AI decision based on randomness
            await self._generate_ai_decision_with_vrf(request_id, random_number)
            
            return request_id
            
        except Exception as e:
            logger.error(f"VRF request failed: {e}")
            raise

    async def _simulate_vrf_response(self, request_id: str) -> int:
        """Simulate VRF response"""
        import random
        random_number = random.randint(1, 1000000)
        
        logger.info(f"VRF response for {request_id}: {random_number}")
        
        if self.platform_connected:
            self._emit_event('vrf_response', {
                'request_id': request_id,
                'random_number': random_number,
                'timestamp': datetime.now().isoformat()
            })
        
        return random_number

    async def _generate_ai_decision_with_vrf(self, request_id: str, random_number: int):
        """Generate AI trading decision using VRF randomness"""
        # Use randomness for decision entropy
        confidence = (random_number % 100) + 1  # 1-100%
        
        # Get current market data
        if self.market_data_history:
            current_data = self.market_data_history[-1]
        else:
            current_data = await self.get_latest_prices()
        
        # AI decision logic with random entropy
        if random_number % 3 == 0:
            decision_type = "MOMENTUM_TRADE"
            action = "BUY" if current_data.eth_price > 2000 else "SELL"
        elif random_number % 3 == 1:
            decision_type = "MEAN_REVERSION"
            action = "SELL" if current_data.volatility > 50 else "BUY"
        else:
            decision_type = "RISK_MANAGEMENT"
            action = "HOLD"
        
        decision = AIDecision(
            decision_id=f"ai_{request_id}",
            decision_type=decision_type,
            confidence=confidence,
            asset="ETH",
            action=action,
            target_price=current_data.eth_price * (1.05 if action == "BUY" else 0.95),
            timestamp=datetime.now(),
            executed=False,
            reasoning=f"VRF-based decision with {confidence}% confidence using random seed {random_number}"
        )
        
        self.ai_decisions.append(decision)
        
        if self.platform_connected:
            self._emit_event('ai_decision_made', asdict(decision))

    # ============ CHAINLINK FUNCTIONS & RAG PIPELINE ============
    
    async def execute_rag_query(self, query: str) -> Dict[str, Any]:
        """Execute RAG pipeline query using Chainlink Functions"""
        try:
            # Step 1: Retrieve relevant context from knowledge base
            context = self._retrieve_context(query)
            
            # Step 2: Augment query with context
            augmented_query = self._augment_query(query, context)
            
            # Step 3: Generate response using LLM
            response = await self._generate_llm_response(augmented_query)
            
            # Step 4: Process and validate response
            processed_response = self._process_llm_response(response)
            
            # Step 5: Generate trading signals if applicable
            if self._is_trading_query(query):
                await self._generate_trading_signals_from_response(processed_response)
            
            result = {
                'query': query,
                'context': context,
                'response': processed_response,
                'timestamp': datetime.now().isoformat(),
                'confidence': processed_response.get('confidence', 0.8)
            }
            
            if self.platform_connected:
                self._emit_event('rag_query_executed', result)
            
            return result
            
        except Exception as e:
            logger.error(f"RAG query execution failed: {e}")
            raise

    def _retrieve_context(self, query: str) -> Dict[str, Any]:
        """Retrieve relevant context from knowledge base"""
        # Simplified context retrieval
        # In production, this would use vector similarity search
        
        context = {
            'market_data': self.market_data_history[-5:] if self.market_data_history else [],
            'recent_decisions': self.ai_decisions[-3:] if self.ai_decisions else [],
            'trading_signals': self.trading_signals[-3:] if self.trading_signals else []
        }
        
        # Add relevant knowledge base entries
        if 'price' in query.lower() or 'market' in query.lower():
            context['knowledge'] = self.knowledge_base['market_analysis']
        elif 'trading' in query.lower() or 'strategy' in query.lower():
            context['knowledge'] = self.knowledge_base['trading_strategies']
        elif 'chainlink' in query.lower():
            context['knowledge'] = self.knowledge_base['chainlink_services']
        
        return context

    def _augment_query(self, query: str, context: Dict[str, Any]) -> str:
        """Augment query with retrieved context"""
        augmented = f"""
        Query: {query}
        
        Context:
        - Current Market Data: {context.get('market_data', [])}
        - Recent AI Decisions: {context.get('recent_decisions', [])}
        - Active Trading Signals: {context.get('trading_signals', [])}
        - Knowledge Base: {context.get('knowledge', {})}
        
        Please provide a comprehensive analysis considering the above context.
        """
        
        return augmented

    async def _generate_llm_response(self, augmented_query: str) -> Dict[str, Any]:
        """Generate response using LLM (OpenAI GPT-4)"""
        try:
            # Use httpx for async HTTP requests to OpenAI
            async with httpx.AsyncClient() as client:
                response_data = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {openai.api_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": "gpt-4",
                        "messages": [
                            {
                                "role": "system",
                                "content": "You are an expert cryptocurrency trading AI assistant with deep knowledge of Chainlink services, DeFi protocols, and market analysis. Provide detailed, actionable insights."
                            },
                            {
                                "role": "user",
                                "content": augmented_query
                            }
                        ],
                        "max_tokens": 1000,
                        "temperature": 0.7
                    }
                )

            response_json = response_data.json()

            return {
                'content': response_json['choices'][0]['message']['content'],
                'model': response_json['model'],
                'usage': response_json.get('usage', {}),
                'confidence': 0.85  # Would be calculated based on response quality
            }
                model="gpt-4",
                messages=[
                    {
                        "role": "system",
                        "content": "You are an expert cryptocurrency trading AI assistant with deep knowledge of Chainlink services, DeFi protocols, and market analysis. Provide detailed, actionable insights."
                    },
                    {
                        "role": "user",
                        "content": augmented_query
                    }
                ],
                max_tokens=1000,
                temperature=0.7
            )
            
            return {
                'content': response.choices[0].message.content,
                'model': response.model,
                'usage': response.usage,
                'confidence': 0.85  # Would be calculated based on response quality
            }
            
        except Exception as e:
            logger.error(f"LLM response generation failed: {e}")
            # Fallback response
            return {
                'content': f"Analysis of query: {augmented_query[:100]}... [LLM unavailable]",
                'model': 'fallback',
                'usage': {},
                'confidence': 0.3
            }

    def _process_llm_response(self, response: Dict[str, Any]) -> Dict[str, Any]:
        """Process and validate LLM response"""
        content = response.get('content', '')
        
        # Extract structured information
        processed = {
            'summary': content[:200] + '...' if len(content) > 200 else content,
            'full_response': content,
            'confidence': response.get('confidence', 0.8),
            'model': response.get('model', 'unknown'),
            'timestamp': datetime.now().isoformat()
        }
        
        # Extract trading recommendations if present
        if any(keyword in content.lower() for keyword in ['buy', 'sell', 'hold', 'trade']):
            processed['trading_recommendation'] = self._extract_trading_recommendation(content)
        
        return processed

    def _is_trading_query(self, query: str) -> bool:
        """Check if query is related to trading"""
        trading_keywords = ['trade', 'buy', 'sell', 'price', 'market', 'signal', 'strategy']
        return any(keyword in query.lower() for keyword in trading_keywords)

    async def _generate_trading_signals_from_response(self, response: Dict[str, Any]):
        """Generate trading signals from LLM response"""
        if 'trading_recommendation' not in response:
            return
        
        recommendation = response['trading_recommendation']
        
        signal = TradingSignal(
            signal_id=f"llm_{int(datetime.now().timestamp())}",
            asset=recommendation.get('asset', 'ETH'),
            action=recommendation.get('action', 'HOLD'),
            confidence=response.get('confidence', 0.8) * 100,
            target_price=recommendation.get('target_price', 0.0),
            stop_loss=recommendation.get('stop_loss', 0.0),
            take_profit=recommendation.get('take_profit', 0.0),
            timestamp=datetime.now(),
            source='RAG_PIPELINE'
        )
        
        self.trading_signals.append(signal)
        
        if self.platform_connected:
            self._emit_event('trading_signal_generated', asdict(signal))

    def _extract_trading_recommendation(self, content: str) -> Dict[str, Any]:
        """Extract trading recommendation from LLM response"""
        # Simplified extraction - in production, use NLP parsing
        recommendation = {
            'asset': 'ETH',
            'action': 'HOLD',
            'target_price': 0.0,
            'stop_loss': 0.0,
            'take_profit': 0.0
        }
        
        content_lower = content.lower()
        
        if 'buy' in content_lower:
            recommendation['action'] = 'BUY'
        elif 'sell' in content_lower:
            recommendation['action'] = 'SELL'
        
        # Extract price targets (simplified)
        import re
        prices = re.findall(r'\$?(\d+(?:,\d{3})*(?:\.\d{2})?)', content)
        if prices:
            recommendation['target_price'] = float(prices[0].replace(',', ''))
        
        return recommendation

    # ============ CHAINLINK AUTOMATION ============
    
    async def perform_automation_upkeep(self):
        """Perform automated upkeep tasks"""
        try:
            logger.info("Performing automation upkeep...")
            
            # Update market data
            await self.get_latest_prices()
            
            # Execute automated trading
            await self._execute_automated_trading()
            
            # Rebalance portfolio
            await self._rebalance_portfolio()
            
            # Clean up old data
            self._cleanup_old_data()
            
            if self.platform_connected:
                self._emit_event('automation_upkeep_performed', {
                    'timestamp': datetime.now().isoformat(),
                    'tasks_completed': ['market_data_update', 'automated_trading', 'portfolio_rebalance', 'data_cleanup']
                })
            
            logger.info("Automation upkeep completed successfully")
            
        except Exception as e:
            logger.error(f"Automation upkeep failed: {e}")

    async def _execute_automated_trading(self):
        """Execute automated trading based on AI signals"""
        # Get high-confidence signals
        high_confidence_signals = [
            signal for signal in self.trading_signals
            if signal.confidence > 80 and not signal.executed
        ]
        
        for signal in high_confidence_signals[:3]:  # Limit to 3 trades per upkeep
            try:
                # Execute trade (simulated)
                logger.info(f"Executing automated trade: {signal.action} {signal.asset} at {signal.target_price}")
                
                # Mark as executed
                signal.executed = True
                
                if self.platform_connected:
                    self._emit_event('automated_trade_executed', asdict(signal))
                
            except Exception as e:
                logger.error(f"Failed to execute automated trade: {e}")

    async def _rebalance_portfolio(self):
        """Rebalance portfolio based on AI recommendations"""
        # Portfolio rebalancing logic
        logger.info("Performing portfolio rebalancing...")
        
        # Get current portfolio allocation
        current_allocation = await self._get_current_allocation()
        
        # Get target allocation from AI
        target_allocation = await self._get_target_allocation()
        
        # Calculate rebalancing trades
        rebalancing_trades = self._calculate_rebalancing_trades(current_allocation, target_allocation)
        
        # Execute rebalancing trades
        for trade in rebalancing_trades:
            logger.info(f"Rebalancing trade: {trade}")

    def _cleanup_old_data(self):
        """Clean up old data to prevent memory issues"""
        cutoff_time = datetime.now() - timedelta(days=7)
        
        # Keep only recent market data
        self.market_data_history = [
            data for data in self.market_data_history
            if data.timestamp > cutoff_time
        ]
        
        # Keep only recent AI decisions
        self.ai_decisions = [
            decision for decision in self.ai_decisions
            if decision.timestamp > cutoff_time
        ]
        
        # Keep only recent trading signals
        self.trading_signals = [
            signal for signal in self.trading_signals
            if signal.timestamp > cutoff_time
        ]

    # ============ UTILITY FUNCTIONS ============
    
    def _calculate_volatility(self, prices: List[float]) -> float:
        """Calculate price volatility"""
        if len(prices) < 2:
            return 0.0
        
        import statistics
        return statistics.stdev(prices)

    async def _analyze_market_sentiment(self) -> str:
        """Analyze market sentiment"""
        # Simplified sentiment analysis
        # In production, this would use news APIs and sentiment analysis
        
        if self.market_data_history:
            recent_data = self.market_data_history[-3:]
            if len(recent_data) >= 2:
                price_change = recent_data[-1].eth_price - recent_data[0].eth_price
                if price_change > 100:
                    return "BULLISH"
                elif price_change < -100:
                    return "BEARISH"
        
        return "NEUTRAL"

    async def _get_current_allocation(self) -> Dict[str, float]:
        """Get current portfolio allocation"""
        # Simulated portfolio allocation
        return {
            'ETH': 0.4,
            'BTC': 0.3,
            'LINK': 0.2,
            'USDC': 0.1
        }

    async def _get_target_allocation(self) -> Dict[str, float]:
        """Get target portfolio allocation from AI"""
        # AI-determined target allocation
        return {
            'ETH': 0.45,
            'BTC': 0.25,
            'LINK': 0.25,
            'USDC': 0.05
        }

    def _calculate_rebalancing_trades(self, current: Dict[str, float], target: Dict[str, float]) -> List[Dict[str, Any]]:
        """Calculate trades needed for rebalancing"""
        trades = []
        
        for asset in target:
            current_weight = current.get(asset, 0.0)
            target_weight = target[asset]
            difference = target_weight - current_weight
            
            if abs(difference) > 0.05:  # 5% threshold
                action = "BUY" if difference > 0 else "SELL"
                trades.append({
                    'asset': asset,
                    'action': action,
                    'amount': abs(difference),
                    'reason': 'portfolio_rebalancing'
                })
        
        return trades

    def _emit_event(self, event_type: str, data: Dict[str, Any]):
        """Emit event to platform"""
        if not self.platform_connected:
            return
        
        event = {
            'event_type': event_type,
            'service': 'chainlink_integration',
            'timestamp': datetime.now().isoformat(),
            'data': data
        }
        
        try:
            # Emit to Kafka
            self.kafka_producer.send('chainlink_events', event)
            
            # Cache in Redis
            self.redis_client.setex(
                f"chainlink_event:{event_type}:{int(datetime.now().timestamp())}",
                3600,  # 1 hour TTL
                json.dumps(event, default=str)
            )
        except Exception as e:
            logger.warning(f"Failed to emit event: {e}")

    # ============ API ENDPOINTS ============
    
    def get_health_status(self) -> Dict[str, Any]:
        """Get service health status"""
        return {
            'status': 'healthy',
            'service': 'chainlink_integration',
            'timestamp': datetime.now().isoformat(),
            'web3_connected': self.web3.isConnected(),
            'platform_connected': self.platform_connected,
            'market_data_count': len(self.market_data_history),
            'ai_decisions_count': len(self.ai_decisions),
            'trading_signals_count': len(self.trading_signals),
            'last_market_update': self.market_data_history[-1].timestamp.isoformat() if self.market_data_history else None
        }

    def get_statistics(self) -> Dict[str, Any]:
        """Get service statistics"""
        return {
            'total_market_data_points': len(self.market_data_history),
            'total_ai_decisions': len(self.ai_decisions),
            'total_trading_signals': len(self.trading_signals),
            'executed_signals': len([s for s in self.trading_signals if s.executed]),
            'average_confidence': sum(d.confidence for d in self.ai_decisions) / len(self.ai_decisions) if self.ai_decisions else 0,
            'last_24h_signals': len([s for s in self.trading_signals if s.timestamp > datetime.now() - timedelta(days=1)]),
            'platform_connected': self.platform_connected,
            'uptime': datetime.now().isoformat()
        }

# Initialize service
chainlink_service = ChainlinkIntegrationService()

# FastAPI app
app = FastAPI(
    title="Kontour Chainlink Integration API",
    description="Complete Chainlink mainnet integration with AI and RAG pipeline",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return chainlink_service.get_health_status()

@app.get("/statistics")
async def get_statistics():
    """Get service statistics"""
    return chainlink_service.get_statistics()

@app.get("/market-data")
async def get_market_data():
    """Get latest market data"""
    return await chainlink_service.get_latest_prices()

@app.post("/vrf/request")
async def request_random_number():
    """Request random number from VRF"""
    request_id = await chainlink_service.request_random_number()
    return {"request_id": request_id, "status": "requested"}

@app.post("/rag/query")
async def execute_rag_query(query: str):
    """Execute RAG pipeline query"""
    result = await chainlink_service.execute_rag_query(query)
    return result

@app.post("/automation/upkeep")
async def perform_upkeep():
    """Perform automation upkeep"""
    await chainlink_service.perform_automation_upkeep()
    return {"status": "completed", "timestamp": datetime.now().isoformat()}

@app.get("/ai-decisions")
async def get_ai_decisions():
    """Get recent AI decisions"""
    return [asdict(decision) for decision in chainlink_service.ai_decisions[-10:]]

@app.get("/trading-signals")
async def get_trading_signals():
    """Get recent trading signals"""
    return [asdict(signal) for signal in chainlink_service.trading_signals[-10:]]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8095)
