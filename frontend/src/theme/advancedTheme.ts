import { createTheme, ThemeOptions } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';

// Advanced Professional Color System
const advancedColors = {
  // Primary - Kontour Purple with enhanced gradients
  primary: {
    50: '#f3e5f5',
    100: '#e1bee7',
    200: '#ce93d8',
    300: '#ba68c8',
    400: '#ab47bc',
    500: '#9c27b0', // Main Kontour brand
    600: '#8e24aa',
    700: '#7b1fa2',
    800: '#6a1b9a',
    900: '#4a148c',
    gradient: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 50%, #4a148c 100%)',
    glassmorphism: 'linear-gradient(135deg, rgba(156, 39, 176, 0.1) 0%, rgba(123, 31, 162, 0.05) 100%)',
  },
  
  // Secondary - Premium Gold with luxury feel
  secondary: {
    50: '#fffbf0',
    100: '#fff4d9',
    200: '#ffecb3',
    300: '#ffe082',
    400: '#ffd54f',
    500: '#ffca28', // Premium gold
    600: '#ffb300',
    700: '#ff8f00',
    800: '#ff6f00',
    900: '#e65100',
    gradient: 'linear-gradient(135deg, #ffca28 0%, #ff8f00 50%, #e65100 100%)',
    glassmorphism: 'linear-gradient(135deg, rgba(255, 202, 40, 0.1) 0%, rgba(255, 143, 0, 0.05) 100%)',
  },
  
  // Accent colors for different features
  accent: {
    trading: {
      main: '#00e676',
      gradient: 'linear-gradient(135deg, #00e676 0%, #00c853 100%)',
      glassmorphism: 'linear-gradient(135deg, rgba(0, 230, 118, 0.1) 0%, rgba(0, 200, 83, 0.05) 100%)',
    },
    ai: {
      main: '#2196f3',
      gradient: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
      glassmorphism: 'linear-gradient(135deg, rgba(33, 150, 243, 0.1) 0%, rgba(25, 118, 210, 0.05) 100%)',
    },
    quantum: {
      main: '#ff5722',
      gradient: 'linear-gradient(135deg, #ff5722 0%, #d84315 100%)',
      glassmorphism: 'linear-gradient(135deg, rgba(255, 87, 34, 0.1) 0%, rgba(216, 67, 21, 0.05) 100%)',
    },
    security: {
      main: '#f44336',
      gradient: 'linear-gradient(135deg, #f44336 0%, #c62828 100%)',
      glassmorphism: 'linear-gradient(135deg, rgba(244, 67, 54, 0.1) 0%, rgba(198, 40, 40, 0.05) 100%)',
    },
  },
  
  // Neutral system with enhanced contrast
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#eeeeee',
    300: '#e0e0e0',
    400: '#bdbdbd',
    500: '#9e9e9e',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
  
  // Dark theme colors
  dark: {
    background: {
      primary: '#0a0a0a',
      secondary: '#1a1a1a',
      tertiary: '#2a2a2a',
      paper: '#1e1e1e',
      elevated: '#2d2d2d',
    },
    surface: {
      primary: '#1a1a1a',
      secondary: '#2a2a2a',
      tertiary: '#3a3a3a',
    },
    text: {
      primary: '#ffffff',
      secondary: '#b0b0b0',
      tertiary: '#808080',
    },
    border: {
      primary: '#3a3a3a',
      secondary: '#4a4a4a',
      tertiary: '#5a5a5a',
    }
  }
};

// Advanced Typography System
const advancedTypography = {
  fontFamily: [
    'Inter',
    'SF Pro Display',
    'Segoe UI',
    'Roboto',
    'Helvetica Neue',
    'Arial',
    'sans-serif'
  ].join(','),
  
  // Display typography for hero sections
  display1: {
    fontSize: '4.5rem',
    fontWeight: 800,
    lineHeight: 1.1,
    letterSpacing: '-0.03em',
  },
  display2: {
    fontSize: '3.75rem',
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: '-0.02em',
  },
  
  // Enhanced heading system
  h1: {
    fontSize: '3.5rem',
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: '-0.02em',
  },
  h2: {
    fontSize: '2.75rem',
    fontWeight: 600,
    lineHeight: 1.3,
    letterSpacing: '-0.01em',
  },
  h3: {
    fontSize: '2.25rem',
    fontWeight: 600,
    lineHeight: 1.4,
  },
  h4: {
    fontSize: '1.875rem',
    fontWeight: 600,
    lineHeight: 1.4,
  },
  h5: {
    fontSize: '1.5rem',
    fontWeight: 600,
    lineHeight: 1.5,
  },
  h6: {
    fontSize: '1.25rem',
    fontWeight: 600,
    lineHeight: 1.5,
  },
  
  // Body text with enhanced readability
  body1: {
    fontSize: '1rem',
    fontWeight: 400,
    lineHeight: 1.6,
  },
  body2: {
    fontSize: '0.875rem',
    fontWeight: 400,
    lineHeight: 1.6,
  },
  
  // UI text
  button: {
    fontSize: '0.875rem',
    fontWeight: 600,
    textTransform: 'none' as const,
    letterSpacing: '0.02em',
  },
  caption: {
    fontSize: '0.75rem',
    fontWeight: 400,
    lineHeight: 1.4,
  },
  overline: {
    fontSize: '0.75rem',
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.08em',
  },
  
  // Financial data typography
  financial: {
    price: {
      fontSize: '2rem',
      fontWeight: 700,
      fontFamily: 'SF Mono, Monaco, Consolas, monospace',
    },
    change: {
      fontSize: '0.875rem',
      fontWeight: 600,
      fontFamily: 'SF Mono, Monaco, Consolas, monospace',
    },
  }
};

