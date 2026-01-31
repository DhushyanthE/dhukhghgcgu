import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import axios from 'axios';
import { Web3Context } from './Web3Context';

// API base URL
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8010';

// Types
interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  created_at: string;
}

interface AuthToken {
  access_token: string;
  token_type: string;
  expires_at: number;
}

interface DashboardData {
  user_id: string;
  wallet_balance: string;
  recent_transactions: any[];
  active_workflows: any[];
  quantum_stats: any;
  genomic_stats: any;
  blockchain_stats: any;
}

interface WorkflowRequest {
  workflow_type: string;
  parameters: any;
}

interface GenomicDataRequest {
  file_path: string;
  metadata: any;
  price: number;
}

interface QuantumComputeRequest {
  algorithm: string;
  parameters: any;
  quantum_credits: number;
}

interface TransactionRequest {
  to_address: string;
  amount: string;
}

interface IntegrationContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  dashboardData: DashboardData | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  getDashboardData: () => Promise<DashboardData | null>;
  createWorkflow: (request: WorkflowRequest) => Promise<any>;
  getWorkflow: (workflowId: string) => Promise<any>;
  registerGenomicData: (request: GenomicDataRequest) => Promise<any>;
  submitQuantumComputation: (request: QuantumComputeRequest) => Promise<any>;
  getWalletBalance: () => Promise<any>;
  sendTokens: (request: TransactionRequest) => Promise<any>;
  getTransactions: (limit?: number, offset?: number) => Promise<any[]>;
}

const defaultContext: IntegrationContextType = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  dashboardData: null,
  login: async () => false,
  register: async () => false,
  logout: () => {},
  getDashboardData: async () => null,
  createWorkflow: async () => ({}),
  getWorkflow: async () => ({}),
  registerGenomicData: async () => ({}),
  submitQuantumComputation: async () => ({}),
  getWalletBalance: async () => ({}),
  sendTokens: async () => ({}),
  getTransactions: async () => []
};

export const IntegrationContext = createContext<IntegrationContextType>(defaultContext);

interface IntegrationProviderProps {
  children: ReactNode;
}

