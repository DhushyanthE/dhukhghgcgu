import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Zap, 
  Brain, 
  Target,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  BarChart3,
  Settings,
  Play,
  Pause,
  Square,
  RefreshCw
} from 'lucide-react';

interface TradingSignal {
  signal_id: string;
  symbol: string;
  side: 'buy' | 'sell';
  strength: number;
  confidence: number;
  price_target: number;
  stop_loss: number;
  take_profit: number;
  strategy: string;
  reasoning: string;
  timestamp: string;
  ai_model_used: string;
  risk_score: number;
}

interface Order {
  order_id: string;
  symbol: string;
  side: 'buy' | 'sell';
  order_type: string;
  quantity: number;
  price: number;
  status: string;
  filled_quantity: number;
  average_fill_price: number;
  timestamp: string;
  ai_confidence: number;
  execution_time_ms: number;
}

interface Portfolio {
  total_value: number;
  available_balance: number;
  positions: Record<string, number>;
  unrealized_pnl: number;
  realized_pnl: number;
  daily_pnl: number;
  win_rate: number;
  sharpe_ratio: number;
  max_drawdown: number;
  total_trades: number;
}

interface AccuracyMetrics {
  total_signals: number;
  successful_signals: number;
  accuracy_rate: number;
  avg_profit_per_trade: number;
  avg_loss_per_trade: number;
  profit_factor: number;
  max_consecutive_wins: number;
  max_consecutive_losses: number;
  last_updated: string;
}

interface MarketData {
  symbol: string;
  price: number;
  volume: number;
  bid: number;
  ask: number;
  spread: number;
  timestamp: string;
  high_24h: number;
  low_24h: number;
  change_24h: number;
  volatility: number;
}