// Advanced Component Overrides
const advancedComponents = {
  MuiCssBaseline: {
    styleOverrides: {
      '*': {
        boxSizing: 'border-box',
      },
      html: {
        MozOsxFontSmoothing: 'grayscale',
        WebkitFontSmoothing: 'antialiased',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100%',
        width: '100%',
        scrollBehavior: 'smooth',
      },
      body: {
        display: 'flex',
        flex: '1 1 auto',
        flexDirection: 'column',
        minHeight: '100%',
        width: '100%',
        backgroundColor: '#fafafa',
      },
      '#root': {
        display: 'flex',
        flex: '1 1 auto',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
      },
      // Custom scrollbar
      '::-webkit-scrollbar': {
        width: '8px',
        height: '8px',
      },
      '::-webkit-scrollbar-track': {
        backgroundColor: alpha(advancedColors.neutral[300], 0.1),
      },
      '::-webkit-scrollbar-thumb': {
        backgroundColor: alpha(advancedColors.primary[500], 0.3),
        borderRadius: '4px',
        '&:hover': {
          backgroundColor: alpha(advancedColors.primary[500], 0.5),
        },
      },
    },
  },
  
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: 12,
        textTransform: 'none',
        fontWeight: 600,
        fontSize: '0.875rem',
        padding: '12px 24px',
        boxShadow: 'none',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
        },
        '&:active': {
          transform: 'translateY(0)',
        },
      },
      containedPrimary: {
        background: advancedColors.primary.gradient,
        '&:hover': {
          background: advancedColors.primary.gradient,
          filter: 'brightness(1.1)',
        },
      },
      containedSecondary: {
        background: advancedColors.secondary.gradient,
        color: advancedColors.neutral[900],
        '&:hover': {
          background: advancedColors.secondary.gradient,
          filter: 'brightness(1.1)',
        },
      },
      outlined: {
        borderWidth: 2,
        '&:hover': {
          borderWidth: 2,
          backgroundColor: alpha(advancedColors.primary[500], 0.08),
        },
      },
    },
  },
  
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: 20,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        border: `1px solid ${alpha(advancedColors.neutral[300], 0.12)}`,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
        },
      },
    },
  },
  
  MuiPaper: {
    styleOverrides: {
      root: {
        borderRadius: 16,
        backgroundImage: 'none',
      },
      elevation1: {
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
      },
      elevation2: {
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
      },
      elevation3: {
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.16)',
      },
    },
  },
  
  MuiTextField: {
    styleOverrides: {
      root: {
        '& .MuiOutlinedInput-root': {
          borderRadius: 12,
          backgroundColor: alpha(advancedColors.neutral[50], 0.8),
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            backgroundColor: alpha(advancedColors.neutral[50], 1),
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: advancedColors.primary[300],
            },
          },
          '&.Mui-focused': {
            backgroundColor: alpha(advancedColors.neutral[50], 1),
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: advancedColors.primary[500],
              borderWidth: 2,
            },
          },
        },
      },
    },
  },
  
  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: 10,
        fontWeight: 500,
        fontSize: '0.75rem',
        height: 28,
      },
      colorPrimary: {
        background: advancedColors.primary.gradient,
        color: '#ffffff',
      },
      colorSecondary: {
        background: advancedColors.secondary.gradient,
        color: advancedColors.neutral[900],
      },
    },
  },
  
  MuiAppBar: {
    styleOverrides: {
      root: {
        backgroundColor: alpha('#ffffff', 0.8),
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${alpha(advancedColors.neutral[300], 0.12)}`,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
      },
    },
  },
  
  MuiDrawer: {
    styleOverrides: {
      paper: {
        backgroundColor: alpha('#ffffff', 0.95),
        backdropFilter: 'blur(20px)',
        borderRight: `1px solid ${alpha(advancedColors.neutral[300], 0.12)}`,
      },
    },
  },
  
  MuiListItemButton: {
    styleOverrides: {
      root: {
        borderRadius: 12,
        margin: '4px 8px',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          backgroundColor: alpha(advancedColors.primary[500], 0.08),
          transform: 'translateX(4px)',
        },
        '&.Mui-selected': {
          backgroundColor: alpha(advancedColors.primary[500], 0.12),
          borderLeft: `3px solid ${advancedColors.primary[500]}`,
          '&:hover': {
            backgroundColor: alpha(advancedColors.primary[500], 0.16),
          },
        },
      },
    },
  },
  
  MuiTab: {
    styleOverrides: {
      root: {
        textTransform: 'none',
        fontWeight: 600,
        fontSize: '0.875rem',
        minHeight: 48,
        borderRadius: 8,
        margin: '0 4px',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          backgroundColor: alpha(advancedColors.primary[500], 0.08),
        },
        '&.Mui-selected': {
          color: advancedColors.primary[600],
          backgroundColor: alpha(advancedColors.primary[500], 0.12),
        },
      },
    },
  },
  
  MuiTabs: {
    styleOverrides: {
      root: {
        '& .MuiTabs-flexContainer': {
          gap: 4,
        },
      },
      indicator: {
        height: 3,
        borderRadius: 3,
        background: advancedColors.primary.gradient,
      },
    },
  },
  
  MuiLinearProgress: {
    styleOverrides: {
      root: {
        borderRadius: 4,
        height: 6,
        backgroundColor: alpha(advancedColors.neutral[300], 0.3),
      },
      bar: {
        borderRadius: 4,
        background: advancedColors.primary.gradient,
      },
    },
  },
  
  MuiAvatar: {
    styleOverrides: {
      root: {
        fontWeight: 600,
      },
    },
  },
  
  MuiTooltip: {
    styleOverrides: {
      tooltip: {
        backgroundColor: alpha(advancedColors.neutral[900], 0.9),
        backdropFilter: 'blur(10px)',
        borderRadius: 8,
        fontSize: '0.75rem',
        fontWeight: 500,
      },
    },
  },
};

// Enhanced Light Theme
export const enhancedLightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: advancedColors.primary[500],
      light: advancedColors.primary[300],
      dark: advancedColors.primary[700],
      contrastText: '#ffffff',
    },
    secondary: {
      main: advancedColors.secondary[500],
      light: advancedColors.secondary[300],
      dark: advancedColors.secondary[700],
      contrastText: advancedColors.neutral[900],
    },
    error: {
      main: '#f44336',
      light: '#ef5350',
      dark: '#c62828',
    },
    warning: {
      main: '#ff9800',
      light: '#ffa726',
      dark: '#f57c00',
    },
    info: {
      main: '#2196f3',
      light: '#42a5f5',
      dark: '#1976d2',
    },
    success: {
      main: '#4caf50',
      light: '#66bb6a',
      dark: '#388e3c',
    },
    grey: advancedColors.neutral,
    background: {
      default: '#fafafa',
      paper: '#ffffff',
    },
    text: {
      primary: advancedColors.neutral[900],
      secondary: advancedColors.neutral[600],
    },
    divider: alpha(advancedColors.neutral[300], 0.12),
  },
  typography: advancedTypography,
  components: advancedComponents,
  shape: {
    borderRadius: 12,
  },
} as ThemeOptions);

// Enhanced Dark Theme
export const enhancedDarkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: advancedColors.primary[400],
      light: advancedColors.primary[300],
      dark: advancedColors.primary[600],
      contrastText: '#ffffff',
    },
    secondary: {
      main: advancedColors.secondary[400],
      light: advancedColors.secondary[300],
      dark: advancedColors.secondary[600],
      contrastText: advancedColors.neutral[900],
    },
    error: {
      main: '#ef5350',
      light: '#e57373',
      dark: '#c62828',
    },
    warning: {
      main: '#ffa726',
      light: '#ffb74d',
      dark: '#f57c00',
    },
    info: {
      main: '#42a5f5',
      light: '#64b5f6',
      dark: '#1976d2',
    },
    success: {
      main: '#66bb6a',
      light: '#81c784',
      dark: '#388e3c',
    },
    grey: advancedColors.neutral,
    background: {
      default: advancedColors.dark.background.primary,
      paper: advancedColors.dark.background.paper,
    },
    text: {
      primary: advancedColors.dark.text.primary,
      secondary: advancedColors.dark.text.secondary,
    },
    divider: alpha(advancedColors.dark.border.primary, 0.12),
  },
  typography: advancedTypography,
  components: {
    ...advancedComponents,
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(advancedColors.dark.background.paper, 0.8),
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${alpha(advancedColors.dark.border.primary, 0.12)}`,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.3)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: alpha(advancedColors.dark.background.paper, 0.95),
          backdropFilter: 'blur(20px)',
          borderRight: `1px solid ${alpha(advancedColors.dark.border.primary, 0.12)}`,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          backgroundColor: advancedColors.dark.background.secondary,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
          border: `1px solid ${alpha(advancedColors.dark.border.primary, 0.12)}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.4)',
          },
        },
      },
    },
  },
  shape: {
    borderRadius: 12,
  },
} as ThemeOptions);

export { advancedColors };
