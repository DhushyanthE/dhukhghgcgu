import React, { useState, useEffect } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Chip,
  Divider,
  useTheme,
  useMediaQuery,
  Switch,
  FormControlLabel,
  Tooltip,
  Button,
  Card,
  CardContent,
  Grid,
  Collapse,
  Fade,
  Slide,
  Zoom,
  Backdrop,
  CircularProgress,
  LinearProgress
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  TrendingUp as TradingIcon,
  AccountBalanceWallet as WalletIcon,
  Psychology as AIIcon,
  Science as QuantumIcon,
  Security as SecurityIcon,
  Analytics as AnalyticsIcon,
  Settings as SettingsIcon,
  Notifications as NotificationsIcon,
  AccountCircle as AccountIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  Timeline as WorkflowIcon,
  Build as BuilderIcon,
  Assessment as ReportsIcon,
  Support as SupportIcon,
  ExitToApp as LogoutIcon,
  Language as LanguageIcon,
  Gavel as ComplianceIcon,
  Biotech as GenomicsIcon,
  ExpandLess,
  ExpandMore,
  Circle as CircleIcon,
  FiberManualRecord as DotIcon,
  Speed as SpeedIcon,
  Shield as ShieldIcon,
  AutoAwesome as AutoAwesomeIcon,
  Rocket as RocketIcon
} from '@mui/icons-material';
import { styled, alpha, keyframes } from '@mui/material/styles';
import { useLocation, useNavigate } from 'react-router-dom';

const DRAWER_WIDTH = 300;

// Advanced Animations
const pulseAnimation = keyframes`
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
`;

const slideInAnimation = keyframes`
  from { transform: translateX(-100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const floatAnimation = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
`;

// Enhanced Styled Components
const StyledAppBar = styled(AppBar)(({ theme }) => ({
  zIndex: theme.zIndex.drawer + 1,
  backgroundColor: alpha(theme.palette.background.paper, 0.8),
  backdropFilter: 'blur(20px)',
  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
  boxShadow: '0 1px 20px rgba(0, 0, 0, 0.05)',
  color: theme.palette.text.primary,
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
}));

const StyledDrawer = styled(Drawer)(({ theme }) => ({
  width: DRAWER_WIDTH,
  flexShrink: 0,
  '& .MuiDrawer-paper': {
    width: DRAWER_WIDTH,
    boxSizing: 'border-box',
    backgroundColor: alpha(theme.palette.background.paper, 0.95),
    backdropFilter: 'blur(20px)',
    borderRight: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
    background: `linear-gradient(180deg, ${alpha(theme.palette.background.paper, 0.95)} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`,
  },
}));

const LogoContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(3, 2),
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
  color: theme.palette.primary.contrastText,
  margin: theme.spacing(1),
  borderRadius: 20,
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `radial-gradient(circle at 30% 30%, ${alpha('#ffffff', 0.2)} 0%, transparent 50%)`,
    pointerEvents: 'none',
  },
}));

const NavSection = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1, 2),
  marginTop: theme.spacing(2),
}));

const SectionTitle = styled(Typography)(({ theme }) => ({
  fontSize: '0.75rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.1em',
  color: theme.palette.text.secondary,
  marginBottom: theme.spacing(1),
  marginLeft: theme.spacing(2),
  position: 'relative',
  '&::after': {
    content: '""',
    position: 'absolute',
    bottom: -4,
    left: 0,
    width: 20,
    height: 2,
    background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, transparent 100%)`,
    borderRadius: 1,
  },
}));

const StyledListItemButton = styled(ListItemButton)(({ theme }) => ({
  borderRadius: 16,
  margin: theme.spacing(0.5, 0),
  padding: theme.spacing(1.5, 2),
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    width: 0,
    height: '100%',
    background: `linear-gradient(90deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
    transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    zIndex: 0,
  },
  '&:hover': {
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
    transform: 'translateX(8px)',
    '&::before': {
      width: '100%',
    },
  },
  '&.Mui-selected': {
    backgroundColor: alpha(theme.palette.primary.main, 0.12),
    borderLeft: `4px solid ${theme.palette.primary.main}`,
    transform: 'translateX(4px)',
    '&::before': {
      width: '100%',
    },
    '&:hover': {
      backgroundColor: alpha(theme.palette.primary.main, 0.16),
      transform: 'translateX(8px)',
    },
  },
  '& .MuiListItemIcon-root': {
    zIndex: 1,
  },
  '& .MuiListItemText-root': {
    zIndex: 1,
  },
}));

