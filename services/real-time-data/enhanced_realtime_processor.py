import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Callable
import aioredis
import json
from dataclasses import dataclass, asdict
from enum import Enum
import numpy as np
import pandas as pd
from kafka import KafkaProducer, KafkaConsumer
from kafka.errors import KafkaError
import websockets
import aiohttp
import yfinance as yf
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from collections import defaultdict, deque
import statistics
import ta
from textblob import TextBlob
import requests
from concurrent.futures import ThreadPoolExecutor
import hashlib
import time
import asyncpg
from sqlalchemy import create_engine, text
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
import ccxt
import tweepy
from newsapi import NewsApiClient
import feedparser

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DataSourceType(Enum):
    MARKET_DATA = "market_data"
    NEWS_FEED = "news_feed"
    SOCIAL_MEDIA = "social_media"
    BLOCKCHAIN_EVENTS = "blockchain_events"
    TRADING_SIGNALS = "trading_signals"
    ECONOMIC_INDICATORS = "economic_indicators"
    SENTIMENT_DATA = "sentiment_data"
    TECHNICAL_INDICATORS = "technical_indicators"

class ProcessingPipeline(Enum):
    REAL_TIME = "real_time"
    BATCH = "batch"
    STREAMING = "streaming"
    EVENT_DRIVEN = "event_driven"

@dataclass
class DataPoint:
    source: DataSourceType
    symbol: str
    timestamp: datetime
    data: Dict[str, Any]
    metadata: Dict[str, Any]
    processed: bool = False

@dataclass
class ProcessingResult:
    pipeline: ProcessingPipeline
    input_data: DataPoint
    output_data: Dict[str, Any]
    processing_time: float
    success: bool
    error_message: Optional[str] = None

