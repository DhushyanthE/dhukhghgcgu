import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Avatar,
  LinearProgress,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useTheme,
  Skeleton,
  Fade,
  Slide,
  Zoom,
  Grow,
  Collapse,
  Alert,
  AlertTitle,
  Stack,
  CircularProgress,
  Tooltip
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalanceWallet as WalletIcon,
  Psychology as AIIcon,
  Science as QuantumIcon,
  Security as SecurityIcon,
  MoreVert as MoreIcon,
  Launch as LaunchIcon,
  Refresh as RefreshIcon,
  Timeline as TimelineIcon,
  Assessment as AssessmentIcon,
  Speed as SpeedIcon,
  Shield as ShieldIcon,
  AutoAwesome as AutoAwesomeIcon,
  Bolt as BoltIcon,
  Rocket as RocketIcon,
  Star as StarIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Analytics as AnalyticsIcon,
  ShowChart as ShowChartIcon,
  AccountBalance as AccountBalanceIcon,
  Savings as SavingsIcon
} from '@mui/icons-material';
import { styled, alpha, keyframes } from '@mui/material/styles';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, RadialBarChart, RadialBar, ComposedChart } from 'recharts';

// Advanced Animations
const shimmerAnimation = keyframes`
  0% { background-position: -200px 0; }
  100% { background-position: calc(200px + 100%) 0; }
`;

const pulseGlowAnimation = keyframes`
  0%, 100% { box-shadow: 0 0 20px rgba(156, 39, 176, 0.3); }
  50% { box-shadow: 0 0 40px rgba(156, 39, 176, 0.6); }
`;

const countUpAnimation = keyframes`
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

// Enhanced Styled Components
const GlassmorphismCard = styled(Card)(({ theme }) => ({
  background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.7)} 100%)`,
  backdropFilter: 'blur(20px)',
  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  borderRadius: 24,
  overflow: 'hidden',
  position: 'relative',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `radial-gradient(circle at 30% 30%, ${alpha(theme.palette.primary.main, 0.1)} 0%, transparent 50%)`,
    pointerEvents: 'none',
  },
  '&:hover': {
    transform: 'translateY(-8px) scale(1.02)',
    boxShadow: `0 20px 60px ${alpha(theme.palette.primary.main, 0.2)}`,
    border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
  },
}));

const MetricCard = styled(GlassmorphismCard)(({ theme }) => ({
  height: '100%',
  '&::after': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
  },
}));

const AnimatedNumber = styled(Typography)(({ theme }) => ({
  fontFamily: 'SF Mono, Monaco, Consolas, monospace',
  fontWeight: 700,
  animation: `${countUpAnimation} 0.6s ease-out`,
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
}));

const StatusChip = styled(Chip)<{ status: 'success' | 'warning' | 'error' | 'info' }>(({ theme, status }) => ({
  fontWeight: 600,
  fontSize: '0.75rem',
  height: 24,
  background: 
    status === 'success' ? `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)` :
    status === 'warning' ? `linear-gradient(135deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)` :
    status === 'error' ? `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)` :
    `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`,
  color: '#ffffff',
  '& .MuiChip-icon': {
    color: '#ffffff',
  },
}));

const AdvancedProgressBar = styled(LinearProgress)(({ theme }) => ({
  height: 8,
  borderRadius: 4,
  backgroundColor: alpha(theme.palette.primary.main, 0.1),
  '& .MuiLinearProgress-bar': {
    borderRadius: 4,
    background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
    position: 'relative',
    '&::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: `linear-gradient(90deg, transparent 0%, ${alpha('#ffffff', 0.3)} 50%, transparent 100%)`,
      animation: `${shimmerAnimation} 2s infinite`,
    },
  },
}));

