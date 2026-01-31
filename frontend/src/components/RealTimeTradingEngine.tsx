import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  Target, 
  AlertCircle,
  CheckCircle,
  Clock,
  Brain,
  Settings,
  BarChart3,
  DollarSign,
  Percent,
  Timer,
  Wifi,
  WifiOff
} from 'lucide-react';

interface RealTimeMetrics {
  accuracy_24h: number;
  avg_confidence_24h: number;
  avg_pnl_24h: number;
  model_accuracy_24h: Record<string, number>;
  last_updated: string;
}

interface OptimizationSuggestion {
  type: string;
  priority: 'high' | 'medium' | 'low';
  suggestion: string;
  action: string;
  target: string;
}

interface ModelRanking {
  rank: number;
  model_name: string;
  accuracy_rate: number;
  total_predictions: number;
  profit_factor: number;
  sharpe_ratio: number;
  performance_score: number;
}

interface TradingPerformance {
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  win_rate: number;
  avg_win: number;
  avg_loss: number;
  profit_factor: number;
  max_drawdown: number;
  sharpe_ratio: number;
  current_streak: number;
  streak_type: 'win' | 'loss';
}

const RealTimeTradingEngine: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [realTimeMetrics, setRealTimeMetrics] = useState<RealTimeMetrics | null>(null);
  const [optimizationSuggestions, setOptimizationSuggestions] = useState<OptimizationSuggestion[]>([]);
  const [modelRankings, setModelRankings] = useState<ModelRanking[]>([]);
  const [tradingPerformance, setTradingPerformance] = useState<TradingPerformance | null>(null);
  const [isAutoOptimizationEnabled, setIsAutoOptimizationEnabled] = useState(true);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date());
  
  const updateIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch real-time accuracy metrics
  const fetchRealTimeMetrics = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8091/real-time-accuracy');
      if (response.ok) {
        const data = await response.json();
        setRealTimeMetrics(data);
        setIsConnected(true);
        setLastUpdateTime(new Date());
      } else {
        setIsConnected(false);
      }
    } catch (error) {
      console.error('Error fetching real-time metrics:', error);
      setIsConnected(false);
    }
  }, []);

  // Fetch optimization suggestions
  const fetchOptimizationSuggestions = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8091/optimization-suggestions');
      if (response.ok) {
        const data = await response.json();
        setOptimizationSuggestions(data.suggestions || []);
      }
    } catch (error) {
      console.error('Error fetching optimization suggestions:', error);
    }
  }, []);

  // Fetch model rankings
  const fetchModelRankings = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8091/model-rankings');
      if (response.ok) {
        const data = await response.json();
        setModelRankings(data.rankings || []);
      }
    } catch (error) {
      console.error('Error fetching model rankings:', error);
    }
  }, []);

  // Calculate trading performance metrics
  const calculateTradingPerformance = useCallback(() => {
    // Simulate trading performance calculation
    const performance: TradingPerformance = {
      total_trades: 247,
      winning_trades: 168,
      losing_trades: 79,
      win_rate: 0.68,
      avg_win: 125.50,
      avg_loss: -78.25,
      profit_factor: 1.85,
      max_drawdown: 0.12,
      sharpe_ratio: 1.42,
      current_streak: 5,
      streak_type: 'win'
    };
    
    setTradingPerformance(performance);
  }, []);

  // Initialize data fetching
  useEffect(() => {
    const fetchAllData = async () => {
      await Promise.all([
        fetchRealTimeMetrics(),
        fetchOptimizationSuggestions(),
        fetchModelRankings()
      ]);
      calculateTradingPerformance();
    };

    fetchAllData();

    // Set up periodic updates
    updateIntervalRef.current = setInterval(fetchAllData, 10000); // Update every 10 seconds

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, [fetchRealTimeMetrics, fetchOptimizationSuggestions, fetchModelRankings, calculateTradingPerformance]);

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 0.7) return 'text-green-600';
    if (accuracy >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPerformanceIcon = (score: number) => {
    if (score >= 0.8) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (score >= 0.6) return <Activity className="h-4 w-4 text-yellow-500" />;
    return <TrendingDown className="h-4 w-4 text-red-500" />;
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Target className="h-8 w-8 text-purple-600" />
          <h1 className="text-3xl font-bold text-gray-900">Real-Time Trading Engine</h1>
          <div className="flex items-center space-x-2">
            {isConnected ? (
              <Wifi className="h-5 w-5 text-green-500" />
            ) : (
              <WifiOff className="h-5 w-5 text-red-500" />
            )}
            <span className="text-sm text-gray-600">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={isAutoOptimizationEnabled ? "default" : "outline"}
            size="sm"
            onClick={() => setIsAutoOptimizationEnabled(!isAutoOptimizationEnabled)}
          >
            <Settings className="h-4 w-4 mr-2" />
            Auto-Optimization: {isAutoOptimizationEnabled ? 'ON' : 'OFF'}
          </Button>
          <span className="text-xs text-gray-500">
            Last update: {lastUpdateTime.toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Real-Time Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">24h Accuracy</p>
                <p className={`text-2xl font-bold ${getAccuracyColor(realTimeMetrics?.accuracy_24h || 0)}`}>
                  {realTimeMetrics ? formatPercentage(realTimeMetrics.accuracy_24h) : '0%'}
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
                <p className="text-sm font-medium text-gray-600">Avg Confidence</p>
                <p className="text-2xl font-bold text-blue-600">
                  {realTimeMetrics ? formatPercentage(realTimeMetrics.avg_confidence_24h) : '0%'}
                </p>
              </div>
              <Brain className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">24h P&L</p>
                <p className={`text-2xl font-bold ${realTimeMetrics && realTimeMetrics.avg_pnl_24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {realTimeMetrics ? formatCurrency(realTimeMetrics.avg_pnl_24h) : '$0.00'}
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
                <p className="text-sm font-medium text-gray-600">Win Streak</p>
                <p className="text-2xl font-bold text-orange-600">
                  {tradingPerformance ? tradingPerformance.current_streak : 0}
                </p>
              </div>
              <Zap className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Model Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Brain className="h-5 w-5" />
              <span>AI Model Rankings</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {modelRankings.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No model data available</p>
              ) : (
                modelRankings.slice(0, 5).map((model) => (
                  <div key={model.model_name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Badge variant="outline">#{model.rank}</Badge>
                      <div>
                        <p className="font-medium">{model.model_name}</p>
                        <p className="text-sm text-gray-600">
                          {model.total_predictions} predictions
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-2">
                        {getPerformanceIcon(model.accuracy_rate)}
                        <span className={`font-semibold ${getAccuracyColor(model.accuracy_rate)}`}>
                          {formatPercentage(model.accuracy_rate)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        PF: {model.profit_factor.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Trading Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tradingPerformance && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{tradingPerformance.winning_trades}</p>
                    <p className="text-sm text-gray-600">Winning Trades</p>
                  </div>
                  <div className="text-center p-3 bg-red-50 rounded-lg">
                    <p className="text-2xl font-bold text-red-600">{tradingPerformance.losing_trades}</p>
                    <p className="text-sm text-gray-600">Losing Trades</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Win Rate</span>
                    <span className="font-semibold">{formatPercentage(tradingPerformance.win_rate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Profit Factor</span>
                    <span className="font-semibold">{tradingPerformance.profit_factor.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Sharpe Ratio</span>
                    <span className="font-semibold">{tradingPerformance.sharpe_ratio.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Max Drawdown</span>
                    <span className="font-semibold text-red-600">{formatPercentage(tradingPerformance.max_drawdown)}</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Optimization Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5" />
            <span>Optimization Suggestions</span>
            <Badge variant="secondary">{optimizationSuggestions.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {optimizationSuggestions.length === 0 ? (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  No optimization suggestions at this time. System is performing optimally.
                </AlertDescription>
              </Alert>
            ) : (
              optimizationSuggestions.map((suggestion, index) => (
                <Alert key={index}>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <Badge className={getPriorityColor(suggestion.priority)}>
                            {suggestion.priority.toUpperCase()}
                          </Badge>
                          <span className="text-sm font-medium">{suggestion.type}</span>
                        </div>
                        <p className="text-sm">{suggestion.suggestion}</p>
                      </div>
                      {isAutoOptimizationEnabled && (
                        <Button size="sm" variant="outline">
                          Apply
                        </Button>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Model Accuracy Breakdown */}
      {realTimeMetrics && Object.keys(realTimeMetrics.model_accuracy_24h).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Percent className="h-5 w-5" />
              <span>Model Accuracy Breakdown (24h)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(realTimeMetrics.model_accuracy_24h).map(([model, accuracy]) => (
                <div key={model} className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">{model}</span>
                    <span className={`font-semibold ${getAccuracyColor(accuracy)}`}>
                      {formatPercentage(accuracy)}
                    </span>
                  </div>
                  <Progress value={accuracy * 100} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RealTimeTradingEngine;
