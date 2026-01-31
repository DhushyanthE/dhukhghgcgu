#!/usr/bin/env python3
"""
🎯 Advanced Trading Accuracy Monitor
Real-time accuracy tracking, performance optimization, and model improvement system
"""

import asyncio
import json
import logging
import time
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Tuple
from dataclasses import dataclass, asdict
from enum import Enum
import aiohttp
import sqlite3
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Trading Accuracy Monitor",
    description="Advanced accuracy tracking and performance optimization system",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@dataclass
class AccuracyMetric:
    metric_id: str
    timestamp: datetime
    signal_id: str
    predicted_direction: str
    actual_direction: str
    predicted_price: float
    actual_price: float
    confidence: float
    strategy: str
    ai_model: str
    execution_time_ms: float
    profit_loss: float
    is_correct: bool
    accuracy_score: float

@dataclass
class ModelPerformance:
    model_name: str
    total_predictions: int
    correct_predictions: int
    accuracy_rate: float
    avg_confidence: float
    avg_profit: float
    avg_loss: float
    profit_factor: float
    sharpe_ratio: float
    max_drawdown: float
    win_streak: int
    loss_streak: int
    last_updated: datetime

@dataclass
class StrategyPerformance:
    strategy_name: str
    total_signals: int
    successful_signals: int
    accuracy_rate: float
    avg_return: float
    volatility: float
    risk_adjusted_return: float
    max_consecutive_wins: int
    max_consecutive_losses: int
    last_performance_update: datetime