class EnhancedRealTimeDataProcessor:
    def __init__(self):
        self.app = FastAPI(title="Enhanced Real-Time Data Processor", version="2.0.0")
        self.redis_client = None
        self.db_engine = None
        self.executor = ThreadPoolExecutor(max_workers=20)
        
        # Data sources
        self.data_sources = {}
        self.active_subscriptions = set()
        self.websocket_connections = set()
        
        # Processing pipelines
        self.pipelines = {
            ProcessingPipeline.REAL_TIME: self.real_time_pipeline,
            ProcessingPipeline.BATCH: self.batch_pipeline,
            ProcessingPipeline.STREAMING: self.streaming_pipeline,
            ProcessingPipeline.EVENT_DRIVEN: self.event_driven_pipeline
        }
        
        # Data buffers
        self.data_buffers = {
            source_type: deque(maxlen=10000) for source_type in DataSourceType
        }
        
        # Processing metrics
        self.metrics = {
            'total_processed': 0,
            'successful_processed': 0,
            'failed_processed': 0,
            'average_processing_time': 0.0,
            'data_points_per_second': 0.0,
            'active_sources': 0,
            'buffer_sizes': {}
        }
        
        # Kafka configuration
        self.kafka_config = {
            'bootstrap_servers': ['localhost:9092'],
            'value_serializer': lambda x: json.dumps(x, default=str).encode('utf-8'),
            'value_deserializer': lambda m: json.loads(m.decode('utf-8'))
        }
        
        # External API clients
        self.exchange_clients = {}
        self.news_client = None
        self.twitter_client = None
        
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
        """Initialize the real-time data processor"""
        try:
            # Connect to Redis
            self.redis_client = await aioredis.from_url(
                "redis://localhost:6379",
                encoding="utf-8",
                decode_responses=True
            )
            
            # Connect to database
            self.db_engine = create_async_engine(
                "postgresql+asyncpg://postgres:kontour2024@localhost:5432/kontour_db"
            )
            
            # Initialize external API clients
            await self.initialize_api_clients()
            
            # Start data ingestion tasks
            asyncio.create_task(self.start_market_data_ingestion())
            asyncio.create_task(self.start_news_ingestion())
            asyncio.create_task(self.start_social_media_ingestion())
            asyncio.create_task(self.start_blockchain_monitoring())
            
            # Start processing tasks
            asyncio.create_task(self.process_data_streams())
            asyncio.create_task(self.calculate_technical_indicators())
            asyncio.create_task(self.sentiment_analysis_pipeline())
            
            # Start monitoring tasks
            asyncio.create_task(self.monitor_performance())
            asyncio.create_task(self.cleanup_old_data())
            
            logger.info("Enhanced Real-Time Data Processor initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize data processor: {e}")
            raise

    async def initialize_api_clients(self):
        """Initialize external API clients"""
        try:
            # Initialize cryptocurrency exchange clients
            self.exchange_clients = {
                'binance': ccxt.binance({
                    'apiKey': os.getenv('BINANCE_API_KEY'),
                    'secret': os.getenv('BINANCE_SECRET'),
                    'sandbox': False,
                    'enableRateLimit': True,
                }),
                'coinbase': ccxt.coinbasepro({
                    'apiKey': os.getenv('COINBASE_API_KEY'),
                    'secret': os.getenv('COINBASE_SECRET'),
                    'passphrase': os.getenv('COINBASE_PASSPHRASE'),
                    'sandbox': False,
                    'enableRateLimit': True,
                }),
                'kraken': ccxt.kraken({
                    'apiKey': os.getenv('KRAKEN_API_KEY'),
                    'secret': os.getenv('KRAKEN_SECRET'),
                    'enableRateLimit': True,
                })
            }
            
            # Initialize news API client
            if os.getenv('NEWS_API_KEY'):
                self.news_client = NewsApiClient(api_key=os.getenv('NEWS_API_KEY'))
            
            # Initialize Twitter API client
            if os.getenv('TWITTER_BEARER_TOKEN'):
                self.twitter_client = tweepy.Client(
                    bearer_token=os.getenv('TWITTER_BEARER_TOKEN')
                )
            
            logger.info("API clients initialized successfully")
            
        except Exception as e:
            logger.error(f"Error initializing API clients: {e}")

    async def start_market_data_ingestion(self):
        """Start real-time market data ingestion"""
        while True:
            try:
                # Major cryptocurrency symbols
                symbols = ['BTC/USDT', 'ETH/USDT', 'ADA/USDT', 'SOL/USDT', 'DOT/USDT']
                
                for symbol in symbols:
                    for exchange_name, exchange in self.exchange_clients.items():
                        try:
                            # Get ticker data
                            ticker = await asyncio.get_event_loop().run_in_executor(
                                self.executor,
                                exchange.fetch_ticker,
                                symbol
                            )
                            
                            # Create data point
                            data_point = DataPoint(
                                source=DataSourceType.MARKET_DATA,
                                symbol=symbol,
                                timestamp=datetime.now(),
                                data={
                                    'exchange': exchange_name,
                                    'price': ticker['last'],
                                    'volume': ticker['baseVolume'],
                                    'high': ticker['high'],
                                    'low': ticker['low'],
                                    'open': ticker['open'],
                                    'close': ticker['close'],
                                    'change': ticker['change'],
                                    'percentage': ticker['percentage'],
                                    'bid': ticker['bid'],
                                    'ask': ticker['ask'],
                                    'spread': ticker['ask'] - ticker['bid'] if ticker['ask'] and ticker['bid'] else 0
                                },
                                metadata={
                                    'exchange': exchange_name,
                                    'data_type': 'ticker',
                                    'ingestion_time': datetime.now().isoformat()
                                }
                            )
                            
                            # Add to buffer
                            self.data_buffers[DataSourceType.MARKET_DATA].append(data_point)
                            
                            # Publish to Kafka
                            await self.publish_to_kafka('market-data', data_point)
                            
                            # Store in Redis for real-time access
                            await self.store_real_time_data(data_point)
                            
                        except Exception as e:
                            logger.error(f"Error fetching data from {exchange_name} for {symbol}: {e}")
                
                await asyncio.sleep(1)  # 1 second interval
                
            except Exception as e:
                logger.error(f"Error in market data ingestion: {e}")
                await asyncio.sleep(5)

    async def start_news_ingestion(self):
        """Start news data ingestion"""
        while True:
            try:
                if self.news_client:
                    # Get cryptocurrency news
                    news = self.news_client.get_everything(
                        q='cryptocurrency OR bitcoin OR ethereum OR blockchain',
                        language='en',
                        sort_by='publishedAt',
                        page_size=20
                    )
                    
                    for article in news['articles']:
                        # Perform sentiment analysis
                        sentiment = TextBlob(article['title'] + ' ' + (article['description'] or '')).sentiment
                        
                        data_point = DataPoint(
                            source=DataSourceType.NEWS_FEED,
                            symbol='CRYPTO',
                            timestamp=datetime.now(),
                            data={
                                'title': article['title'],
                                'description': article['description'],
                                'url': article['url'],
                                'source': article['source']['name'],
                                'published_at': article['publishedAt'],
                                'sentiment_polarity': sentiment.polarity,
                                'sentiment_subjectivity': sentiment.subjectivity
                            },
                            metadata={
                                'data_type': 'news_article',
                                'language': 'en',
                                'ingestion_time': datetime.now().isoformat()
                            }
                        )
                        
                        self.data_buffers[DataSourceType.NEWS_FEED].append(data_point)
                        await self.publish_to_kafka('news-feed', data_point)
                
                # RSS feeds
                rss_feeds = [
                    'https://cointelegraph.com/rss',
                    'https://coindesk.com/arc/outboundfeeds/rss/',
                    'https://decrypt.co/feed'
                ]
                
                for feed_url in rss_feeds:
                    try:
                        feed = feedparser.parse(feed_url)
                        for entry in feed.entries[:5]:  # Latest 5 entries
                            sentiment = TextBlob(entry.title + ' ' + entry.summary).sentiment
                            
                            data_point = DataPoint(
                                source=DataSourceType.NEWS_FEED,
                                symbol='CRYPTO',
                                timestamp=datetime.now(),
                                data={
                                    'title': entry.title,
                                    'description': entry.summary,
                                    'url': entry.link,
                                    'source': feed.feed.title,
                                    'published_at': entry.published,
                                    'sentiment_polarity': sentiment.polarity,
                                    'sentiment_subjectivity': sentiment.subjectivity
                                },
                                metadata={
                                    'data_type': 'rss_article',
                                    'feed_url': feed_url,
                                    'ingestion_time': datetime.now().isoformat()
                                }
                            )
                            
                            self.data_buffers[DataSourceType.NEWS_FEED].append(data_point)
                            await self.publish_to_kafka('news-feed', data_point)
                            
                    except Exception as e:
                        logger.error(f"Error parsing RSS feed {feed_url}: {e}")
                
                await asyncio.sleep(300)  # 5 minutes interval
                
            except Exception as e:
                logger.error(f"Error in news ingestion: {e}")
                await asyncio.sleep(300)

    async def start_social_media_ingestion(self):
        """Start social media data ingestion"""
        while True:
            try:
                if self.twitter_client:
                    # Search for cryptocurrency tweets
                    tweets = self.twitter_client.search_recent_tweets(
                        query='cryptocurrency OR bitcoin OR ethereum -is:retweet',
                        max_results=50,
                        tweet_fields=['created_at', 'public_metrics', 'context_annotations']
                    )
                    
                    if tweets.data:
                        for tweet in tweets.data:
                            # Perform sentiment analysis
                            sentiment = TextBlob(tweet.text).sentiment
                            
                            data_point = DataPoint(
                                source=DataSourceType.SOCIAL_MEDIA,
                                symbol='CRYPTO',
                                timestamp=datetime.now(),
                                data={
                                    'text': tweet.text,
                                    'created_at': tweet.created_at.isoformat(),
                                    'retweet_count': tweet.public_metrics['retweet_count'],
                                    'like_count': tweet.public_metrics['like_count'],
                                    'reply_count': tweet.public_metrics['reply_count'],
                                    'quote_count': tweet.public_metrics['quote_count'],
                                    'sentiment_polarity': sentiment.polarity,
                                    'sentiment_subjectivity': sentiment.subjectivity
                                },
                                metadata={
                                    'platform': 'twitter',
                                    'tweet_id': tweet.id,
                                    'data_type': 'social_post',
                                    'ingestion_time': datetime.now().isoformat()
                                }
                            )
                            
                            self.data_buffers[DataSourceType.SOCIAL_MEDIA].append(data_point)
                            await self.publish_to_kafka('social-media', data_point)
                
                await asyncio.sleep(60)  # 1 minute interval
                
            except Exception as e:
                logger.error(f"Error in social media ingestion: {e}")
                await asyncio.sleep(60)

    async def start_blockchain_monitoring(self):
        """Start blockchain event monitoring"""
        while True:
            try:
                # Monitor blockchain events (simplified)
                # In production, this would connect to blockchain nodes
                
                # Simulate blockchain events
                events = [
                    {
                        'type': 'large_transaction',
                        'amount': np.random.uniform(100, 10000),
                        'from_address': '0x' + hashlib.md5(str(np.random.random()).encode()).hexdigest(),
                        'to_address': '0x' + hashlib.md5(str(np.random.random()).encode()).hexdigest(),
                        'tx_hash': '0x' + hashlib.sha256(str(np.random.random()).encode()).hexdigest(),
                        'block_number': np.random.randint(1000000, 2000000),
                        'gas_used': np.random.randint(21000, 500000),
                        'gas_price': np.random.uniform(10, 100)
                    }
                ]
                
                for event in events:
                    data_point = DataPoint(
                        source=DataSourceType.BLOCKCHAIN_EVENTS,
                        symbol='ETH',
                        timestamp=datetime.now(),
                        data=event,
                        metadata={
                            'blockchain': 'ethereum',
                            'event_type': event['type'],
                            'ingestion_time': datetime.now().isoformat()
                        }
                    )
                    
                    self.data_buffers[DataSourceType.BLOCKCHAIN_EVENTS].append(data_point)
                    await self.publish_to_kafka('blockchain-events', data_point)
                
                await asyncio.sleep(10)  # 10 seconds interval
                
            except Exception as e:
                logger.error(f"Error in blockchain monitoring: {e}")
                await asyncio.sleep(10)

    async def process_data_streams(self):
        """Process incoming data streams"""
        while True:
            try:
                # Process data from all buffers
                for source_type, buffer in self.data_buffers.items():
                    if buffer:
                        # Process up to 100 data points at a time
                        batch_size = min(100, len(buffer))
                        batch = [buffer.popleft() for _ in range(batch_size)]
                        
                        # Process batch
                        for data_point in batch:
                            await self.process_data_point(data_point)
                
                await asyncio.sleep(0.1)  # 100ms interval
                
            except Exception as e:
                logger.error(f"Error processing data streams: {e}")
                await asyncio.sleep(1)

    async def process_data_point(self, data_point: DataPoint):
        """Process individual data point"""
        try:
            start_time = time.time()
            
            # Determine processing pipeline
            pipeline = self.determine_pipeline(data_point)
            
            # Process data point
            result = await self.pipelines[pipeline](data_point)
            
            processing_time = time.time() - start_time
            
            # Update metrics
            self.metrics['total_processed'] += 1
            if result.success:
                self.metrics['successful_processed'] += 1
            else:
                self.metrics['failed_processed'] += 1
            
            # Update average processing time
            self.metrics['average_processing_time'] = (
                (self.metrics['average_processing_time'] * (self.metrics['total_processed'] - 1) + processing_time) /
                self.metrics['total_processed']
            )
            
            # Store processed result
            await self.store_processed_result(result)
            
            # Broadcast to WebSocket clients
            await self.broadcast_to_websockets(result)
            
        except Exception as e:
            logger.error(f"Error processing data point: {e}")
            self.metrics['failed_processed'] += 1

    def determine_pipeline(self, data_point: DataPoint) -> ProcessingPipeline:
        """Determine which processing pipeline to use"""
        if data_point.source == DataSourceType.MARKET_DATA:
            return ProcessingPipeline.REAL_TIME
        elif data_point.source == DataSourceType.NEWS_FEED:
            return ProcessingPipeline.BATCH
        elif data_point.source == DataSourceType.SOCIAL_MEDIA:
            return ProcessingPipeline.STREAMING
        elif data_point.source == DataSourceType.BLOCKCHAIN_EVENTS:
            return ProcessingPipeline.EVENT_DRIVEN
        else:
            return ProcessingPipeline.REAL_TIME

    async def real_time_pipeline(self, data_point: DataPoint) -> ProcessingResult:
        """Real-time processing pipeline"""
        try:
            # Real-time processing for market data
            processed_data = {
                'original': asdict(data_point),
                'processed_at': datetime.now().isoformat(),
                'pipeline': 'real_time'
            }
            
            if data_point.source == DataSourceType.MARKET_DATA:
                # Calculate additional metrics
                price = data_point.data.get('price', 0)
                volume = data_point.data.get('volume', 0)
                
                processed_data.update({
                    'price_usd': price,
                    'volume_24h': volume,
                    'market_cap_estimate': price * 21000000,  # Simplified
                    'volatility_indicator': abs(data_point.data.get('change', 0)) / price if price > 0 else 0,
                    'liquidity_score': min(volume / 1000000, 1.0),  # Normalized liquidity score
                    'trend_indicator': 'bullish' if data_point.data.get('change', 0) > 0 else 'bearish'
                })
            
            return ProcessingResult(
                pipeline=ProcessingPipeline.REAL_TIME,
                input_data=data_point,
                output_data=processed_data,
                processing_time=0.001,  # Very fast processing
                success=True
            )
            
        except Exception as e:
            return ProcessingResult(
                pipeline=ProcessingPipeline.REAL_TIME,
                input_data=data_point,
                output_data={},
                processing_time=0.001,
                success=False,
                error_message=str(e)
            )

    async def batch_pipeline(self, data_point: DataPoint) -> ProcessingResult:
        """Batch processing pipeline"""
        try:
            # Batch processing for news and analysis
            processed_data = {
                'original': asdict(data_point),
                'processed_at': datetime.now().isoformat(),
                'pipeline': 'batch'
            }
            
            if data_point.source == DataSourceType.NEWS_FEED:
                # Enhanced sentiment analysis
                sentiment_score = data_point.data.get('sentiment_polarity', 0)
                
                processed_data.update({
                    'sentiment_category': self.categorize_sentiment(sentiment_score),
                    'market_impact_score': abs(sentiment_score) * 0.5,  # Simplified impact score
                    'relevance_score': self.calculate_relevance(data_point.data.get('title', '')),
                    'urgency_level': self.assess_urgency(data_point.data),
                    'keywords': self.extract_keywords(data_point.data.get('title', '') + ' ' + data_point.data.get('description', ''))
                })
            
            return ProcessingResult(
                pipeline=ProcessingPipeline.BATCH,
                input_data=data_point,
                output_data=processed_data,
                processing_time=0.01,
                success=True
            )
            
        except Exception as e:
            return ProcessingResult(
                pipeline=ProcessingPipeline.BATCH,
                input_data=data_point,
                output_data={},
                processing_time=0.01,
                success=False,
                error_message=str(e)
            )

    async def streaming_pipeline(self, data_point: DataPoint) -> ProcessingResult:
        """Streaming processing pipeline"""
        try:
            # Streaming processing for social media
            processed_data = {
                'original': asdict(data_point),
                'processed_at': datetime.now().isoformat(),
                'pipeline': 'streaming'
            }
            
            if data_point.source == DataSourceType.SOCIAL_MEDIA:
                # Social media metrics
                engagement = (
                    data_point.data.get('like_count', 0) +
                    data_point.data.get('retweet_count', 0) +
                    data_point.data.get('reply_count', 0)
                )
                
                processed_data.update({
                    'engagement_score': engagement,
                    'viral_potential': min(engagement / 1000, 1.0),  # Normalized viral score
                    'sentiment_category': self.categorize_sentiment(data_point.data.get('sentiment_polarity', 0)),
                    'influence_score': self.calculate_influence_score(data_point.data),
                    'trending_keywords': self.extract_trending_keywords(data_point.data.get('text', ''))
                })
            
            return ProcessingResult(
                pipeline=ProcessingPipeline.STREAMING,
                input_data=data_point,
                output_data=processed_data,
                processing_time=0.005,
                success=True
            )
            
        except Exception as e:
            return ProcessingResult(
                pipeline=ProcessingPipeline.STREAMING,
                input_data=data_point,
                output_data={},
                processing_time=0.005,
                success=False,
                error_message=str(e)
            )

    async def event_driven_pipeline(self, data_point: DataPoint) -> ProcessingResult:
        """Event-driven processing pipeline"""
        try:
            # Event-driven processing for blockchain events
            processed_data = {
                'original': asdict(data_point),
                'processed_at': datetime.now().isoformat(),
                'pipeline': 'event_driven'
            }
            
            if data_point.source == DataSourceType.BLOCKCHAIN_EVENTS:
                # Blockchain event analysis
                amount = data_point.data.get('amount', 0)
                gas_used = data_point.data.get('gas_used', 0)
                
                processed_data.update({
                    'transaction_size_category': self.categorize_transaction_size(amount),
                    'gas_efficiency_score': self.calculate_gas_efficiency(gas_used, amount),
                    'network_congestion_indicator': gas_used / 21000,  # Simplified congestion metric
                    'whale_activity': amount > 1000,  # Large transaction indicator
                    'priority_level': self.assess_transaction_priority(data_point.data)
                })
            
            return ProcessingResult(
                pipeline=ProcessingPipeline.EVENT_DRIVEN,
                input_data=data_point,
                output_data=processed_data,
                processing_time=0.002,
                success=True
            )
            
        except Exception as e:
            return ProcessingResult(
                pipeline=ProcessingPipeline.EVENT_DRIVEN,
                input_data=data_point,
                output_data={},
                processing_time=0.002,
                success=False,
                error_message=str(e)
            )

    def categorize_sentiment(self, sentiment_score: float) -> str:
        """Categorize sentiment score"""
        if sentiment_score > 0.1:
            return 'positive'
        elif sentiment_score < -0.1:
            return 'negative'
        else:
            return 'neutral'

    def calculate_relevance(self, text: str) -> float:
        """Calculate relevance score for text"""
        crypto_keywords = ['bitcoin', 'ethereum', 'cryptocurrency', 'blockchain', 'defi', 'nft', 'trading']
        text_lower = text.lower()
        relevance = sum(1 for keyword in crypto_keywords if keyword in text_lower)
        return min(relevance / len(crypto_keywords), 1.0)

    def assess_urgency(self, data: Dict[str, Any]) -> str:
        """Assess urgency level of news"""
        urgent_keywords = ['crash', 'surge', 'breaking', 'alert', 'emergency', 'hack', 'exploit']
        text = (data.get('title', '') + ' ' + data.get('description', '')).lower()
        
        if any(keyword in text for keyword in urgent_keywords):
            return 'high'
        elif abs(data.get('sentiment_polarity', 0)) > 0.5:
            return 'medium'
        else:
            return 'low'

    def extract_keywords(self, text: str) -> List[str]:
        """Extract keywords from text"""
        # Simplified keyword extraction
        words = text.lower().split()
        crypto_keywords = ['bitcoin', 'ethereum', 'cryptocurrency', 'blockchain', 'defi', 'nft', 'trading', 'price', 'market']
        return [word for word in words if word in crypto_keywords]

    def calculate_influence_score(self, data: Dict[str, Any]) -> float:
        """Calculate influence score for social media post"""
        engagement = (
            data.get('like_count', 0) +
            data.get('retweet_count', 0) * 2 +  # Retweets have more weight
            data.get('reply_count', 0)
        )
        return min(engagement / 10000, 1.0)  # Normalized to 0-1

    def extract_trending_keywords(self, text: str) -> List[str]:
        """Extract trending keywords from social media text"""
        # Extract hashtags and mentions
        words = text.split()
        trending = []
        for word in words:
            if word.startswith('#') or word.startswith('@'):
                trending.append(word)
        return trending[:5]  # Top 5 trending items

    def categorize_transaction_size(self, amount: float) -> str:
        """Categorize blockchain transaction size"""
        if amount > 10000:
            return 'whale'
        elif amount > 1000:
            return 'large'
        elif amount > 100:
            return 'medium'
        else:
            return 'small'

    def calculate_gas_efficiency(self, gas_used: int, amount: float) -> float:
        """Calculate gas efficiency score"""
        if amount == 0:
            return 0.0
        efficiency = amount / (gas_used / 21000)  # Normalized efficiency
        return min(efficiency / 1000, 1.0)

    def assess_transaction_priority(self, data: Dict[str, Any]) -> str:
        """Assess transaction priority level"""
        amount = data.get('amount', 0)
        gas_price = data.get('gas_price', 0)
        
        if amount > 10000 or gas_price > 50:
            return 'high'
        elif amount > 1000 or gas_price > 20:
            return 'medium'
        else:
            return 'low'

    async def calculate_technical_indicators(self):
        """Calculate technical indicators for market data"""
        while True:
            try:
                # Get recent market data for major symbols
                symbols = ['BTC/USDT', 'ETH/USDT', 'ADA/USDT']
                
                for symbol in symbols:
                    # Get historical data from buffer
                    market_data = [
                        dp for dp in self.data_buffers[DataSourceType.MARKET_DATA]
                        if dp.symbol == symbol
                    ]
                    
                    if len(market_data) >= 20:  # Need at least 20 data points
                        # Convert to DataFrame
                        df_data = []
                        for dp in market_data[-100:]:  # Last 100 data points
                            df_data.append({
                                'timestamp': dp.timestamp,
                                'open': dp.data.get('open', 0),
                                'high': dp.data.get('high', 0),
                                'low': dp.data.get('low', 0),
                                'close': dp.data.get('close', 0),
                                'volume': dp.data.get('volume', 0)
                            })
                        
                        df = pd.DataFrame(df_data)
                        df.set_index('timestamp', inplace=True)
                        
                        # Calculate technical indicators
                        indicators = {
                            'sma_20': ta.trend.sma_indicator(df['close'], window=20).iloc[-1],
                            'ema_12': ta.trend.ema_indicator(df['close'], window=12).iloc[-1],
                            'rsi': ta.momentum.rsi(df['close'], window=14).iloc[-1],
                            'macd': ta.trend.MACD(df['close']).macd().iloc[-1],
                            'bb_upper': ta.volatility.BollingerBands(df['close']).bollinger_hband().iloc[-1],
                            'bb_lower': ta.volatility.BollingerBands(df['close']).bollinger_lband().iloc[-1],
                            'volume_sma': ta.volume.volume_sma(df['close'], df['volume']).iloc[-1]
                        }
                        
                        # Create technical indicator data point
                        tech_data_point = DataPoint(
                            source=DataSourceType.TECHNICAL_INDICATORS,
                            symbol=symbol,
                            timestamp=datetime.now(),
                            data=indicators,
                            metadata={
                                'calculation_method': 'ta_lib',
                                'data_points_used': len(df),
                                'ingestion_time': datetime.now().isoformat()
                            }
                        )
                        
                        # Store and publish
                        await self.store_real_time_data(tech_data_point)
                        await self.publish_to_kafka('technical-indicators', tech_data_point)
                
                await asyncio.sleep(30)  # Calculate every 30 seconds
                
            except Exception as e:
                logger.error(f"Error calculating technical indicators: {e}")
                await asyncio.sleep(30)

    async def sentiment_analysis_pipeline(self):
        """Advanced sentiment analysis pipeline"""
        while True:
            try:
                # Aggregate sentiment from news and social media
                news_sentiment = []
                social_sentiment = []
                
                # Collect recent sentiment data
                for dp in list(self.data_buffers[DataSourceType.NEWS_FEED])[-50:]:
                    if 'sentiment_polarity' in dp.data:
                        news_sentiment.append(dp.data['sentiment_polarity'])
                
                for dp in list(self.data_buffers[DataSourceType.SOCIAL_MEDIA])[-100:]:
                    if 'sentiment_polarity' in dp.data:
                        social_sentiment.append(dp.data['sentiment_polarity'])
                
                # Calculate aggregate sentiment
                if news_sentiment or social_sentiment:
                    all_sentiment = news_sentiment + social_sentiment
                    
                    sentiment_data = {
                        'overall_sentiment': statistics.mean(all_sentiment),
                        'sentiment_volatility': statistics.stdev(all_sentiment) if len(all_sentiment) > 1 else 0,
                        'news_sentiment': statistics.mean(news_sentiment) if news_sentiment else 0,
                        'social_sentiment': statistics.mean(social_sentiment) if social_sentiment else 0,
                        'sentiment_trend': self.calculate_sentiment_trend(all_sentiment),
                        'confidence_score': len(all_sentiment) / 150,  # Confidence based on sample size
                        'data_points': len(all_sentiment)
                    }
                    
                    # Create sentiment data point
                    sentiment_dp = DataPoint(
                        source=DataSourceType.SENTIMENT_DATA,
                        symbol='CRYPTO',
                        timestamp=datetime.now(),
                        data=sentiment_data,
                        metadata={
                            'analysis_type': 'aggregate_sentiment',
                            'news_sources': len(news_sentiment),
                            'social_sources': len(social_sentiment),
                            'ingestion_time': datetime.now().isoformat()
                        }
                    )
                    
                    # Store and publish
                    await self.store_real_time_data(sentiment_dp)
                    await self.publish_to_kafka('sentiment-analysis', sentiment_dp)
                
                await asyncio.sleep(60)  # Calculate every minute
                
            except Exception as e:
                logger.error(f"Error in sentiment analysis pipeline: {e}")
                await asyncio.sleep(60)

    def calculate_sentiment_trend(self, sentiment_scores: List[float]) -> str:
        """Calculate sentiment trend"""
        if len(sentiment_scores) < 10:
            return 'insufficient_data'
        
        recent = sentiment_scores[-10:]
        older = sentiment_scores[-20:-10] if len(sentiment_scores) >= 20 else sentiment_scores[:-10]
        
        if not older:
            return 'insufficient_data'
        
        recent_avg = statistics.mean(recent)
        older_avg = statistics.mean(older)
        
        if recent_avg > older_avg + 0.1:
            return 'improving'
        elif recent_avg < older_avg - 0.1:
            return 'declining'
        else:
            return 'stable'

    async def publish_to_kafka(self, topic: str, data_point: DataPoint):
        """Publish data point to Kafka"""
        try:
            producer = KafkaProducer(**self.kafka_config)
            producer.send(topic, asdict(data_point))
            producer.flush()
        except Exception as e:
            logger.error(f"Error publishing to Kafka: {e}")

    async def store_real_time_data(self, data_point: DataPoint):
        """Store data point in Redis for real-time access"""
        try:
            key = f"realtime:{data_point.source.value}:{data_point.symbol}"
            await self.redis_client.setex(
                key,
                300,  # 5 minutes TTL
                json.dumps(asdict(data_point), default=str)
            )
        except Exception as e:
            logger.error(f"Error storing real-time data: {e}")

    async def store_processed_result(self, result: ProcessingResult):
        """Store processed result"""
        try:
            # Store in Redis
            key = f"processed:{result.pipeline.value}:{int(time.time())}"
            await self.redis_client.setex(
                key,
                3600,  # 1 hour TTL
                json.dumps(asdict(result), default=str)
            )
            
            # Store in database (simplified)
            # In production, this would use proper database schema
            
        except Exception as e:
            logger.error(f"Error storing processed result: {e}")

    async def broadcast_to_websockets(self, result: ProcessingResult):
        """Broadcast processed result to WebSocket clients"""
        try:
            if self.websocket_connections:
                message = json.dumps(asdict(result), default=str)
                disconnected = set()
                
                for websocket in self.websocket_connections:
                    try:
                        await websocket.send_text(message)
                    except:
                        disconnected.add(websocket)
                
                # Remove disconnected clients
                self.websocket_connections -= disconnected
                
        except Exception as e:
            logger.error(f"Error broadcasting to WebSockets: {e}")

    async def monitor_performance(self):
        """Monitor system performance"""
        while True:
            try:
                # Update buffer sizes
                self.metrics['buffer_sizes'] = {
                    source.value: len(buffer) for source, buffer in self.data_buffers.items()
                }
                
                # Calculate data points per second
                current_time = time.time()
                if hasattr(self, '_last_metric_time'):
                    time_diff = current_time - self._last_metric_time
                    if time_diff > 0:
                        processed_diff = self.metrics['total_processed'] - getattr(self, '_last_processed_count', 0)
                        self.metrics['data_points_per_second'] = processed_diff / time_diff
                
                self._last_metric_time = current_time
                self._last_processed_count = self.metrics['total_processed']
                
                # Store metrics
                await self.redis_client.setex(
                    'realtime_processor_metrics',
                    60,  # 1 minute TTL
                    json.dumps(self.metrics, default=str)
                )
                
                await asyncio.sleep(10)  # Update every 10 seconds
                
            except Exception as e:
                logger.error(f"Error monitoring performance: {e}")
                await asyncio.sleep(10)

    async def cleanup_old_data(self):
        """Clean up old data from buffers"""
        while True:
            try:
                current_time = datetime.now()
                cutoff_time = current_time - timedelta(hours=1)
                
                # Clean up old data points from buffers
                for buffer in self.data_buffers.values():
                    # Remove data points older than 1 hour
                    while buffer and buffer[0].timestamp < cutoff_time:
                        buffer.popleft()
                
                await asyncio.sleep(300)  # Clean up every 5 minutes
                
            except Exception as e:
                logger.error(f"Error cleaning up old data: {e}")
                await asyncio.sleep(300)

    def setup_routes(self):
        """Setup FastAPI routes"""
        
        @self.app.get("/health")
        async def health_check():
            return {
                "status": "healthy",
                "timestamp": datetime.now().isoformat(),
                "metrics": self.metrics
            }
        
        @self.app.get("/metrics")
        async def get_metrics():
            return self.metrics
        
        @self.app.get("/data/{source_type}")
        async def get_real_time_data(source_type: str, symbol: str = None):
            try:
                if symbol:
                    key = f"realtime:{source_type}:{symbol}"
                    data = await self.redis_client.get(key)
                    if data:
                        return json.loads(data)
                    else:
                        raise HTTPException(status_code=404, detail="Data not found")
                else:
                    # Get all data for source type
                    pattern = f"realtime:{source_type}:*"
                    keys = await self.redis_client.keys(pattern)
                    data = {}
                    for key in keys:
                        value = await self.redis_client.get(key)
                        if value:
                            data[key] = json.loads(value)
                    return data
            except Exception as e:
                raise HTTPException(status_code=500, detail=str(e))
        
        @self.app.websocket("/ws")
        async def websocket_endpoint(websocket: WebSocket):
            await websocket.accept()
            self.websocket_connections.add(websocket)
            try:
                while True:
                    # Keep connection alive
                    await websocket.receive_text()
            except WebSocketDisconnect:
                self.websocket_connections.discard(websocket)
        
        @self.app.post("/data/inject")
        async def inject_data(data: dict):
            try:
                # Allow manual data injection for testing
                source_type = DataSourceType(data.get('source_type'))
                data_point = DataPoint(
                    source=source_type,
                    symbol=data.get('symbol', 'TEST'),
                    timestamp=datetime.now(),
                    data=data.get('data', {}),
                    metadata=data.get('metadata', {})
                )
                
                self.data_buffers[source_type].append(data_point)
                return {"success": True, "message": "Data injected successfully"}
            except Exception as e:
                raise HTTPException(status_code=500, detail=str(e))

# Initialize the service
enhanced_realtime_processor = EnhancedRealTimeDataProcessor()

if __name__ == "__main__":
    asyncio.run(enhanced_realtime_processor.initialize())
    uvicorn.run(
        enhanced_realtime_processor.app,
        host="0.0.0.0",
        port=8094,
        log_level="info"
    )
