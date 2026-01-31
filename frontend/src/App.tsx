import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { enhancedLightTheme, enhancedDarkTheme } from './theme/advancedTheme';
import EnhancedProfessionalLayout from './components/Layout/EnhancedProfessionalLayout';
import AdvancedDashboard from './components/Dashboard/AdvancedDashboard';
import AdvancedTradingInterface from './components/Trading/AdvancedTradingInterface';
import WalletInterface from './components/Wallet/WalletInterface';
import AIAgentChat from './components/AIAgent/AIAgentChat';
import AIAgentDashboard from './components/AIAgent/AIAgentDashboard';
import WorkflowDashboard from './components/Workflow/WorkflowDashboard';
import WorkflowBuilder from './components/Workflow/WorkflowBuilder';
import { Web3Provider } from './contexts/Web3Context';
import { KontourProvider } from './contexts/KontourContext';
import { IntegrationProvider } from './contexts/IntegrationContext';
import { RealtimeProvider } from './contexts/RealtimeContext';

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  const handleToggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <Web3Provider>
      <KontourProvider>
        <IntegrationProvider>
          <RealtimeProvider>
            <ThemeProvider theme={darkMode ? enhancedDarkTheme : enhancedLightTheme}>
              <CssBaseline />
              <Router>
                <EnhancedProfessionalLayout darkMode={darkMode} onToggleDarkMode={handleToggleDarkMode}>
                  <Routes>
                    <Route path="/" element={<AdvancedDashboard />} />
                    <Route path="/dashboard" element={<AdvancedDashboard />} />
                    <Route path="/trading" element={<AdvancedTradingInterface />} />
                    <Route path="/wallet" element={<WalletInterface />} />
                    <Route path="/ai-agents" element={<AIAgentChat />} />
                    <Route path="/ai-dashboard" element={<AIAgentDashboard />} />
                    <Route path="/workflows/dashboard" element={<WorkflowDashboard />} />
                    <Route path="/workflows/builder" element={<WorkflowBuilder />} />
                    <Route path="/workflows" element={<WorkflowDashboard />} />
                    <Route path="/quantum" element={<AdvancedDashboard />} />
                    <Route path="/analytics" element={<AdvancedDashboard />} />
                    <Route path="/compliance" element={<AdvancedDashboard />} />
                    <Route path="/genomics" element={<AdvancedDashboard />} />
                    <Route path="/security" element={<AdvancedDashboard />} />
                    <Route path="/reports" element={<AdvancedDashboard />} />
                    <Route path="/settings" element={<AdvancedDashboard />} />
                  </Routes>
                </EnhancedProfessionalLayout>
              </Router>
            </ThemeProvider>
          </RealtimeProvider>
        </IntegrationProvider>
      </KontourProvider>
    </Web3Provider>
  );
};

export default App;