class AccuracyMonitor:
    """Advanced accuracy monitoring and optimization system"""
    
    def __init__(self):
        self.db_path = "accuracy_monitor.db"
        self.init_database()
        self.performance_cache = {}
        self.real_time_metrics = {}
        self.optimization_suggestions = []
        
    def init_database(self):
        """Initialize SQLite database for accuracy tracking"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Create accuracy metrics table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS accuracy_metrics (
                metric_id TEXT PRIMARY KEY,
                timestamp TEXT,
                signal_id TEXT,
                predicted_direction TEXT,
                actual_direction TEXT,
                predicted_price REAL,
                actual_price REAL,
                confidence REAL,
                strategy TEXT,
                ai_model TEXT,
                execution_time_ms REAL,
                profit_loss REAL,
                is_correct INTEGER,
                accuracy_score REAL
            )
        ''')
        
        # Create model performance table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS model_performance (
                model_name TEXT PRIMARY KEY,
                total_predictions INTEGER,
                correct_predictions INTEGER,
                accuracy_rate REAL,
                avg_confidence REAL,
                avg_profit REAL,
                avg_loss REAL,
                profit_factor REAL,
                sharpe_ratio REAL,
                max_drawdown REAL,
                win_streak INTEGER,
                loss_streak INTEGER,
                last_updated TEXT
            )
        ''')
        
        # Create strategy performance table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS strategy_performance (
                strategy_name TEXT PRIMARY KEY,
                total_signals INTEGER,
                successful_signals INTEGER,
                accuracy_rate REAL,
                avg_return REAL,
                volatility REAL,
                risk_adjusted_return REAL,
                max_consecutive_wins INTEGER,
                max_consecutive_losses INTEGER,
                last_performance_update TEXT
            )
        ''')
        
        conn.commit()
        conn.close()
        logger.info("📊 Accuracy Monitor database initialized")
    
    async def record_prediction(self, signal_data: Dict[str, Any]) -> str:
        """Record a new prediction for accuracy tracking"""
        try:
            metric_id = f"metric_{int(time.time() * 1000)}"
            
            # Store prediction in database
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO accuracy_metrics 
                (metric_id, timestamp, signal_id, predicted_direction, predicted_price, 
                 confidence, strategy, ai_model, execution_time_ms)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                metric_id,
                datetime.now().isoformat(),
                signal_data.get('signal_id'),
                signal_data.get('side'),
                signal_data.get('price_target'),
                signal_data.get('confidence'),
                signal_data.get('strategy'),
                signal_data.get('ai_model_used'),
                signal_data.get('execution_time_ms', 0)
            ))
            
            conn.commit()
            conn.close()
            
            logger.info(f"📝 Recorded prediction: {metric_id}")
            return metric_id
            
        except Exception as e:
            logger.error(f"Error recording prediction: {e}")
            return ""
    
    async def update_prediction_outcome(self, metric_id: str, actual_data: Dict[str, Any]):
        """Update prediction with actual outcome for accuracy calculation"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Get original prediction
            cursor.execute('SELECT * FROM accuracy_metrics WHERE metric_id = ?', (metric_id,))
            row = cursor.fetchone()
            
            if not row:
                logger.warning(f"Prediction not found: {metric_id}")
                return
            
            # Calculate accuracy metrics
            predicted_price = row[5]  # predicted_price column
            actual_price = actual_data.get('actual_price', predicted_price)
            predicted_direction = row[3]  # predicted_direction column
            
            # Determine actual direction
            price_change = (actual_price - predicted_price) / predicted_price
            actual_direction = 'buy' if price_change > 0 else 'sell'
            
            # Calculate if prediction was correct
            is_correct = predicted_direction == actual_direction
            
            # Calculate profit/loss
            profit_loss = actual_data.get('profit_loss', 0)
            
            # Calculate accuracy score (weighted by confidence and profit)
            confidence = row[7]  # confidence column
            accuracy_score = confidence if is_correct else (1 - confidence)
            
            # Update database
            cursor.execute('''
                UPDATE accuracy_metrics 
                SET actual_direction = ?, actual_price = ?, profit_loss = ?, 
                    is_correct = ?, accuracy_score = ?
                WHERE metric_id = ?
            ''', (
                actual_direction,
                actual_price,
                profit_loss,
                1 if is_correct else 0,
                accuracy_score,
                metric_id
            ))
            
            conn.commit()
            conn.close()
            
            # Update model and strategy performance
            await self.update_model_performance(row[9])  # ai_model column
            await self.update_strategy_performance(row[8])  # strategy column
            
            logger.info(f"✅ Updated prediction outcome: {metric_id} - Correct: {is_correct}")
            
        except Exception as e:
            logger.error(f"Error updating prediction outcome: {e}")
    
    async def update_model_performance(self, model_name: str):
        """Update performance metrics for a specific AI model"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Get all predictions for this model
            cursor.execute('''
                SELECT is_correct, confidence, profit_loss, accuracy_score
                FROM accuracy_metrics 
                WHERE ai_model = ? AND actual_direction IS NOT NULL
            ''', (model_name,))
            
            rows = cursor.fetchall()
            
            if not rows:
                return
            
            # Calculate performance metrics
            total_predictions = len(rows)
            correct_predictions = sum(1 for row in rows if row[0] == 1)
            accuracy_rate = correct_predictions / total_predictions
            avg_confidence = np.mean([row[1] for row in rows])
            
            profits = [row[2] for row in rows if row[2] > 0]
            losses = [row[2] for row in rows if row[2] < 0]
            
            avg_profit = np.mean(profits) if profits else 0
            avg_loss = np.mean(losses) if losses else 0
            profit_factor = abs(avg_profit / avg_loss) if avg_loss != 0 else 0
            
            # Calculate Sharpe ratio (simplified)
            returns = [row[2] for row in rows]
            sharpe_ratio = np.mean(returns) / np.std(returns) if np.std(returns) > 0 else 0
            
            # Calculate max drawdown
            cumulative_returns = np.cumsum(returns)
            running_max = np.maximum.accumulate(cumulative_returns)
            drawdowns = (cumulative_returns - running_max) / running_max
            max_drawdown = np.min(drawdowns) if len(drawdowns) > 0 else 0
            
            # Calculate win/loss streaks
            correct_sequence = [row[0] for row in rows]
            win_streak = self.calculate_max_streak(correct_sequence, 1)
            loss_streak = self.calculate_max_streak(correct_sequence, 0)
            
            # Update or insert model performance
            cursor.execute('''
                INSERT OR REPLACE INTO model_performance 
                (model_name, total_predictions, correct_predictions, accuracy_rate,
                 avg_confidence, avg_profit, avg_loss, profit_factor, sharpe_ratio,
                 max_drawdown, win_streak, loss_streak, last_updated)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                model_name, total_predictions, correct_predictions, accuracy_rate,
                avg_confidence, avg_profit, avg_loss, profit_factor, sharpe_ratio,
                max_drawdown, win_streak, loss_streak, datetime.now().isoformat()
            ))
            
            conn.commit()
            conn.close()
            
            # Cache performance data
            self.performance_cache[model_name] = {
                'accuracy_rate': accuracy_rate,
                'total_predictions': total_predictions,
                'profit_factor': profit_factor,
                'sharpe_ratio': sharpe_ratio
            }
            
            logger.info(f"📊 Updated model performance: {model_name} - Accuracy: {accuracy_rate:.3f}")
            
        except Exception as e:
            logger.error(f"Error updating model performance: {e}")
    
    async def update_strategy_performance(self, strategy_name: str):
        """Update performance metrics for a specific trading strategy"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Get all signals for this strategy
            cursor.execute('''
                SELECT is_correct, profit_loss
                FROM accuracy_metrics 
                WHERE strategy = ? AND actual_direction IS NOT NULL
            ''', (strategy_name,))
            
            rows = cursor.fetchall()
            
            if not rows:
                return
            
            # Calculate strategy performance metrics
            total_signals = len(rows)
            successful_signals = sum(1 for row in rows if row[0] == 1)
            accuracy_rate = successful_signals / total_signals
            
            returns = [row[1] for row in rows]
            avg_return = np.mean(returns)
            volatility = np.std(returns)
            risk_adjusted_return = avg_return / volatility if volatility > 0 else 0
            
            # Calculate consecutive wins/losses
            correct_sequence = [row[0] for row in rows]
            max_consecutive_wins = self.calculate_max_streak(correct_sequence, 1)
            max_consecutive_losses = self.calculate_max_streak(correct_sequence, 0)
            
            # Update or insert strategy performance
            cursor.execute('''
                INSERT OR REPLACE INTO strategy_performance 
                (strategy_name, total_signals, successful_signals, accuracy_rate,
                 avg_return, volatility, risk_adjusted_return, max_consecutive_wins,
                 max_consecutive_losses, last_performance_update)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                strategy_name, total_signals, successful_signals, accuracy_rate,
                avg_return, volatility, risk_adjusted_return, max_consecutive_wins,
                max_consecutive_losses, datetime.now().isoformat()
            ))
            
            conn.commit()
            conn.close()
            
            logger.info(f"📈 Updated strategy performance: {strategy_name} - Accuracy: {accuracy_rate:.3f}")
            
        except Exception as e:
            logger.error(f"Error updating strategy performance: {e}")
    
    def calculate_max_streak(self, sequence: List[int], target_value: int) -> int:
        """Calculate maximum consecutive streak of target value"""
        max_streak = 0
        current_streak = 0
        
        for value in sequence:
            if value == target_value:
                current_streak += 1
                max_streak = max(max_streak, current_streak)
            else:
                current_streak = 0
        
        return max_streak
    
    async def get_model_rankings(self) -> List[Dict[str, Any]]:
        """Get AI models ranked by performance"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute('''
                SELECT model_name, accuracy_rate, total_predictions, profit_factor, sharpe_ratio
                FROM model_performance 
                ORDER BY accuracy_rate DESC, profit_factor DESC
            ''')
            
            rows = cursor.fetchall()
            conn.close()
            
            rankings = []
            for i, row in enumerate(rows):
                rankings.append({
                    'rank': i + 1,
                    'model_name': row[0],
                    'accuracy_rate': row[1],
                    'total_predictions': row[2],
                    'profit_factor': row[3],
                    'sharpe_ratio': row[4],
                    'performance_score': row[1] * row[3] * (1 + row[4])  # Combined score
                })
            
            return rankings
            
        except Exception as e:
            logger.error(f"Error getting model rankings: {e}")
            return []
    
    async def get_strategy_rankings(self) -> List[Dict[str, Any]]:
        """Get trading strategies ranked by performance"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute('''
                SELECT strategy_name, accuracy_rate, total_signals, avg_return, risk_adjusted_return
                FROM strategy_performance 
                ORDER BY accuracy_rate DESC, risk_adjusted_return DESC
            ''')
            
            rows = cursor.fetchall()
            conn.close()
            
            rankings = []
            for i, row in enumerate(rows):
                rankings.append({
                    'rank': i + 1,
                    'strategy_name': row[0],
                    'accuracy_rate': row[1],
                    'total_signals': row[2],
                    'avg_return': row[3],
                    'risk_adjusted_return': row[4],
                    'performance_score': row[1] * (1 + row[4])  # Combined score
                })
            
            return rankings
            
        except Exception as e:
            logger.error(f"Error getting strategy rankings: {e}")
            return []
    
    async def generate_optimization_suggestions(self) -> List[Dict[str, Any]]:
        """Generate suggestions for improving trading accuracy"""
        suggestions = []
        
        try:
            # Get model performance data
            model_rankings = await self.get_model_rankings()
            strategy_rankings = await self.get_strategy_rankings()
            
            # Analyze model performance
            if model_rankings:
                best_model = model_rankings[0]
                worst_model = model_rankings[-1] if len(model_rankings) > 1 else None
                
                if best_model['accuracy_rate'] > 0.7:
                    suggestions.append({
                        'type': 'model_optimization',
                        'priority': 'high',
                        'suggestion': f"Focus on {best_model['model_name']} model - showing {best_model['accuracy_rate']:.1%} accuracy",
                        'action': 'increase_allocation',
                        'target': best_model['model_name']
                    })
                
                if worst_model and worst_model['accuracy_rate'] < 0.5:
                    suggestions.append({
                        'type': 'model_optimization',
                        'priority': 'medium',
                        'suggestion': f"Consider retraining {worst_model['model_name']} model - accuracy below 50%",
                        'action': 'retrain_model',
                        'target': worst_model['model_name']
                    })
            
            # Analyze strategy performance
            if strategy_rankings:
                best_strategy = strategy_rankings[0]
                
                if best_strategy['accuracy_rate'] > 0.65:
                    suggestions.append({
                        'type': 'strategy_optimization',
                        'priority': 'high',
                        'suggestion': f"Increase allocation to {best_strategy['strategy_name']} strategy",
                        'action': 'increase_allocation',
                        'target': best_strategy['strategy_name']
                    })
            
            # General optimization suggestions
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Check recent performance trend
            cursor.execute('''
                SELECT AVG(accuracy_score) as avg_accuracy
                FROM accuracy_metrics 
                WHERE timestamp > datetime('now', '-24 hours')
                AND actual_direction IS NOT NULL
            ''')
            
            recent_accuracy = cursor.fetchone()[0]
            
            if recent_accuracy and recent_accuracy < 0.6:
                suggestions.append({
                    'type': 'general_optimization',
                    'priority': 'high',
                    'suggestion': "Recent accuracy below 60% - consider reducing position sizes",
                    'action': 'reduce_risk',
                    'target': 'risk_management'
                })
            
            conn.close()
            
            self.optimization_suggestions = suggestions
            return suggestions
            
        except Exception as e:
            logger.error(f"Error generating optimization suggestions: {e}")
            return []
    
    async def get_real_time_accuracy(self) -> Dict[str, Any]:
        """Get real-time accuracy metrics"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Get overall accuracy for last 24 hours
            cursor.execute('''
                SELECT 
                    COUNT(*) as total,
                    SUM(is_correct) as correct,
                    AVG(confidence) as avg_confidence,
                    AVG(profit_loss) as avg_pnl
                FROM accuracy_metrics 
                WHERE timestamp > datetime('now', '-24 hours')
                AND actual_direction IS NOT NULL
            ''')
            
            row = cursor.fetchone()
            
            if row and row[0] > 0:
                accuracy_24h = row[1] / row[0]
                avg_confidence = row[2] or 0
                avg_pnl = row[3] or 0
            else:
                accuracy_24h = 0
                avg_confidence = 0
                avg_pnl = 0
            
            # Get accuracy by model for last 24 hours
            cursor.execute('''
                SELECT 
                    ai_model,
                    COUNT(*) as total,
                    SUM(is_correct) as correct
                FROM accuracy_metrics 
                WHERE timestamp > datetime('now', '-24 hours')
                AND actual_direction IS NOT NULL
                GROUP BY ai_model
            ''')
            
            model_accuracy = {}
            for row in cursor.fetchall():
                model_accuracy[row[0]] = row[2] / row[1] if row[1] > 0 else 0
            
            conn.close()
            
            return {
                'accuracy_24h': accuracy_24h,
                'avg_confidence_24h': avg_confidence,
                'avg_pnl_24h': avg_pnl,
                'model_accuracy_24h': model_accuracy,
                'last_updated': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error getting real-time accuracy: {e}")
            return {}

# Initialize accuracy monitor
accuracy_monitor = AccuracyMonitor()

# API Endpoints
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "accuracy-monitor",
        "timestamp": datetime.now().isoformat()
    }

@app.post("/record-prediction")
async def record_prediction(signal_data: dict):
    """Record a new prediction for tracking"""
    metric_id = await accuracy_monitor.record_prediction(signal_data)
    return {"metric_id": metric_id, "status": "recorded"}

@app.post("/update-outcome/{metric_id}")
async def update_prediction_outcome(metric_id: str, outcome_data: dict):
    """Update prediction with actual outcome"""
    await accuracy_monitor.update_prediction_outcome(metric_id, outcome_data)
    return {"metric_id": metric_id, "status": "updated"}

@app.get("/model-rankings")
async def get_model_rankings():
    """Get AI models ranked by performance"""
    rankings = await accuracy_monitor.get_model_rankings()
    return {"rankings": rankings}

@app.get("/strategy-rankings")
async def get_strategy_rankings():
    """Get trading strategies ranked by performance"""
    rankings = await accuracy_monitor.get_strategy_rankings()
    return {"rankings": rankings}

@app.get("/optimization-suggestions")
async def get_optimization_suggestions():
    """Get optimization suggestions for improving accuracy"""
    suggestions = await accuracy_monitor.generate_optimization_suggestions()
    return {"suggestions": suggestions}

@app.get("/real-time-accuracy")
async def get_real_time_accuracy():
    """Get real-time accuracy metrics"""
    metrics = await accuracy_monitor.get_real_time_accuracy()
    return metrics

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8091)
