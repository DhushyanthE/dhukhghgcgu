"""
AI Agent Service for Kontour Coin Enhanced System
Autonomous AI agents for trading, analysis, and system optimization
"""

import asyncio
import json
import logging
import time
import uuid
from typing import Dict, Any, List, Optional, Union
from dataclasses import dataclass, asdict
from enum import Enum
from fastapi import FastAPI, HTTPException, BackgroundTasks, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import random
from datetime import datetime, timedelta

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AI Agent Service", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Enums
class AgentType(str, Enum):
    TRADING = "trading"
    ANALYSIS = "analysis"
    OPTIMIZATION = "optimization"
    SECURITY = "security"
    PORTFOLIO = "portfolio"
    MARKET_MAKER = "market_maker"
    ARBITRAGE = "arbitrage"
    RISK_MANAGEMENT = "risk_management"

class AgentStatus(str, Enum):
    IDLE = "idle"
    ACTIVE = "active"
    LEARNING = "learning"
    EXECUTING = "executing"
    PAUSED = "paused"
    ERROR = "error"

class TaskPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

# Data Classes
@dataclass
class AgentMemory:
    short_term: Dict[str, Any]
    long_term: Dict[str, Any]
    experiences: List[Dict[str, Any]]
    learned_patterns: List[Dict[str, Any]]

@dataclass
class AgentDecision:
    action: str
    confidence: float
    reasoning: str
    expected_outcome: Dict[str, Any]
    risk_assessment: Dict[str, Any]
    timestamp: float

@dataclass
class MarketData:
    symbol: str
    price: float
    volume: float
    change_24h: float
    volatility: float
    timestamp: float

# Pydantic Models
class AgentCreateRequest(BaseModel):
    name: str
    agent_type: AgentType
    config: Dict[str, Any] = {}
    initial_capital: float = 10000.0

class TaskRequest(BaseModel):
    agent_id: str
    task_type: str
    parameters: Dict[str, Any] = {}
    priority: TaskPriority = TaskPriority.MEDIUM

class AgentUpdateRequest(BaseModel):
    config: Dict[str, Any] = {}
    status: Optional[AgentStatus] = None