const AdvancedDashboard: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');
  const [animateNumbers, setAnimateNumbers] = useState(false);

  // Enhanced Mock Data
  const portfolioData = [
    { name: '00:00', value: 125000, volume: 2400, trades: 45 },
    { name: '04:00', value: 128500, volume: 3200, trades: 67 },
    { name: '08:00', value: 126800, volume: 2800, trades: 52 },
    { name: '12:00', value: 132400, volume: 4100, trades: 89 },
    { name: '16:00', value: 129600, volume: 3600, trades: 73 },
    { name: '20:00', value: 135200, volume: 4800, trades: 95 },
    { name: '24:00', value: 138750, volume: 5200, trades: 108 },
  ];

  const assetAllocation = [
    { name: 'Bitcoin', value: 42, amount: '$58,275', color: '#f7931a', change: '+5.2%' },
    { name: 'Ethereum', value: 28, amount: '$38,850', color: '#627eea', change: '+3.8%' },
    { name: 'Kontour', value: 18, amount: '$24,975', color: '#9c27b0', change: '+12.4%' },
    { name: 'Others', value: 12, amount: '$16,650', color: '#757575', change: '+2.1%' },
  ];

  const aiInsights = [
    { 
      id: 1, 
      title: 'Strong Buy Signal Detected', 
      confidence: 94, 
      type: 'success', 
      time: '2 min ago',
      description: 'Multiple AI models converge on bullish BTC trend',
      impact: 'High',
      models: ['GPT-4', 'Claude', 'Gemini']
    },
    { 
      id: 2, 
      title: 'Portfolio Rebalancing Recommended', 
      confidence: 87, 
      type: 'info', 
      time: '8 min ago',
      description: 'Optimal allocation suggests increasing ETH exposure',
      impact: 'Medium',
      models: ['Quantum AI', 'DeepSeek']
    },
    { 
      id: 3, 
      title: 'Risk Alert: High Volatility Expected', 
      confidence: 91, 
      type: 'warning', 
      time: '15 min ago',
      description: 'Market indicators suggest increased volatility in next 4h',
      impact: 'High',
      models: ['Risk AI', 'Market Analyzer']
    },
  ];

  const performanceMetrics = [
    { label: 'Total Return', value: '+24.8%', change: '+2.1%', color: 'success' },
    { label: 'Sharpe Ratio', value: '2.34', change: '+0.12', color: 'info' },
    { label: 'Max Drawdown', value: '-8.2%', change: '-1.1%', color: 'warning' },
    { label: 'Win Rate', value: '73.5%', change: '+3.2%', color: 'success' },
  ];

  const activeWorkflows = [
    { id: 1, name: 'BTC Momentum Strategy', status: 'running', progress: 78, profit: '+$2,340' },
    { id: 2, name: 'ETH Arbitrage Bot', status: 'running', progress: 92, profit: '+$1,890' },
    { id: 3, name: 'DeFi Yield Optimizer', status: 'paused', progress: 45, profit: '+$567' },
    { id: 4, name: 'Risk Management AI', status: 'running', progress: 100, profit: '+$890' },
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      setAnimateNumbers(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1000);
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {[...Array(12)].map((_, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card sx={{ p: 3 }}>
                <Skeleton variant="circular" width={48} height={48} sx={{ mb: 2 }} />
                <Skeleton variant="text" width="60%" height={32} />
                <Skeleton variant="text" width="40%" height={24} />
                <Skeleton variant="rectangular" height={60} sx={{ mt: 2 }} />
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Fade in timeout={500}>
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h3" fontWeight={800} gutterBottom sx={{ 
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Welcome back, Trader! 🚀
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
              Your portfolio is performing exceptionally well today
            </Typography>
            <Stack direction="row" spacing={1}>
              <StatusChip 
                status="success" 
                icon={<CheckCircleIcon />} 
                label="All Systems Operational" 
                size="small" 
              />
              <StatusChip 
                status="info" 
                icon={<InfoIcon />} 
                label="8 AI Agents Active" 
                size="small" 
              />
              <StatusChip 
                status="warning" 
                icon={<WarningIcon />} 
                label="High Volatility" 
                size="small" 
              />
            </Stack>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button variant="outlined" startIcon={<RefreshIcon />} onClick={handleRefresh}>
              Refresh Data
            </Button>
            <Button variant="contained" startIcon={<LaunchIcon />} sx={{
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
            }}>
              Quick Trade
            </Button>
          </Box>
        </Box>
      </Fade>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { 
            title: 'Portfolio Value', 
            value: '$138,750', 
            change: '+$13,500 (10.8%)', 
            icon: <WalletIcon />, 
            color: theme.palette.success.main,
            progress: 85
          },
          { 
            title: 'Today\'s P&L', 
            value: '+$5,687', 
            change: '+4.3% vs yesterday', 
            icon: <TrendingUpIcon />, 
            color: theme.palette.info.main,
            progress: 73
          },
          { 
            title: 'AI Confidence', 
            value: '94%', 
            change: 'Strong Buy Signal', 
            icon: <AIIcon />, 
            color: theme.palette.primary.main,
            progress: 94
          },
          { 
            title: 'Active Strategies', 
            value: '12', 
            change: '4 high-performing', 
            icon: <RocketIcon />, 
            color: theme.palette.secondary.main,
            progress: 67
          },
        ].map((metric, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Grow in timeout={500 + index * 100}>
              <MetricCard>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Avatar sx={{ 
                      bgcolor: alpha(metric.color, 0.1), 
                      color: metric.color,
                      width: 56, 
                      height: 56,
                      animation: `${pulseGlowAnimation} 3s infinite`,
                    }}>
                      {metric.icon}
                    </Avatar>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        Performance
                      </Typography>
                      <CircularProgress 
                        variant="determinate" 
                        value={metric.progress} 
                        size={32}
                        thickness={4}
                        sx={{ 
                          color: metric.color,
                          '& .MuiCircularProgress-circle': {
                            strokeLinecap: 'round',
                          }
                        }}
                      />
                    </Box>
                  </Box>
                  <AnimatedNumber variant="h4" gutterBottom>
                    {metric.value}
                  </AnimatedNumber>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {metric.title}
                  </Typography>
                  <Typography variant="body2" color={metric.color} fontWeight={600}>
                    {metric.change}
                  </Typography>
                  <AdvancedProgressBar 
                    variant="determinate" 
                    value={metric.progress} 
                    sx={{ mt: 2 }}
                  />
                </CardContent>
              </MetricCard>
            </Grow>
          </Grid>
        ))}
      </Grid>

      {/* Charts and Analytics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={8}>
          <Slide in timeout={700} direction="up">
            <GlassmorphismCard>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Box>
                    <Typography variant="h5" fontWeight={700} gutterBottom>
                      Portfolio Performance
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Real-time portfolio value and trading activity
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {['1h', '24h', '7d', '30d'].map((timeframe) => (
                      <Button
                        key={timeframe}
                        size="small"
                        variant={selectedTimeframe === timeframe ? 'contained' : 'outlined'}
                        onClick={() => setSelectedTimeframe(timeframe)}
                        sx={{ minWidth: 50 }}
                      >
                        {timeframe}
                      </Button>
                    ))}
                    <IconButton onClick={handleMenuOpen}>
                      <MoreIcon />
                    </IconButton>
                  </Box>
                </Box>
                <ResponsiveContainer width="100%" height={350}>
                  <ComposedChart data={portfolioData}>
                    <defs>
                      <linearGradient id="portfolioGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.divider, 0.2)} />
                    <XAxis dataKey="name" stroke={theme.palette.text.secondary} fontSize={12} />
                    <YAxis stroke={theme.palette.text.secondary} fontSize={12} />
                    <RechartsTooltip 
                      contentStyle={{
                        backgroundColor: alpha(theme.palette.background.paper, 0.95),
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        borderRadius: 12,
                        backdropFilter: 'blur(20px)',
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke={theme.palette.primary.main}
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#portfolioGradient)" 
                    />
                    <Bar dataKey="volume" fill={alpha(theme.palette.secondary.main, 0.3)} />
                    <Line 
                      type="monotone" 
                      dataKey="trades" 
                      stroke={theme.palette.secondary.main}
                      strokeWidth={2}
                      dot={{ fill: theme.palette.secondary.main, strokeWidth: 2, r: 4 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </GlassmorphismCard>
          </Slide>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Slide in timeout={900} direction="left">
            <GlassmorphismCard sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Asset Allocation
                </Typography>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={assetAllocation}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {assetAllocation.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
                <Box sx={{ mt: 2 }}>
                  {assetAllocation.map((asset, index) => (
                    <Fade in timeout={1000 + index * 100} key={asset.name}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, p: 2, borderRadius: 2, bgcolor: alpha(asset.color, 0.05) }}>
                        <Box sx={{ width: 16, height: 16, bgcolor: asset.color, borderRadius: '50%', mr: 2 }} />
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" fontWeight={600}>
                            {asset.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {asset.amount}
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right' }}>
                          <Typography variant="body2" fontWeight={700}>
                            {asset.value}%
                          </Typography>
                          <Typography variant="caption" color={asset.change.startsWith('+') ? 'success.main' : 'error.main'}>
                            {asset.change}
                          </Typography>
                        </Box>
                      </Box>
                    </Fade>
                  ))}
                </Box>
              </CardContent>
            </GlassmorphismCard>
          </Slide>
        </Grid>
      </Grid>

      {/* AI Insights and Performance */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Zoom in timeout={1100}>
            <GlassmorphismCard>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <AutoAwesomeIcon sx={{ mr: 2, color: theme.palette.primary.main, fontSize: 28 }} />
                  <Box>
                    <Typography variant="h6" fontWeight={700}>
                      AI Insights & Recommendations
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Real-time analysis from multiple AI models
                    </Typography>
                  </Box>
                </Box>
                <List disablePadding>
                  {aiInsights.map((insight, index) => (
                    <Fade in timeout={1200 + index * 100} key={insight.id}>
                      <ListItem disablePadding sx={{ mb: 2 }}>
                        <Card sx={{ 
                          width: '100%', 
                          background: alpha(
                            insight.type === 'success' ? theme.palette.success.main : 
                            insight.type === 'warning' ? theme.palette.warning.main : 
                            theme.palette.info.main, 0.05
                          ),
                          border: `1px solid ${alpha(
                            insight.type === 'success' ? theme.palette.success.main : 
                            insight.type === 'warning' ? theme.palette.warning.main : 
                            theme.palette.info.main, 0.2
                          )}`,
                        }}>
                          <CardContent sx={{ p: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                              <Typography variant="subtitle2" fontWeight={700}>
                                {insight.title}
                              </Typography>
                              <Chip 
                                label={`${insight.confidence}%`} 
                                size="small" 
                                color={insight.type as any}
                                sx={{ fontWeight: 600 }}
                              />
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                              {insight.description}
                            </Typography>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Box sx={{ display: 'flex', gap: 0.5 }}>
                                {insight.models.map((model) => (
                                  <Chip key={model} label={model} size="small" variant="outlined" sx={{ fontSize: '0.6rem', height: 20 }} />
                                ))}
                              </Box>
                              <Typography variant="caption" color="text.secondary">
                                {insight.time} • {insight.impact} Impact
                              </Typography>
                            </Box>
                            <AdvancedProgressBar 
                              variant="determinate" 
                              value={insight.confidence} 
                              sx={{ mt: 1 }}
                            />
                          </CardContent>
                        </Card>
                      </ListItem>
                    </Fade>
                  ))}
                </List>
              </CardContent>
            </GlassmorphismCard>
          </Zoom>
        </Grid>

        <Grid item xs={12} md={6}>
          <Zoom in timeout={1300}>
            <GlassmorphismCard>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Active Workflows
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Automated trading strategies and their performance
                </Typography>
                <List disablePadding>
                  {activeWorkflows.map((workflow, index) => (
                    <Fade in timeout={1400 + index * 100} key={workflow.id}>
                      <ListItem disablePadding sx={{ mb: 2 }}>
                        <Card sx={{ width: '100%', bgcolor: alpha(theme.palette.background.paper, 0.5) }}>
                          <CardContent sx={{ p: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                              <Typography variant="subtitle2" fontWeight={600}>
                                {workflow.name}
                              </Typography>
                              <StatusChip 
                                status={workflow.status === 'running' ? 'success' : 'warning'}
                                label={workflow.status}
                                size="small"
                              />
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                              <Typography variant="body2" color="text.secondary">
                                Progress: {workflow.progress}%
                              </Typography>
                              <Typography variant="body2" fontWeight={600} color="success.main">
                                {workflow.profit}
                              </Typography>
                            </Box>
                            <AdvancedProgressBar 
                              variant="determinate" 
                              value={workflow.progress} 
                            />
                          </CardContent>
                        </Card>
                      </ListItem>
                    </Fade>
                  ))}
                </List>
              </CardContent>
            </GlassmorphismCard>
          </Zoom>
        </Grid>
      </Grid>

      {/* Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            borderRadius: 2,
            background: alpha(theme.palette.background.paper, 0.95),
            backdropFilter: 'blur(20px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }
        }}
      >
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon><TimelineIcon /></ListItemIcon>
          View Detailed Analytics
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon><AssessmentIcon /></ListItemIcon>
          Export Performance Report
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon><AnalyticsIcon /></ListItemIcon>
          Advanced Metrics
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon><RefreshIcon /></ListItemIcon>
          Refresh All Data
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default AdvancedDashboard;