const EnhancedTradingWorkflow: React.FC = () => {
  const [isEngineRunning, setIsEngineRunning] = useState(false);
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [accuracyMetrics, setAccuracyMetrics] = useState<AccuracyMetrics | null>(null);
  const [tradingSignals, setTradingSignals] = useState<TradingSignal[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [marketData, setMarketData] = useState<Record<string, MarketData>>({});
  const [isConnected, setIsConnected] = useState(false);
  const [autoTradingEnabled, setAutoTradingEnabled] = useState(true);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // WebSocket connection management
  const connectWebSocket = useCallback(() => {
    try {
      const ws = new WebSocket('ws://localhost:8090/ws');
      
      ws.onopen = () => {
        console.log('Connected to Enhanced Trading Engine');
        setIsConnected(true);
        wsRef.current = ws;
        
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }
      };
      
      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          handleWebSocketMessage(message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      ws.onclose = () => {
        console.log('Disconnected from Enhanced Trading Engine');
        setIsConnected(false);
        wsRef.current = null;
        
        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(connectWebSocket, 3000);
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      };
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      reconnectTimeoutRef.current = setTimeout(connectWebSocket, 3000);
    }
  }, []);

  const handleWebSocketMessage = useCallback((message: any) => {
    switch (message.type) {
      case 'status':
        if (message.data.portfolio) {
          setPortfolio(message.data.portfolio);
        }
        if (message.data.accuracy) {
          setAccuracyMetrics(message.data.accuracy);
        }
        break;
      case 'trading_signal':
        setTradingSignals(prev => [message.data, ...prev.slice(0, 19)]); // Keep last 20
        break;
      case 'order_update':
        setRecentOrders(prev => [message.data, ...prev.slice(0, 9)]); // Keep last 10
        break;
      case 'market_data':
        setMarketData(prev => ({
          ...prev,
          [message.data.symbol]: message.data
        }));
        break;
      default:
        console.log('Unknown message type:', message.type);
    }
  }, []);

  // Initialize WebSocket connection
  useEffect(() => {
    connectWebSocket();
    
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [connectWebSocket]);

  // Fetch initial data
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        // Check engine status
        const healthResponse = await fetch('http://localhost:8090/health');
        if (healthResponse.ok) {
          const healthData = await healthResponse.json();
          setIsEngineRunning(healthData.engine_running);
        }

        // Fetch portfolio
        const portfolioResponse = await fetch('http://localhost:8090/portfolio');
        if (portfolioResponse.ok) {
          const portfolioData = await portfolioResponse.json();
          setPortfolio(portfolioData);
        }

        // Fetch accuracy metrics
        const accuracyResponse = await fetch('http://localhost:8090/accuracy');
        if (accuracyResponse.ok) {
          const accuracyData = await accuracyResponse.json();
          setAccuracyMetrics(accuracyData);
        }

        // Fetch recent signals
        const signalsResponse = await fetch('http://localhost:8090/signals?limit=20');
        if (signalsResponse.ok) {
          const signalsData = await signalsResponse.json();
          setTradingSignals(signalsData);
        }

        // Fetch recent orders
        const ordersResponse = await fetch('http://localhost:8090/orders');
        if (ordersResponse.ok) {
          const ordersData = await ordersResponse.json();
          setRecentOrders(ordersData.slice(0, 10));
        }

        // Fetch market data
        const marketResponse = await fetch('http://localhost:8090/market-data');
        if (marketResponse.ok) {
          const marketDataResponse = await marketResponse.json();
          setMarketData(marketDataResponse);
        }
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    };

    fetchInitialData();
    const interval = setInterval(fetchInitialData, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const startTradingEngine = async () => {
    try {
      const response = await fetch('http://localhost:8090/start', { method: 'POST' });
      if (response.ok) {
        setIsEngineRunning(true);
      }
    } catch (error) {
      console.error('Error starting trading engine:', error);
    }
  };

  const stopTradingEngine = async () => {
    try {
      const response = await fetch('http://localhost:8090/stop', { method: 'POST' });
      if (response.ok) {
        setIsEngineRunning(false);
      }
    } catch (error) {
      console.error('Error stopping trading engine:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const getSignalIcon = (side: string) => {
    return side === 'buy' ? (
      <TrendingUp className="h-4 w-4 text-green-500" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-500" />
    );
  };

  const getSignalColor = (side: string) => {
    return side === 'buy' ? 'text-green-600' : 'text-red-600';
  };

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'filled': return 'text-green-600';
      case 'pending': return 'text-yellow-600';
      case 'cancelled': return 'text-red-600';
      case 'rejected': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getOrderStatusIcon = (status: string) => {
    switch (status) {
      case 'filled': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'cancelled': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'rejected': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Brain className="h-8 w-8 text-purple-600" />
          <h1 className="text-3xl font-bold text-gray-900">Enhanced Trading Workflow</h1>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-gray-600">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button
            variant={autoTradingEnabled ? "default" : "outline"}
            size="sm"
            onClick={() => setAutoTradingEnabled(!autoTradingEnabled)}
          >
            <Settings className="h-4 w-4 mr-2" />
            Auto Trading: {autoTradingEnabled ? 'ON' : 'OFF'}
          </Button>
          {isEngineRunning ? (
            <Button variant="destructive" size="sm" onClick={stopTradingEngine}>
              <Square className="h-4 w-4 mr-2" />
              Stop Engine
            </Button>
          ) : (
            <Button variant="default" size="sm" onClick={startTradingEngine}>
              <Play className="h-4 w-4 mr-2" />
              Start Engine
            </Button>
          )}
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Portfolio Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  {portfolio ? formatCurrency(portfolio.total_value) : '$0.00'}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Trading Accuracy</p>
                <p className="text-2xl font-bold text-purple-600">
                  {accuracyMetrics ? formatPercentage(accuracyMetrics.accuracy_rate) : '0%'}
                </p>
              </div>
              <Target className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Daily P&L</p>
                <p className={`text-2xl font-bold ${portfolio && portfolio.daily_pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {portfolio ? formatCurrency(portfolio.daily_pnl) : '$0.00'}
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Signals</p>
                <p className="text-2xl font-bold text-orange-600">{tradingSignals.length}</p>
              </div>
              <Zap className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="signals" className="space-y-6">
        <TabsList>
          <TabsTrigger value="signals">Trading Signals</TabsTrigger>
          <TabsTrigger value="orders">Recent Orders</TabsTrigger>
          <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
          <TabsTrigger value="accuracy">Accuracy Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="signals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>AI Trading Signals</span>
                <Badge variant="secondary">{tradingSignals.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {tradingSignals.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No recent signals</p>
                ) : (
                  tradingSignals.map((signal) => (
                    <div key={signal.signal_id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        {getSignalIcon(signal.side)}
                        <span className={`font-semibold ${getSignalColor(signal.side)}`}>
                          {signal.side.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{signal.symbol}</span>
                          <span className="text-sm text-gray-500">
                            {new Date(signal.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          Target: ${signal.price_target.toFixed(4)} | 
                          Confidence: {formatPercentage(signal.confidence)} |
                          Strategy: {signal.strategy}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {signal.reasoning}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          Strength: {formatPercentage(signal.strength)}
                        </div>
                        <div className="text-xs text-gray-500">
                          Risk: {formatPercentage(signal.risk_score)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Recent Orders</span>
                <Badge variant="secondary">{recentOrders.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {recentOrders.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No recent orders</p>
                ) : (
                  recentOrders.map((order) => (
                    <div key={order.order_id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        {getOrderStatusIcon(order.status)}
                        <span className={`font-semibold ${getOrderStatusColor(order.status)}`}>
                          {order.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{order.symbol} {order.side.toUpperCase()}</span>
                          <span className="text-sm text-gray-500">
                            {new Date(order.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          Quantity: {order.quantity} | 
                          Price: ${order.average_fill_price.toFixed(4)} |
                          Type: {order.order_type}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Execution: {order.execution_time_ms.toFixed(1)}ms | 
                          AI Confidence: {formatPercentage(order.ai_confidence)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="portfolio" className="space-y-6">
          {portfolio && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Portfolio Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Value</span>
                    <span className="font-semibold">{formatCurrency(portfolio.total_value)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Available Balance</span>
                    <span className="font-semibold">{formatCurrency(portfolio.available_balance)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Unrealized P&L</span>
                    <span className={`font-semibold ${portfolio.unrealized_pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(portfolio.unrealized_pnl)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Realized P&L</span>
                    <span className={`font-semibold ${portfolio.realized_pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(portfolio.realized_pnl)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Win Rate</span>
                    <span className="font-semibold">{formatPercentage(portfolio.win_rate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Sharpe Ratio</span>
                    <span className="font-semibold">{portfolio.sharpe_ratio.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Max Drawdown</span>
                    <span className="font-semibold text-red-600">{formatPercentage(portfolio.max_drawdown)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Trades</span>
                    <span className="font-semibold">{portfolio.total_trades}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="accuracy" className="space-y-6">
          {accuracyMetrics && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Accuracy Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Signals</span>
                    <span className="font-semibold">{accuracyMetrics.total_signals}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Successful Signals</span>
                    <span className="font-semibold text-green-600">{accuracyMetrics.successful_signals}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Accuracy Rate</span>
                    <span className="font-semibold text-purple-600">{formatPercentage(accuracyMetrics.accuracy_rate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Profit Factor</span>
                    <span className="font-semibold">{accuracyMetrics.profit_factor.toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Trade Performance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg Profit/Trade</span>
                    <span className="font-semibold text-green-600">{formatCurrency(accuracyMetrics.avg_profit_per_trade)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg Loss/Trade</span>
                    <span className="font-semibold text-red-600">{formatCurrency(accuracyMetrics.avg_loss_per_trade)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Max Consecutive Wins</span>
                    <span className="font-semibold text-green-600">{accuracyMetrics.max_consecutive_wins}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Max Consecutive Losses</span>
                    <span className="font-semibold text-red-600">{accuracyMetrics.max_consecutive_losses}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedTradingWorkflow;
