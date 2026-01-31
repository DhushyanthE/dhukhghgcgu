import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  Paper,
  Divider,
  Switch,
  FormControlLabel,
  Slider,
  useTheme,
  Alert,
  LinearProgress,
  Fade,
  Slide,
  Zoom,
  Grow,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Badge
} from '@mui/material';
import {
  TrendingUp as BuyIcon,
  TrendingDown as SellIcon,
  Psychology as AIIcon,
  Speed as QuickIcon,
  Timeline as ChartIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  Notifications as AlertIcon,
  AutoAwesome as AutoIcon,
  Security as SecurityIcon,
  Assessment as AnalyticsIcon,
  AccountBalance as BalanceIcon,
  ShowChart as ShowChartIcon,
  ExpandMore as ExpandMoreIcon,
  Star as StarIcon,
  Bookmark as BookmarkIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Bolt as BoltIcon,
  Rocket as RocketIcon
} from '@mui/icons-material';
import { styled, alpha, keyframes } from '@mui/material/styles';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, CandlestickChart, AreaChart, Area, ComposedChart, Bar } from 'recharts';

// Advanced Animations
const tradingPulseAnimation = keyframes`
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
`;

const priceFlashAnimation = keyframes`
  0% { background-color: transparent; }
  50% { background-color: rgba(76, 175, 80, 0.2); }
  100% { background-color: transparent; }
`;

// Enhanced Styled Components
const TradingCard = styled(Card)(({ theme }) => ({
  background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.95)} 0%, ${alpha(theme.palette.background.paper, 0.85)} 100%)`,
  backdropFilter: 'blur(20px)',
  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  borderRadius: 20,
  overflow: 'hidden',
  position: 'relative',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `radial-gradient(circle at 20% 80%, ${alpha(theme.palette.primary.main, 0.05)} 0%, transparent 50%)`,
    pointerEvents: 'none',
  },
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.15)}`,
  },
}));

const OrderBookCard = styled(TradingCard)(({ theme }) => ({
  height: '100%',
  '& .order-row': {
    transition: 'all 0.2s ease',
    '&:hover': {
      backgroundColor: alpha(theme.palette.primary.main, 0.05),
      transform: 'translateX(4px)',
    },
  },
}));

const PriceDisplay = styled(Typography)<{ trend: 'up' | 'down' | 'neutral' }>(({ theme, trend }) => ({
  fontFamily: 'SF Mono, Monaco, Consolas, monospace',
  fontWeight: 800,
  fontSize: '2.5rem',
  background: trend === 'up' 
    ? `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`
    : trend === 'down' 
    ? `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`
    : `linear-gradient(135deg, ${theme.palette.text.primary} 0%, ${theme.palette.text.secondary} 100%)`,
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  animation: trend !== 'neutral' ? `${priceFlashAnimation} 1s ease-out` : 'none',
}));

const OrderButton = styled(Button)<{ orderType: 'buy' | 'sell' }>(({ theme, orderType }) => ({
  borderRadius: 16,
  padding: '16px 32px',
  fontWeight: 700,
  fontSize: '1rem',
  textTransform: 'none',
  position: 'relative',
  overflow: 'hidden',
  background: orderType === 'buy' 
    ? `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`
    : `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`,
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: '-100%',
    width: '100%',
    height: '100%',
    background: `linear-gradient(90deg, transparent, ${alpha('#ffffff', 0.2)}, transparent)`,
    transition: 'left 0.5s',
  },
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: `0 8px 25px ${alpha(orderType === 'buy' ? theme.palette.success.main : theme.palette.error.main, 0.4)}`,
    '&::before': {
      left: '100%',
    },
  },
  '&:active': {
    transform: 'translateY(0)',
    animation: `${tradingPulseAnimation} 0.3s ease-out`,
  },
}));