const StatusIndicator = styled(Box)<{ status: 'online' | 'offline' | 'busy' | 'maintenance' }>(({ theme, status }) => ({
  width: 10,
  height: 10,
  borderRadius: '50%',
  backgroundColor: 
    status === 'online' ? theme.palette.success.main : 
    status === 'busy' ? theme.palette.warning.main : 
    status === 'maintenance' ? theme.palette.info.main :
    theme.palette.error.main,
  marginLeft: 'auto',
  animation: status === 'online' ? `${pulseAnimation} 2s infinite` : 'none',
  boxShadow: `0 0 10px ${
    status === 'online' ? theme.palette.success.main : 
    status === 'busy' ? theme.palette.warning.main : 
    status === 'maintenance' ? theme.palette.info.main :
    theme.palette.error.main
  }`,
}));

const MainContent = styled(Box)(({ theme }) => ({
  flexGrow: 1,
  padding: theme.spacing(3),
  marginLeft: DRAWER_WIDTH,
  minHeight: '100vh',
  backgroundColor: theme.palette.background.default,
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  [theme.breakpoints.down('lg')]: {
    marginLeft: 0,
  },
}));

const UserProfileCard = styled(Card)(({ theme }) => ({
  margin: theme.spacing(2),
  background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`,
  backdropFilter: 'blur(10px)',
  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
  borderRadius: 20,
  overflow: 'hidden',
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `radial-gradient(circle at 80% 20%, ${alpha(theme.palette.secondary.main, 0.1)} 0%, transparent 50%)`,
    pointerEvents: 'none',
  },
}));

const NotificationBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`,
    color: theme.palette.error.contrastText,
    fontWeight: 600,
    fontSize: '0.75rem',
    animation: `${pulseAnimation} 2s infinite`,
  },
}));