# AI Agent Base Class
class AIAgent:
    def __init__(self, agent_id: str, name: str, agent_type: AgentType, config: Dict[str, Any]):
        self.agent_id = agent_id
        self.name = name
        self.agent_type = agent_type
        self.config = config
        self.status = AgentStatus.IDLE
        self.created_at = time.time()
        self.last_activity = time.time()
        
        # AI Components
        self.memory = AgentMemory(
            short_term={},
            long_term={},
            experiences=[],
            learned_patterns=[]
        )
        
        # Performance Metrics
        self.performance_metrics = {
            "total_decisions": 0,
            "successful_decisions": 0,
            "accuracy": 0.0,
            "profit_loss": 0.0,
            "risk_score": 0.5,
            "learning_rate": 0.01
        }
        
        # Task Queue
        self.task_queue = []
        self.current_task = None
        
        # Neural Network Simulation
        self.neural_weights = np.random.randn(10, 10) * 0.1
        self.bias = np.random.randn(10) * 0.1
        
    async def think(self, input_data: Dict[str, Any]) -> AgentDecision:
        """AI thinking process - analyze input and make decisions"""
        try:
            # Update memory with new information
            self.memory.short_term.update(input_data)
            
            # Neural network processing simulation
            features = self._extract_features(input_data)
            neural_output = self._neural_process(features)
            
            # Decision making based on agent type
            decision = await self._make_decision(neural_output, input_data)
            
            # Learn from the decision
            await self._learn_from_decision(decision, input_data)
            
            # Update metrics
            self.performance_metrics["total_decisions"] += 1
            self.last_activity = time.time()
            
            return decision
            
        except Exception as e:
            logger.error(f"Error in agent thinking process: {e}")
            return AgentDecision(
                action="error",
                confidence=0.0,
                reasoning=f"Error in thinking process: {str(e)}",
                expected_outcome={},
                risk_assessment={"risk_level": "high"},
                timestamp=time.time()
            )
    
    def _extract_features(self, data: Dict[str, Any]) -> np.ndarray:
        """Extract numerical features from input data"""
        features = []
        
        # Extract market features
        if "market_data" in data:
            market = data["market_data"]
            features.extend([
                market.get("price", 0),
                market.get("volume", 0),
                market.get("change_24h", 0),
                market.get("volatility", 0)
            ])
        
        # Extract portfolio features
        if "portfolio" in data:
            portfolio = data["portfolio"]
            features.extend([
                portfolio.get("total_value", 0),
                portfolio.get("cash_balance", 0),
                portfolio.get("profit_loss", 0)
            ])
        
        # Pad or truncate to fixed size
        while len(features) < 10:
            features.append(0.0)
        
        return np.array(features[:10])
    
    def _neural_process(self, features: np.ndarray) -> np.ndarray:
        """Simulate neural network processing"""
        # Simple feedforward network simulation
        hidden = np.tanh(np.dot(features, self.neural_weights) + self.bias)
        output = np.tanh(np.dot(hidden, self.neural_weights.T))
        return output
    
    async def _make_decision(self, neural_output: np.ndarray, input_data: Dict[str, Any]) -> AgentDecision:
        """Make decision based on neural output and agent type"""
        confidence = float(np.mean(np.abs(neural_output)))
        
        if self.agent_type == AgentType.TRADING:
            return await self._trading_decision(neural_output, input_data, confidence)
        elif self.agent_type == AgentType.ANALYSIS:
            return await self._analysis_decision(neural_output, input_data, confidence)
        elif self.agent_type == AgentType.OPTIMIZATION:
            return await self._optimization_decision(neural_output, input_data, confidence)
        elif self.agent_type == AgentType.SECURITY:
            return await self._security_decision(neural_output, input_data, confidence)
        else:
            return await self._generic_decision(neural_output, input_data, confidence)
    
    async def _trading_decision(self, neural_output: np.ndarray, input_data: Dict[str, Any], confidence: float) -> AgentDecision:
        """Make trading decisions"""
        signal = np.mean(neural_output)
        
        if signal > 0.3:
            action = "buy"
            reasoning = f"Strong buy signal detected (signal: {signal:.3f})"
        elif signal < -0.3:
            action = "sell"
            reasoning = f"Strong sell signal detected (signal: {signal:.3f})"
        else:
            action = "hold"
            reasoning = f"Neutral signal, holding position (signal: {signal:.3f})"
        
        return AgentDecision(
            action=action,
            confidence=confidence,
            reasoning=reasoning,
            expected_outcome={
                "profit_probability": confidence,
                "expected_return": signal * 0.1,
                "time_horizon": "1h"
            },
            risk_assessment={
                "risk_level": "medium" if abs(signal) < 0.5 else "high",
                "max_loss": abs(signal) * 0.05,
                "volatility_risk": confidence
            },
            timestamp=time.time()
        )
    
    async def _analysis_decision(self, neural_output: np.ndarray, input_data: Dict[str, Any], confidence: float) -> AgentDecision:
        """Make analysis decisions"""
        trend_strength = np.std(neural_output)
        trend_direction = np.mean(neural_output)
        
        if trend_direction > 0.2:
            trend = "bullish"
        elif trend_direction < -0.2:
            trend = "bearish"
        else:
            trend = "sideways"
        
        return AgentDecision(
            action="analyze",
            confidence=confidence,
            reasoning=f"Market analysis: {trend} trend with strength {trend_strength:.3f}",
            expected_outcome={
                "trend": trend,
                "strength": trend_strength,
                "support_level": trend_direction - trend_strength,
                "resistance_level": trend_direction + trend_strength
            },
            risk_assessment={
                "risk_level": "low",
                "uncertainty": 1 - confidence
            },
            timestamp=time.time()
        )
    
    async def _optimization_decision(self, neural_output: np.ndarray, input_data: Dict[str, Any], confidence: float) -> AgentDecision:
        """Make optimization decisions"""
        efficiency_score = np.mean(np.abs(neural_output))
        optimization_areas = []
        
        if neural_output[0] > 0.3:
            optimization_areas.append("portfolio_allocation")
        if neural_output[1] > 0.3:
            optimization_areas.append("risk_management")
        if neural_output[2] > 0.3:
            optimization_areas.append("execution_speed")
        
        return AgentDecision(
            action="optimize",
            confidence=confidence,
            reasoning=f"System optimization needed in: {', '.join(optimization_areas)}",
            expected_outcome={
                "efficiency_improvement": efficiency_score * 0.1,
                "optimization_areas": optimization_areas,
                "estimated_benefit": efficiency_score * 1000
            },
            risk_assessment={
                "risk_level": "low",
                "implementation_risk": 0.1
            },
            timestamp=time.time()
        )
    
    async def _security_decision(self, neural_output: np.ndarray, input_data: Dict[str, Any], confidence: float) -> AgentDecision:
        """Make security decisions"""
        threat_level = np.max(np.abs(neural_output))
        
        if threat_level > 0.7:
            action = "alert"
            threat_status = "high"
        elif threat_level > 0.4:
            action = "monitor"
            threat_status = "medium"
        else:
            action = "normal"
            threat_status = "low"
        
        return AgentDecision(
            action=action,
            confidence=confidence,
            reasoning=f"Security assessment: {threat_status} threat level detected",
            expected_outcome={
                "threat_level": threat_status,
                "recommended_action": action,
                "security_score": 1 - threat_level
            },
            risk_assessment={
                "risk_level": threat_status,
                "threat_probability": threat_level
            },
            timestamp=time.time()
        )
    
    async def _generic_decision(self, neural_output: np.ndarray, input_data: Dict[str, Any], confidence: float) -> AgentDecision:
        """Make generic decisions"""
        return AgentDecision(
            action="process",
            confidence=confidence,
            reasoning="Generic processing completed",
            expected_outcome={"status": "processed"},
            risk_assessment={"risk_level": "low"},
            timestamp=time.time()
        )
    
    async def _learn_from_decision(self, decision: AgentDecision, input_data: Dict[str, Any]):
        """Learn from decision outcomes"""
        # Store experience
        experience = {
            "input_data": input_data,
            "decision": asdict(decision),
            "timestamp": time.time()
        }
        
        self.memory.experiences.append(experience)
        
        # Keep only recent experiences
        if len(self.memory.experiences) > 1000:
            self.memory.experiences = self.memory.experiences[-1000:]
        
        # Update neural weights (simple learning)
        if len(self.memory.experiences) > 10:
            learning_rate = self.performance_metrics["learning_rate"]
            adjustment = np.random.randn(*self.neural_weights.shape) * learning_rate
            self.neural_weights += adjustment
    
    async def execute_task(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """Execute a specific task"""
        try:
            self.status = AgentStatus.EXECUTING
            self.current_task = task
            
            task_type = task.get("task_type", "generic")
            parameters = task.get("parameters", {})
            
            # Simulate task execution
            await asyncio.sleep(random.uniform(0.5, 2.0))
            
            # Generate task result based on type
            if task_type == "market_analysis":
                result = await self._execute_market_analysis(parameters)
            elif task_type == "portfolio_optimization":
                result = await self._execute_portfolio_optimization(parameters)
            elif task_type == "risk_assessment":
                result = await self._execute_risk_assessment(parameters)
            else:
                result = {"status": "completed", "message": f"Task {task_type} executed"}
            
            self.status = AgentStatus.ACTIVE
            self.current_task = None
            
            return result
            
        except Exception as e:
            self.status = AgentStatus.ERROR
            logger.error(f"Error executing task: {e}")
            return {"status": "error", "error": str(e)}
    
    async def _execute_market_analysis(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """Execute market analysis task"""
        symbols = parameters.get("symbols", ["BTC", "ETH", "SOL"])
        
        analysis_results = {}
        for symbol in symbols:
            # Simulate market analysis
            price_trend = random.choice(["bullish", "bearish", "sideways"])
            confidence = random.uniform(0.6, 0.95)
            
            analysis_results[symbol] = {
                "trend": price_trend,
                "confidence": confidence,
                "support_level": random.uniform(0.95, 0.98),
                "resistance_level": random.uniform(1.02, 1.05),
                "volume_analysis": "normal",
                "recommendation": "buy" if price_trend == "bullish" else "sell" if price_trend == "bearish" else "hold"
            }
        
        return {
            "status": "completed",
            "analysis": analysis_results,
            "timestamp": time.time()
        }
    
    async def _execute_portfolio_optimization(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """Execute portfolio optimization task"""
        current_allocation = parameters.get("current_allocation", {})
        risk_tolerance = parameters.get("risk_tolerance", "medium")
        
        # Simulate optimization
        optimized_allocation = {}
        total_weight = 0
        
        for asset in ["BTC", "ETH", "SOL", "USDC"]:
            if risk_tolerance == "high":
                weight = random.uniform(0.1, 0.4)
            elif risk_tolerance == "low":
                weight = random.uniform(0.05, 0.25)
            else:
                weight = random.uniform(0.1, 0.3)
            
            optimized_allocation[asset] = weight
            total_weight += weight
        
        # Normalize weights
        for asset in optimized_allocation:
            optimized_allocation[asset] /= total_weight
        
        return {
            "status": "completed",
            "optimized_allocation": optimized_allocation,
            "expected_return": random.uniform(0.08, 0.15),
            "expected_risk": random.uniform(0.1, 0.25),
            "sharpe_ratio": random.uniform(0.8, 1.5),
            "timestamp": time.time()
        }
    
    async def _execute_risk_assessment(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """Execute risk assessment task"""
        portfolio_value = parameters.get("portfolio_value", 100000)
        
        # Simulate risk metrics
        var_95 = portfolio_value * random.uniform(0.02, 0.05)  # Value at Risk
        expected_shortfall = var_95 * random.uniform(1.2, 1.5)
        
        risk_factors = {
            "market_risk": random.uniform(0.3, 0.7),
            "liquidity_risk": random.uniform(0.1, 0.3),
            "credit_risk": random.uniform(0.05, 0.2),
            "operational_risk": random.uniform(0.1, 0.25)
        }
        
        overall_risk = sum(risk_factors.values()) / len(risk_factors)
        
        return {
            "status": "completed",
            "value_at_risk_95": var_95,
            "expected_shortfall": expected_shortfall,
            "risk_factors": risk_factors,
            "overall_risk_score": overall_risk,
            "risk_level": "high" if overall_risk > 0.6 else "medium" if overall_risk > 0.3 else "low",
            "timestamp": time.time()
        }
    
    def get_status(self) -> Dict[str, Any]:
        """Get agent status and metrics"""
        return {
            "agent_id": self.agent_id,
            "name": self.name,
            "type": self.agent_type,
            "status": self.status,
            "performance_metrics": self.performance_metrics,
            "memory_stats": {
                "short_term_items": len(self.memory.short_term),
                "experiences": len(self.memory.experiences),
                "learned_patterns": len(self.memory.learned_patterns)
            },
            "task_queue_size": len(self.task_queue),
            "current_task": self.current_task,
            "last_activity": self.last_activity,
            "uptime": time.time() - self.created_at
        }

# Global agent storage
active_agents: Dict[str, AIAgent] = {}
agent_tasks: Dict[str, List[Dict[str, Any]]] = {}

# API Endpoints
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "service": "ai-agent-service",
        "active_agents": len(active_agents)
    }

@app.post("/agents")
async def create_agent(request: AgentCreateRequest):
    """Create a new AI agent"""
    try:
        agent_id = str(uuid.uuid4())
        
        agent = AIAgent(
            agent_id=agent_id,
            name=request.name,
            agent_type=request.agent_type,
            config=request.config
        )
        
        # Initialize agent with capital if trading agent
        if request.agent_type == AgentType.TRADING:
            agent.performance_metrics["initial_capital"] = request.initial_capital
            agent.performance_metrics["current_capital"] = request.initial_capital
        
        active_agents[agent_id] = agent
        agent_tasks[agent_id] = []
        
        logger.info(f"Created new {request.agent_type} agent: {request.name} ({agent_id})")
        
        return {
            "agent_id": agent_id,
            "status": "created",
            "agent": agent.get_status()
        }
        
    except Exception as e:
        logger.error(f"Error creating agent: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/agents")
async def list_agents():
    """List all active agents"""
    agents_list = []
    for agent_id, agent in active_agents.items():
        agents_list.append(agent.get_status())
    
    return {
        "agents": agents_list,
        "total_agents": len(active_agents),
        "timestamp": time.time()
    }

@app.get("/agents/{agent_id}")
async def get_agent(agent_id: str):
    """Get specific agent details"""
    if agent_id not in active_agents:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    agent = active_agents[agent_id]
    return agent.get_status()

@app.put("/agents/{agent_id}")
async def update_agent(agent_id: str, request: AgentUpdateRequest):
    """Update agent configuration"""
    if agent_id not in active_agents:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    agent = active_agents[agent_id]
    
    if request.config:
        agent.config.update(request.config)
    
    if request.status:
        agent.status = request.status
    
    return {
        "message": "Agent updated successfully",
        "agent": agent.get_status()
    }

@app.delete("/agents/{agent_id}")
async def delete_agent(agent_id: str):
    """Delete an agent"""
    if agent_id not in active_agents:
        raise HTTPException(status_code=404, detail="Agent not found")

    agent_name = active_agents[agent_id].name
    del active_agents[agent_id]
    if agent_id in agent_tasks:
        del agent_tasks[agent_id]

    return {
        "message": f"Agent {agent_name} deleted successfully",
        "agent_id": agent_id
    }

@app.post("/agents/{agent_id}/tasks")
async def assign_task(agent_id: str, request: TaskRequest):
    """Assign a task to an agent"""
    if agent_id not in active_agents:
        raise HTTPException(status_code=404, detail="Agent not found")

    agent = active_agents[agent_id]
    task_id = str(uuid.uuid4())

    task = {
        "task_id": task_id,
        "task_type": request.task_type,
        "parameters": request.parameters,
        "priority": request.priority,
        "assigned_at": time.time(),
        "status": "pending"
    }

    agent.task_queue.append(task)
    agent_tasks[agent_id].append(task)

    return {
        "task_id": task_id,
        "message": "Task assigned successfully",
        "agent_id": agent_id
    }

@app.post("/agents/{agent_id}/think")
async def agent_think(agent_id: str, input_data: Dict[str, Any]):
    """Make agent think and decide on input data"""
    if agent_id not in active_agents:
        raise HTTPException(status_code=404, detail="Agent not found")

    agent = active_agents[agent_id]
    decision = await agent.think(input_data)

    return {
        "agent_id": agent_id,
        "decision": asdict(decision),
        "timestamp": time.time()
    }

@app.get("/agents/{agent_id}/tasks")
async def get_agent_tasks(agent_id: str):
    """Get all tasks for an agent"""
    if agent_id not in active_agents:
        raise HTTPException(status_code=404, detail="Agent not found")

    return {
        "agent_id": agent_id,
        "tasks": agent_tasks.get(agent_id, []),
        "queue_size": len(active_agents[agent_id].task_queue)
    }

@app.post("/agents/{agent_id}/execute")
async def execute_agent_task(agent_id: str, background_tasks: BackgroundTasks):
    """Execute next task in agent's queue"""
    if agent_id not in active_agents:
        raise HTTPException(status_code=404, detail="Agent not found")

    agent = active_agents[agent_id]

    if not agent.task_queue:
        return {"message": "No tasks in queue", "agent_id": agent_id}

    # Get next task
    task = agent.task_queue.pop(0)

    # Execute task in background
    background_tasks.add_task(execute_task_background, agent_id, task)

    return {
        "message": "Task execution started",
        "task_id": task["task_id"],
        "agent_id": agent_id
    }

@app.get("/agents/{agent_id}/performance")
async def get_agent_performance(agent_id: str):
    """Get agent performance metrics"""
    if agent_id not in active_agents:
        raise HTTPException(status_code=404, detail="Agent not found")

    agent = active_agents[agent_id]

    # Calculate additional metrics
    success_rate = 0.0
    if agent.performance_metrics["total_decisions"] > 0:
        success_rate = agent.performance_metrics["successful_decisions"] / agent.performance_metrics["total_decisions"]

    return {
        "agent_id": agent_id,
        "performance_metrics": agent.performance_metrics,
        "success_rate": success_rate,
        "uptime": time.time() - agent.created_at,
        "last_activity": agent.last_activity,
        "memory_usage": {
            "experiences": len(agent.memory.experiences),
            "patterns": len(agent.memory.learned_patterns)
        }
    }

@app.post("/agents/batch-create")
async def create_agent_batch(agents_config: List[AgentCreateRequest]):
    """Create multiple agents at once"""
    created_agents = []

    for config in agents_config:
        try:
            agent_id = str(uuid.uuid4())

            agent = AIAgent(
                agent_id=agent_id,
                name=config.name,
                agent_type=config.agent_type,
                config=config.config
            )

            active_agents[agent_id] = agent
            agent_tasks[agent_id] = []

            created_agents.append({
                "agent_id": agent_id,
                "name": config.name,
                "type": config.agent_type,
                "status": "created"
            })

        except Exception as e:
            logger.error(f"Error creating agent {config.name}: {e}")
            created_agents.append({
                "name": config.name,
                "status": "error",
                "error": str(e)
            })

    return {
        "created_agents": created_agents,
        "total_created": len([a for a in created_agents if a.get("status") == "created"]),
        "total_errors": len([a for a in created_agents if a.get("status") == "error"])
    }

@app.get("/system/metrics")
async def get_system_metrics():
    """Get overall system metrics"""
    agent_types = {}
    total_decisions = 0
    total_success = 0

    for agent in active_agents.values():
        agent_type = agent.agent_type
        if agent_type not in agent_types:
            agent_types[agent_type] = 0
        agent_types[agent_type] += 1

        total_decisions += agent.performance_metrics["total_decisions"]
        total_success += agent.performance_metrics["successful_decisions"]

    overall_success_rate = total_success / total_decisions if total_decisions > 0 else 0.0

    return {
        "total_agents": len(active_agents),
        "agent_types": agent_types,
        "total_decisions": total_decisions,
        "overall_success_rate": overall_success_rate,
        "system_uptime": time.time(),
        "timestamp": time.time()
    }

# Background task execution
async def execute_task_background(agent_id: str, task: Dict[str, Any]):
    """Execute task in background"""
    try:
        if agent_id not in active_agents:
            return

        agent = active_agents[agent_id]
        result = await agent.execute_task(task)

        # Update task status
        for task_record in agent_tasks[agent_id]:
            if task_record["task_id"] == task["task_id"]:
                task_record["status"] = "completed"
                task_record["result"] = result
                task_record["completed_at"] = time.time()
                break

        # Update performance metrics
        if result.get("status") == "completed":
            agent.performance_metrics["successful_decisions"] += 1

        logger.info(f"Task {task['task_id']} completed for agent {agent_id}")

    except Exception as e:
        logger.error(f"Error executing background task: {e}")

        # Update task status to error
        for task_record in agent_tasks[agent_id]:
            if task_record["task_id"] == task["task_id"]:
                task_record["status"] = "error"
                task_record["error"] = str(e)
                task_record["completed_at"] = time.time()
                break

# WebSocket for real-time agent monitoring
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time agent monitoring"""
    await websocket.accept()

    try:
        while True:
            # Send agent status updates
            agent_statuses = []
            for agent_id, agent in active_agents.items():
                agent_statuses.append({
                    "agent_id": agent_id,
                    "name": agent.name,
                    "type": agent.agent_type,
                    "status": agent.status,
                    "performance": agent.performance_metrics,
                    "queue_size": len(agent.task_queue)
                })

            await websocket.send_json({
                "type": "agent_status_update",
                "data": agent_statuses,
                "timestamp": time.time()
            })

            await asyncio.sleep(5)  # Update every 5 seconds

    except Exception as e:
        logger.error(f"WebSocket error: {e}")
    finally:
        await websocket.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8070)