export const IntegrationProvider: React.FC<IntegrationProviderProps> = ({ children }) => {
  const { account } = useContext(Web3Context);
  
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  
  // Initialize from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem('kontour_token');
    const storedUser = localStorage.getItem('kontour_user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
      
      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
  }, []);
  
  // Create axios instance with auth header
  const api = axios.create({
    baseURL: API_URL,
    headers: {
      'Content-Type': 'application/json'
    }
  });
  
  // Add auth token to requests if available
  api.interceptors.request.use(
    (config) => {
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );
  
  // Handle authentication errors
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        // Token expired or invalid, log out
        logout();
      }
      return Promise.reject(error);
    }
  );
  
  // Login
  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await axios.post<AuthToken>(`${API_URL}/auth/login`, {
        username,
        password
      });
      
      const { access_token } = response.data;
      
      // Get user profile
      const profileResponse = await axios.get<User>(`${API_URL}/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${access_token}`
        }
      });
      
      // Store token and user in localStorage
      localStorage.setItem('kontour_token', access_token);
      localStorage.setItem('kontour_user', JSON.stringify(profileResponse.data));
      
      // Update state
      setToken(access_token);
      setUser(profileResponse.data);
      setIsAuthenticated(true);
      
      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      setIsLoading(false);
      return true;
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.response?.data?.detail || 'Failed to login. Please try again.');
      setIsLoading(false);
      return false;
    }
  };
  
  // Register
  const register = async (username: string, email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await axios.post<AuthToken>(`${API_URL}/auth/register`, {
        username,
        email,
        password
      });
      
      const { access_token } = response.data;
      
      // Get user profile
      const profileResponse = await axios.get<User>(`${API_URL}/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${access_token}`
        }
      });
      
      // Store token and user in localStorage
      localStorage.setItem('kontour_token', access_token);
      localStorage.setItem('kontour_user', JSON.stringify(profileResponse.data));
      
      // Update state
      setToken(access_token);
      setUser(profileResponse.data);
      setIsAuthenticated(true);
      
      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      setIsLoading(false);
      return true;
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.response?.data?.detail || 'Failed to register. Please try again.');
      setIsLoading(false);
      return false;
    }
  };
  
  // Logout
  const logout = () => {
    // Remove token and user from localStorage
    localStorage.removeItem('kontour_token');
    localStorage.removeItem('kontour_user');
    
    // Update state
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setDashboardData(null);
    
    // Remove axios default header
    delete axios.defaults.headers.common['Authorization'];
  };
  
  // Get dashboard data
  const getDashboardData = async (): Promise<DashboardData | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.get<DashboardData>('/dashboard');
      
      setDashboardData(response.data);
      setIsLoading(false);
      
      return response.data;
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.detail || 'Failed to fetch dashboard data. Please try again.');
      setIsLoading(false);
      return null;
    }
  };
  
  // Create workflow
  const createWorkflow = async (request: WorkflowRequest): Promise<any> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.post('/workflows', request);
      
      setIsLoading(false);
      return response.data;
    } catch (err: any) {
      console.error('Error creating workflow:', err);
      setError(err.response?.data?.detail || 'Failed to create workflow. Please try again.');
      setIsLoading(false);
      throw err;
    }
  };
  
  // Get workflow
  const getWorkflow = async (workflowId: string): Promise<any> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.get(`/workflows/${workflowId}`);
      
      setIsLoading(false);
      return response.data;
    } catch (err: any) {
      console.error('Error fetching workflow:', err);
      setError(err.response?.data?.detail || 'Failed to fetch workflow. Please try again.');
      setIsLoading(false);
      throw err;
    }
  };
  
  // Register genomic data
  const registerGenomicData = async (request: GenomicDataRequest): Promise<any> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.post('/genomic/register', request);
      
      setIsLoading(false);
      return response.data;
    } catch (err: any) {
      console.error('Error registering genomic data:', err);
      setError(err.response?.data?.detail || 'Failed to register genomic data. Please try again.');
      setIsLoading(false);
      throw err;
    }
  };
  
  // Submit quantum computation
  const submitQuantumComputation = async (request: QuantumComputeRequest): Promise<any> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.post('/quantum/compute', request);
      
      setIsLoading(false);
      return response.data;
    } catch (err: any) {
      console.error('Error submitting quantum computation:', err);
      setError(err.response?.data?.detail || 'Failed to submit quantum computation. Please try again.');
      setIsLoading(false);
      throw err;
    }
  };
  
  // Get wallet balance
  const getWalletBalance = async (): Promise<any> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.get('/wallet/balance');
      
      setIsLoading(false);
      return response.data;
    } catch (err: any) {
      console.error('Error fetching wallet balance:', err);
      setError(err.response?.data?.detail || 'Failed to fetch wallet balance. Please try again.');
      setIsLoading(false);
      throw err;
    }
  };
  
  // Send tokens
  const sendTokens = async (request: TransactionRequest): Promise<any> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.post('/wallet/send', request);
      
      setIsLoading(false);
      return response.data;
    } catch (err: any) {
      console.error('Error sending tokens:', err);
      setError(err.response?.data?.detail || 'Failed to send tokens. Please try again.');
      setIsLoading(false);
      throw err;
    }
  };
  
  // Get transactions
  const getTransactions = async (limit = 20, offset = 0): Promise<any[]> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.get('/wallet/transactions', {
        params: { limit, offset }
      });
      
      setIsLoading(false);
      return response.data;
    } catch (err: any) {
      console.error('Error fetching transactions:', err);
      setError(err.response?.data?.detail || 'Failed to fetch transactions. Please try again.');
      setIsLoading(false);
      return [];
    }
  };
  
  const contextValue: IntegrationContextType = {
    user,
    isAuthenticated,
    isLoading,
    error,
    dashboardData,
    login,
    register,
    logout,
    getDashboardData,
    createWorkflow,
    getWorkflow,
    registerGenomicData,
    submitQuantumComputation,
    getWalletBalance,
    sendTokens,
    getTransactions
  };
  
  return (
    <IntegrationContext.Provider value={contextValue}>
      {children}
    </IntegrationContext.Provider>
  );
};

export default IntegrationProvider;