const AIRecommendationCard = styled(Card)(({ theme }) => ({
  background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`,
  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
  borderRadius: 16,
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
  },
}));

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => (
  <div hidden={value !== index}>
    {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
  </div>
);

const AdvancedTradingInterface: React.FC = () => {
  const theme = useTheme();
  const [selectedPair, setSelectedPair] = useState('BTC/USDT');
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('buy');
  const [tradeType, setTradeType] = useState<'market' | 'limit' | 'stop' | 'oco'>('market');
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');
  const [stopPrice, setStopPrice] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [autoTrade, setAutoTrade] = useState(false);
  const [advancedMode, setAdvancedMode] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [leverage, setLeverage] = useState(1);

  // Enhanced Mock Data
  const tradingPairs = [
    { symbol: 'BTC/USDT', price: 43250.50, change: 2.45, volume: '1.2B', high: 44100, low: 42800, marketCap: '$850B' },
    { symbol: 'ETH/USDT', price: 2650.75, change: -1.23, volume: '890M', high: 2720, low: 2580, marketCap: '$320B' },
    { symbol: 'KTC/USDT', price: 2.45, change: 15.67, volume: '45M', high: 2.89, low: 2.12, marketCap: '$2.4B' },
    { symbol: 'ADA/USDT', price: 0.485, change: 3.21, volume: '234M', high: 0.502, low: 0.468, marketCap: '$17B' },
    { symbol: 'SOL/USDT', price: 98.45, change: 7.89, volume: '567M', high: 102.3, low: 94.2, marketCap: '$42B' },
  ];

  const orderBook = {
    asks: [
      { price: 43255.50, amount: 0.245, total: 10.59, orders: 12 },
      { price: 43254.25, amount: 0.156, total: 6.75, orders: 8 },
      { price: 43253.00, amount: 0.089, total: 3.85, orders: 5 },
      { price: 43252.75, amount: 0.234, total: 10.12, orders: 15 },
      { price: 43251.50, amount: 0.167, total: 7.22, orders: 9 },
    ],
    bids: [
      { price: 43249.75, amount: 0.189, total: 8.17, orders: 11 },
      { price: 43248.50, amount: 0.267, total: 11.54, orders: 18 },
      { price: 43247.25, amount: 0.145, total: 6.27, orders: 7 },
      { price: 43246.00, amount: 0.298, total: 12.89, orders: 22 },
      { price: 43245.75, amount: 0.178, total: 7.70, orders: 13 },
    ]
  };

  const recentTrades = [
    { price: 43250.50, amount: 0.125, time: '14:32:15', type: 'buy', value: 5406.31 },
    { price: 43249.75, amount: 0.089, time: '14:32:12', type: 'sell', value: 3849.23 },
    { price: 43251.25, amount: 0.234, time: '14:32:08', type: 'buy', value: 10120.79 },
    { price: 43248.90, amount: 0.156, time: '14:32:05', type: 'sell', value: 6746.83 },
    { price: 43252.00, amount: 0.078, time: '14:32:02', type: 'buy', value: 3373.66 },
  ];

  const aiRecommendations = [
    { 
      type: 'buy', 
      confidence: 94, 
      reason: 'Strong bullish momentum with volume confirmation', 
      timeframe: '4h',
      targetPrice: 45200,
      stopLoss: 42800,
      riskReward: '1:3.2',
      models: ['GPT-4', 'Claude', 'Gemini']
    },
    { 
      type: 'hold', 
      confidence: 87, 
      reason: 'Consolidation phase, wait for breakout confirmation', 
      timeframe: '1d',
      targetPrice: null,
      stopLoss: null,
      riskReward: null,
      models: ['DeepSeek', 'Quantum AI']
    },
    { 
      type: 'sell', 
      confidence: 76, 
      reason: 'Approaching resistance level with bearish divergence', 
      timeframe: '1h',
      targetPrice: 42500,
      stopLoss: 43800,
      riskReward: '1:2.1',
      models: ['Risk AI', 'Technical Analyzer']
    },
  ];

  const portfolioBalance = {
    USDT: 25420.50,
    BTC: 0.567,
    ETH: 2.345,
    KTC: 5450.00,
    totalValue: 138750.25
  };

  const tradingStrategies = [
    { name: 'Momentum Scalping', status: 'active', profit: '+$2,340', trades: 45, winRate: 78 },
    { name: 'Mean Reversion', status: 'paused', profit: '+$1,890', trades: 23, winRate: 65 },
    { name: 'Breakout Hunter', status: 'active', profit: '+$3,120', trades: 67, winRate: 82 },
    { name: 'Grid Trading', status: 'active', profit: '+$890', trades: 156, winRate: 58 },
  ];

  const handleOrderSubmit = () => {
    setConfirmDialogOpen(true);
  };

  const handleConfirmOrder = () => {
    // Handle order submission
    console.log('Order confirmed:', { orderType, tradeType, amount, price, selectedPair, leverage });
    setConfirmDialogOpen(false);
    // Reset form or show success message
  };

  const handleQuickTrade = (type: 'buy' | 'sell', percentage: number) => {
    const balance = type === 'buy' ? portfolioBalance.USDT : portfolioBalance.BTC;
    const currentPrice = tradingPairs.find(p => p.symbol === selectedPair)?.price || 0;
    const tradeAmount = type === 'buy' 
      ? ((balance * percentage / 100) / currentPrice).toFixed(6)
      : (balance * percentage / 100).toFixed(6);
    setAmount(tradeAmount);
    setOrderType(type);
  };

  const chartData = [
    { time: '09:00', price: 42800, volume: 1200, high: 42950, low: 42750, open: 42850, close: 42800 },
    { time: '10:00', price: 43100, volume: 1800, high: 43200, low: 42800, open: 42800, close: 43100 },
    { time: '11:00', price: 42950, volume: 1500, high: 43150, low: 42900, open: 43100, close: 42950 },
    { time: '12:00', price: 43200, volume: 2100, high: 43300, low: 42950, open: 42950, close: 43200 },
    { time: '13:00', price: 43050, volume: 1700, high: 43250, low: 43000, open: 43200, close: 43050 },
    { time: '14:00', price: 43250, volume: 2300, high: 43350, low: 43050, open: 43050, close: 43250 },
  ];

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Fade in timeout={500}>
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h3" fontWeight={800} gutterBottom sx={{
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Advanced Trading Hub 🚀
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Professional trading interface with AI-powered insights and advanced order types
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <FormControlLabel
              control={<Switch checked={aiEnabled} onChange={(e) => setAiEnabled(e.target.checked)} />}
              label="AI Assistant"
            />
            <FormControlLabel
              control={<Switch checked={autoTrade} onChange={(e) => setAutoTrade(e.target.checked)} />}
              label="Auto Trading"
            />
            <FormControlLabel
              control={<Switch checked={advancedMode} onChange={(e) => setAdvancedMode(e.target.checked)} />}
              label="Advanced Mode"
            />
            <Button variant="outlined" startIcon={<RefreshIcon />}>
              Refresh
            </Button>
          </Box>
        </Box>
      </Fade>

      <Grid container spacing={3}>
        {/* Trading Pairs */}
        <Grid item xs={12} md={3}>
          <Slide in timeout={700} direction="right">
            <TradingCard>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ p: 3, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
                  <Typography variant="h6" fontWeight={700}>
                    Markets
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Select trading pair
                  </Typography>
                </Box>
                <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                  {tradingPairs.map((pair, index) => (
                    <Grow in timeout={800 + index * 100} key={pair.symbol}>
                      <Box
                        sx={{
                          p: 2,
                          cursor: 'pointer',
                          bgcolor: selectedPair === pair.symbol ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                          borderLeft: selectedPair === pair.symbol ? `4px solid ${theme.palette.primary.main}` : '4px solid transparent',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          '&:hover': { 
                            bgcolor: alpha(theme.palette.primary.main, 0.05),
                            transform: 'translateX(4px)',
                          }
                        }}
                        onClick={() => setSelectedPair(pair.symbol)}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Typography variant="subtitle1" fontWeight={700}>
                            {pair.symbol}
                          </Typography>
                          <Chip
                            label={`${pair.change > 0 ? '+' : ''}${pair.change}%`}
                            size="small"
                            color={pair.change > 0 ? 'success' : 'error'}
                            sx={{ fontWeight: 600 }}
                          />
                        </Box>
                        <Typography variant="h6" fontWeight={800} sx={{ mb: 0.5 }}>
                          ${pair.price.toLocaleString()}
                        </Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            Vol: {pair.volume}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            MCap: {pair.marketCap}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="caption" color="success.main">
                            H: ${pair.high.toLocaleString()}
                          </Typography>
                          <Typography variant="caption" color="error.main">
                            L: ${pair.low.toLocaleString()}
                          </Typography>
                        </Box>
                      </Box>
                    </Grow>
                  ))}
                </Box>
              </CardContent>
            </TradingCard>
          </Slide>
        </Grid>

        {/* Chart and Order Book */}
        <Grid item xs={12} md={6}>
          <Slide in timeout={900} direction="up">
            <TradingCard sx={{ mb: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Box>
                    <Typography variant="h5" fontWeight={700}>
                      {selectedPair}
                    </Typography>
                    <PriceDisplay trend="up">
                      $43,250.50
                    </PriceDisplay>
                    <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                      <Typography variant="body2" color="success.main" fontWeight={600}>
                        +$1,025.50 (+2.45%) 24h
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Vol: 1.2B USDT
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton><ChartIcon /></IconButton>
                    <IconButton><AnalyticsIcon /></IconButton>
                    <IconButton><SettingsIcon /></IconButton>
                  </Box>
                </Box>
                <ResponsiveContainer width="100%" height={350}>
                  <ComposedChart data={chartData}>
                    <defs>
                      <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={theme.palette.success.main} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={theme.palette.success.main} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.divider, 0.2)} />
                    <XAxis dataKey="time" stroke={theme.palette.text.secondary} fontSize={12} />
                    <YAxis stroke={theme.palette.text.secondary} fontSize={12} />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: alpha(theme.palette.background.paper, 0.95),
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        borderRadius: 12,
                        backdropFilter: 'blur(20px)',
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="price" 
                      stroke={theme.palette.success.main}
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#priceGradient)" 
                    />
                    <Bar dataKey="volume" fill={alpha(theme.palette.info.main, 0.3)} />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </TradingCard>
          </Slide>

          {/* Order Book */}
          <Slide in timeout={1100} direction="up">
            <OrderBookCard>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Order Book
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="error.main" gutterBottom fontWeight={600}>
                      Asks (Sell Orders)
                    </Typography>
                    {orderBook.asks.map((ask, index) => (
                      <Box key={index} className="order-row" sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        py: 0.5,
                        px: 1,
                        borderRadius: 1,
                        fontSize: '0.875rem',
                      }}>
                        <Typography variant="body2" color="error.main" fontWeight={600}>
                          ${ask.price.toLocaleString()}
                        </Typography>
                        <Typography variant="body2">
                          {ask.amount}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {ask.orders}
                        </Typography>
                      </Box>
                    ))}
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="success.main" gutterBottom fontWeight={600}>
                      Bids (Buy Orders)
                    </Typography>
                    {orderBook.bids.map((bid, index) => (
                      <Box key={index} className="order-row" sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        py: 0.5,
                        px: 1,
                        borderRadius: 1,
                        fontSize: '0.875rem',
                      }}>
                        <Typography variant="body2" color="success.main" fontWeight={600}>
                          ${bid.price.toLocaleString()}
                        </Typography>
                        <Typography variant="body2">
                          {bid.amount}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {bid.orders}
                        </Typography>
                      </Box>
                    ))}
                  </Grid>
                </Grid>
              </CardContent>
            </OrderBookCard>
          </Slide>
        </Grid>

        {/* Trading Panel */}
        <Grid item xs={12} md={3}>
          <Slide in timeout={1300} direction="left">
            <TradingCard>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
                  <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
                    <Tab label="Spot" />
                    <Tab label="Margin" />
                    <Tab label="Futures" />
                  </Tabs>
                </Box>

                <TabPanel value={tabValue} index={0}>
                  {/* Order Type Selection */}
                  <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                    <Button
                      variant={orderType === 'buy' ? 'contained' : 'outlined'}
                      color="success"
                      onClick={() => setOrderType('buy')}
                      sx={{ flex: 1, fontWeight: 700 }}
                    >
                      Buy
                    </Button>
                    <Button
                      variant={orderType === 'sell' ? 'contained' : 'outlined'}
                      color="error"
                      onClick={() => setOrderType('sell')}
                      sx={{ flex: 1, fontWeight: 700 }}
                    >
                      Sell
                    </Button>
                  </Box>

                  {/* Trade Type */}
                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Order Type</InputLabel>
                    <Select
                      value={tradeType}
                      onChange={(e) => setTradeType(e.target.value as any)}
                    >
                      <MenuItem value="market">Market</MenuItem>
                      <MenuItem value="limit">Limit</MenuItem>
                      <MenuItem value="stop">Stop Loss</MenuItem>
                      <MenuItem value="oco">OCO</MenuItem>
                    </Select>
                  </FormControl>

                  {/* Advanced Options */}
                  {advancedMode && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" gutterBottom>
                        Leverage: {leverage}x
                      </Typography>
                      <Slider
                        value={leverage}
                        onChange={(_, value) => setLeverage(value as number)}
                        min={1}
                        max={10}
                        step={1}
                        marks
                        valueLabelDisplay="auto"
                      />
                    </Box>
                  )}

                  {/* Price Inputs */}
                  {tradeType !== 'market' && (
                    <TextField
                      fullWidth
                      label="Price (USDT)"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      sx={{ mb: 2 }}
                    />
                  )}

                  {(tradeType === 'stop' || tradeType === 'oco') && (
                    <TextField
                      fullWidth
                      label="Stop Price (USDT)"
                      value={stopPrice}
                      onChange={(e) => setStopPrice(e.target.value)}
                      sx={{ mb: 2 }}
                    />
                  )}

                  {/* Amount Input */}
                  <TextField
                    fullWidth
                    label={`Amount (${selectedPair.split('/')[0]})`}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    sx={{ mb: 2 }}
                  />

                  {/* Quick Trade Buttons */}
                  <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                    {[25, 50, 75, 100].map((percentage) => (
                      <Button
                        key={percentage}
                        size="small"
                        variant="outlined"
                        onClick={() => handleQuickTrade(orderType, percentage)}
                        sx={{ flex: 1, fontWeight: 600 }}
                      >
                        {percentage}%
                      </Button>
                    ))}
                  </Box>

                  {/* Balance Display */}
                  <Card sx={{ mb: 3, bgcolor: alpha(theme.palette.background.default, 0.5) }}>
                    <CardContent sx={{ p: 2 }}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Available Balance
                      </Typography>
                      <Typography variant="h6" fontWeight={700}>
                        {orderType === 'buy' 
                          ? `${portfolioBalance.USDT.toLocaleString()} USDT`
                          : `${portfolioBalance.BTC} BTC`
                        }
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ≈ ${(orderType === 'buy' ? portfolioBalance.USDT : portfolioBalance.BTC * 43250).toLocaleString()} USD
                      </Typography>
                    </CardContent>
                  </Card>

                  {/* Submit Order */}
                  <OrderButton
                    fullWidth
                    orderType={orderType}
                    onClick={handleOrderSubmit}
                    startIcon={orderType === 'buy' ? <BuyIcon /> : <SellIcon />}
                  >
                    {orderType === 'buy' ? 'Buy' : 'Sell'} {selectedPair.split('/')[0]}
                  </OrderButton>
                </TabPanel>

                <TabPanel value={tabValue} index={1}>
                  <Alert severity="info" sx={{ mb: 2 }}>
                    Margin trading with up to 10x leverage
                  </Alert>
                  <Typography variant="body2" color="text.secondary">
                    Advanced margin trading features coming soon
                  </Typography>
                </TabPanel>

                <TabPanel value={tabValue} index={2}>
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    Futures trading involves high risk
                  </Alert>
                  <Typography variant="body2" color="text.secondary">
                    Perpetual futures trading features coming soon
                  </Typography>
                </TabPanel>
              </CardContent>
            </TradingCard>
          </Slide>

          {/* AI Recommendations */}
          {aiEnabled && (
            <Zoom in timeout={1500}>
              <AIRecommendationCard sx={{ mt: 2 }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <AIIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
                    <Typography variant="h6" fontWeight={700}>
                      AI Trading Insights
                    </Typography>
                  </Box>
                  {aiRecommendations.map((rec, index) => (
                    <Accordion key={index} sx={{ mb: 1, '&:before': { display: 'none' } }}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                          <Chip
                            label={rec.type.toUpperCase()}
                            size="small"
                            color={rec.type === 'buy' ? 'success' : rec.type === 'sell' ? 'error' : 'warning'}
                            sx={{ fontWeight: 700 }}
                          />
                          <Typography variant="body2" fontWeight={600}>
                            {rec.confidence}%
                          </Typography>
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                          {rec.reason}
                        </Typography>
                        {rec.targetPrice && (
                          <Box sx={{ mb: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                              Target: ${rec.targetPrice.toLocaleString()} | Stop: ${rec.stopLoss?.toLocaleString()} | R:R {rec.riskReward}
                            </Typography>
                          </Box>
                        )}
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {rec.models.map((model) => (
                            <Chip key={model} label={model} size="small" variant="outlined" sx={{ fontSize: '0.6rem', height: 20 }} />
                          ))}
                        </Box>
                        <LinearProgress 
                          variant="determinate" 
                          value={rec.confidence} 
                          sx={{ mt: 1, height: 4, borderRadius: 2 }}
                        />
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </CardContent>
              </AIRecommendationCard>
            </Zoom>
          )}
        </Grid>
      </Grid>

      {/* Order Confirmation Dialog */}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight={700}>
            Confirm {orderType.toUpperCase()} Order
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ p: 2, bgcolor: alpha(theme.palette.background.default, 0.5), borderRadius: 2, mb: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Pair</Typography>
                <Typography variant="body1" fontWeight={600}>{selectedPair}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Type</Typography>
                <Typography variant="body1" fontWeight={600}>{tradeType.toUpperCase()}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Amount</Typography>
                <Typography variant="body1" fontWeight={600}>{amount} {selectedPair.split('/')[0]}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Price</Typography>
                <Typography variant="body1" fontWeight={600}>
                  {tradeType === 'market' ? 'Market Price' : `$${price}`}
                </Typography>
              </Grid>
            </Grid>
          </Box>
          <Alert severity="info">
            Please review your order details carefully before confirming.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
          <OrderButton orderType={orderType} onClick={handleConfirmOrder}>
            Confirm {orderType.toUpperCase()}
          </OrderButton>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdvancedTradingInterface;