const QuickStatsCard = styled(Card)(({ theme }) => ({
  background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)} 0%, ${alpha(theme.palette.background.paper, 0.6)} 100%)`,
  backdropFilter: 'blur(20px)',
  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  borderRadius: 16,
  padding: theme.spacing(2),
  margin: theme.spacing(1, 2),
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: `0 8px 30px ${alpha(theme.palette.primary.main, 0.15)}`,
  },
}));

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
  status?: 'online' | 'offline' | 'busy' | 'maintenance';
  children?: NavigationItem[];
  color?: string;
}

const navigationItems: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <DashboardIcon />,
    path: '/dashboard',
    status: 'online',
    color: '#2196f3',
  },
  {
    id: 'trading',
    label: 'Trading Hub',
    icon: <TradingIcon />,
    path: '/trading',
    badge: 5,
    status: 'online',
    color: '#4caf50',
  },
  {
    id: 'wallet',
    label: 'Smart Wallet',
    icon: <WalletIcon />,
    path: '/wallet',
    status: 'online',
    color: '#ff9800',
  },
  {
    id: 'ai-agents',
    label: 'AI Agents',
    icon: <AIIcon />,
    path: '/ai-agents',
    status: 'online',
    badge: 3,
    color: '#9c27b0',
  },
  {
    id: 'workflows',
    label: 'Workflows',
    icon: <WorkflowIcon />,
    path: '/workflows',
    status: 'online',
    color: '#00bcd4',
    children: [
      {
        id: 'workflow-dashboard',
        label: 'Dashboard',
        icon: <DashboardIcon />,
        path: '/workflows/dashboard',
        status: 'online',
      },
      {
        id: 'workflow-builder',
        label: 'Builder',
        icon: <BuilderIcon />,
        path: '/workflows/builder',
        status: 'online',
      },
    ],
  },
  {
    id: 'quantum',
    label: 'Quantum Lab',
    icon: <QuantumIcon />,
    path: '/quantum',
    status: 'online',
    color: '#ff5722',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: <AnalyticsIcon />,
    path: '/analytics',
    status: 'online',
    color: '#795548',
  },
  {
    id: 'compliance',
    label: 'Compliance',
    icon: <ComplianceIcon />,
    path: '/compliance',
    status: 'online',
    color: '#607d8b',
  },
  {
    id: 'genomics',
    label: 'Genomics DeFi',
    icon: <GenomicsIcon />,
    path: '/genomics',
    status: 'online',
    color: '#8bc34a',
  },
  {
    id: 'security',
    label: 'Security Center',
    icon: <SecurityIcon />,
    path: '/security',
    status: 'online',
    color: '#f44336',
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: <ReportsIcon />,
    path: '/reports',
    status: 'online',
    color: '#673ab7',
  },
];

interface EnhancedProfessionalLayoutProps {
  children: React.ReactNode;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const EnhancedProfessionalLayout: React.FC<EnhancedProfessionalLayoutProps> = ({
  children,
  darkMode,
  onToggleDarkMode,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const location = useLocation();
  const navigate = useNavigate();
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuAnchor, setAccountMenuAnchor] = useState<null | HTMLElement>(null);
  const [notificationMenuAnchor, setNotificationMenuAnchor] = useState<null | HTMLElement>(null);
  const [expandedItems, setExpandedItems] = useState<string[]>(['workflows']);
  const [loading, setLoading] = useState(false);
  
  const [notifications] = useState([
    { id: 1, title: 'Trading Signal', message: 'BTC bullish breakout detected', time: '2 min ago', type: 'success', priority: 'high' },
    { id: 2, title: 'AI Analysis', message: 'Portfolio optimization complete', time: '5 min ago', type: 'info', priority: 'medium' },
    { id: 3, title: 'Security Alert', message: 'New login from unknown device', time: '10 min ago', type: 'warning', priority: 'high' },
    { id: 4, title: 'Quantum Update', message: 'Quantum algorithm improved', time: '1 hour ago', type: 'info', priority: 'low' },
  ]);

  const [quickStats] = useState({
    portfolioValue: '$127,450',
    dailyPnL: '+$3,240',
    activeAI: 8,
    runningWorkflows: 12,
    securityScore: 98.5,
    quantumJobs: 3,
  });

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleAccountMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAccountMenuAnchor(event.currentTarget);
  };

  const handleAccountMenuClose = () => {
    setAccountMenuAnchor(null);
  };

  const handleNotificationMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationMenuAnchor(event.currentTarget);
  };

  const handleNotificationMenuClose = () => {
    setNotificationMenuAnchor(null);
  };

  const handleNavigation = (path: string) => {
    setLoading(true);
    setTimeout(() => {
      navigate(path);
      setLoading(false);
      if (isMobile) {
        setMobileOpen(false);
      }
    }, 300);
  };

  const handleExpandClick = (itemId: string) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const renderNavigationItems = (items: NavigationItem[], level = 0) => {
    return items.map((item) => (
      <React.Fragment key={item.id}>
        <Fade in timeout={300 + level * 100}>
          <div>
            <StyledListItemButton
              selected={location.pathname === item.path}
              onClick={() => item.children ? handleExpandClick(item.id) : handleNavigation(item.path)}
              sx={{ 
                pl: 2 + level * 2,
                animation: `${slideInAnimation} 0.5s ease-out ${level * 0.1}s both`,
              }}
            >
              <ListItemIcon sx={{ 
                color: item.color || 'inherit', 
                minWidth: 40,
                '& svg': {
                  filter: `drop-shadow(0 0 8px ${alpha(item.color || theme.palette.primary.main, 0.3)})`,
                }
              }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: '0.875rem',
                  fontWeight: location.pathname === item.path ? 600 : 500,
                }}
              />
              {item.badge && (
                <NotificationBadge badgeContent={item.badge} color="error" />
              )}
              {item.status && !item.children && (
                <StatusIndicator status={item.status} />
              )}
              {item.children && (
                expandedItems.includes(item.id) ? <ExpandLess /> : <ExpandMore />
              )}
            </StyledListItemButton>
          </div>
        </Fade>
        {item.children && (
          <Collapse in={expandedItems.includes(item.id)} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {renderNavigationItems(item.children, level + 1)}
            </List>
          </Collapse>
        )}
      </React.Fragment>
    ));
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Logo */}
      <Zoom in timeout={500}>
        <LogoContainer>
          <Avatar sx={{ 
            width: 40, 
            height: 40, 
            mr: 2, 
            background: 'linear-gradient(135deg, #ffffff20 0%, #ffffff10 100%)',
            animation: `${floatAnimation} 3s ease-in-out infinite`,
          }}>
            💎
          </Avatar>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
              Kontour Coin
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              Professional Platform
            </Typography>
          </Box>
        </LogoContainer>
      </Zoom>

      {/* User Profile */}
      <Slide in timeout={700} direction="right">
        <UserProfileCard>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Avatar sx={{ 
                width: 48, 
                height: 48, 
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                fontWeight: 700,
              }}>
                U
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2" fontWeight={600}>
                  Professional Trader
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Premium Account
                </Typography>
              </Box>
              <Chip 
                label="PRO" 
                size="small" 
                sx={{ 
                  background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
                  color: theme.palette.secondary.contrastText,
                  fontWeight: 700,
                }}
              />
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={85} 
              sx={{ 
                height: 6, 
                borderRadius: 3,
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                '& .MuiLinearProgress-bar': {
                  background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                }
              }} 
            />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
              Account Level: 85%
            </Typography>
          </CardContent>
        </UserProfileCard>
      </Slide>

      {/* Quick Stats */}
      <QuickStatsCard>
        <Grid container spacing={1}>
          <Grid item xs={6}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" fontWeight={700} color="primary">
                {quickStats.portfolioValue}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Portfolio
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" fontWeight={700} color="success.main">
                {quickStats.dailyPnL}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                24h P&L
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </QuickStatsCard>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflow: 'auto', px: 1 }}>
        <NavSection>
          <SectionTitle>Main Platform</SectionTitle>
          <List disablePadding>
            {renderNavigationItems(navigationItems.slice(0, 4))}
          </List>
        </NavSection>

        <NavSection>
          <SectionTitle>Advanced Tools</SectionTitle>
          <List disablePadding>
            {renderNavigationItems(navigationItems.slice(4, 8))}
          </List>
        </NavSection>

        <NavSection>
          <SectionTitle>Enterprise</SectionTitle>
          <List disablePadding>
            {renderNavigationItems(navigationItems.slice(8))}
          </List>
        </NavSection>
      </Box>

      {/* Settings */}
      <Box sx={{ p: 2, borderTop: `1px solid ${alpha(theme.palette.divider, 0.08)}` }}>
        <FormControlLabel
          control={
            <Switch
              checked={darkMode}
              onChange={onToggleDarkMode}
              icon={<LightModeIcon />}
              checkedIcon={<DarkModeIcon />}
            />
          }
          label={
            <Typography variant="body2" fontWeight={500}>
              {darkMode ? 'Dark Mode' : 'Light Mode'}
            </Typography>
          }
          sx={{ mb: 1 }}
        />
        <StyledListItemButton onClick={() => handleNavigation('/settings')}>
          <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
            <SettingsIcon />
          </ListItemIcon>
          <ListItemText 
            primary="Settings" 
            primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 500 }}
          />
        </StyledListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      {/* Loading Backdrop */}
      <Backdrop
        sx={{ color: '#fff', zIndex: theme.zIndex.drawer + 2 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>

      {/* App Bar */}
      <StyledAppBar position="fixed">
        <Toolbar>
          {isMobile && (
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
            💎 Kontour Professional Platform
          </Typography>

          {/* Market Status */}
          <Chip
            icon={<CircleIcon sx={{ fontSize: '12px !important' }} />}
            label="Markets Open"
            color="success"
            size="small"
            sx={{ mr: 2, fontWeight: 600 }}
          />

          {/* Quick Actions */}
          <Button
            variant="outlined"
            size="small"
            startIcon={<SpeedIcon />}
            sx={{ mr: 2, display: { xs: 'none', sm: 'flex' } }}
          >
            Quick Trade
          </Button>

          {/* Notifications */}
          <Tooltip title="Notifications">
            <IconButton color="inherit" onClick={handleNotificationMenuOpen}>
              <NotificationBadge badgeContent={notifications.filter(n => n.priority === 'high').length} color="error">
                <NotificationsIcon />
              </NotificationBadge>
            </IconButton>
          </Tooltip>

          {/* Account Menu */}
          <Tooltip title="Account">
            <IconButton color="inherit" onClick={handleAccountMenuOpen} sx={{ ml: 1 }}>
              <Avatar sx={{ 
                width: 32, 
                height: 32, 
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                fontSize: '0.875rem',
                fontWeight: 700,
              }}>
                U
              </Avatar>
            </IconButton>
          </Tooltip>
        </Toolbar>
      </StyledAppBar>

      {/* Navigation Drawer */}
      <Box component="nav">
        {isMobile ? (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{ keepMounted: true }}
            sx={{
              '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH },
            }}
          >
            {drawerContent}
          </Drawer>
        ) : (
          <StyledDrawer variant="permanent" open>
            {drawerContent}
          </StyledDrawer>
        )}
      </Box>

      {/* Main Content */}
      <MainContent component="main">
        <Toolbar />
        <Fade in timeout={500}>
          <div>
            {children}
          </div>
        </Fade>
      </MainContent>

      {/* Account Menu */}
      <Menu
        anchorEl={accountMenuAnchor}
        open={Boolean(accountMenuAnchor)}
        onClose={handleAccountMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{
          sx: {
            mt: 1,
            borderRadius: 2,
            minWidth: 200,
            background: alpha(theme.palette.background.paper, 0.95),
            backdropFilter: 'blur(20px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }
        }}
      >
        <MenuItem onClick={handleAccountMenuClose}>
          <ListItemIcon><AccountIcon /></ListItemIcon>
          Profile Settings
        </MenuItem>
        <MenuItem onClick={handleAccountMenuClose}>
          <ListItemIcon><SettingsIcon /></ListItemIcon>
          Preferences
        </MenuItem>
        <MenuItem onClick={handleAccountMenuClose}>
          <ListItemIcon><SupportIcon /></ListItemIcon>
          Help & Support
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleAccountMenuClose}>
          <ListItemIcon><LogoutIcon /></ListItemIcon>
          Sign Out
        </MenuItem>
      </Menu>

      {/* Notifications Menu */}
      <Menu
        anchorEl={notificationMenuAnchor}
        open={Boolean(notificationMenuAnchor)}
        onClose={handleNotificationMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ 
          sx: { 
            width: 380, 
            maxHeight: 500,
            mt: 1,
            borderRadius: 2,
            background: alpha(theme.palette.background.paper, 0.95),
            backdropFilter: 'blur(20px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          } 
        }}
      >
        <Box sx={{ p: 2, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
          <Typography variant="h6" fontWeight={600}>
            Notifications
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {notifications.length} new notifications
          </Typography>
        </Box>
        {notifications.map((notification) => (
          <MenuItem key={notification.id} onClick={handleNotificationMenuClose} sx={{ py: 2 }}>
            <ListItemIcon>
              <Avatar sx={{ 
                width: 32, 
                height: 32,
                bgcolor: notification.type === 'success' ? 'success.main' : 
                         notification.type === 'warning' ? 'warning.main' : 
                         notification.type === 'error' ? 'error.main' : 'info.main',
                fontSize: '0.75rem'
              }}>
                {notification.type === 'success' ? '✓' : 
                 notification.type === 'warning' ? '⚠' : 
                 notification.type === 'error' ? '✕' : 'ℹ'}
              </Avatar>
            </ListItemIcon>
            <Box sx={{ width: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle2" fontWeight={600}>
                  {notification.title}
                </Typography>
                <Chip 
                  label={notification.priority} 
                  size="small" 
                  color={notification.priority === 'high' ? 'error' : notification.priority === 'medium' ? 'warning' : 'default'}
                  sx={{ fontSize: '0.6rem', height: 20 }}
                />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {notification.message}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {notification.time}
              </Typography>
            </Box>
          </MenuItem>
        ))}
        <Divider />
        <MenuItem onClick={handleNotificationMenuClose} sx={{ justifyContent: 'center' }}>
          <Typography variant="body2" color="primary" fontWeight={600}>
            View All Notifications
          </Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default EnhancedProfessionalLayout;
