import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Alert,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Add as AddIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Refresh as RefreshIcon,
  AccountBalanceWallet as WalletIcon,
  SwapHoriz as SwapIcon,
  Bridge as BridgeIcon,
  SmartToy as AIIcon,
  ExpandMore as ExpandMoreIcon,
  Timeline as TimelineIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';
import { io, Socket } from 'socket.io-client';

// Types
interface Workflow {
  workflow_id: string;
  workflow_type: string;
  ai_agent_ids: string[];
  blockchain_networks: string[];
  parameters: any;
  status: string;
  created_at: number;
  steps: WorkflowStep[];
  results: any;
}

interface WorkflowStep {
  step: string;
  agent_id?: string;
  network?: string;
  result: any;
  timestamp: number;
}

interface Transaction {
  tx_hash: string;
  from_address: string;
  to_address: string;
  amount: number;
  network: string;
  status: string;
  ai_agent_id?: string;
  quantum_secured: boolean;
  timestamp: number;
}

interface AIDecision {
  agent_id: string;
  decision_type: string;
  confidence: number;
  blockchain_action: string;
  risk_score: number;
  timestamp: number;
}

const WEB3_AI_SERVICE_URL = 'http://localhost:8090';

const Web3AIWorkflowDashboard: React.FC = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [aiDecisions, setAIDecisions] = useState<AIDecision[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  
  // Dialog states
  const [createWorkflowOpen, setCreateWorkflowOpen] = useState(false);
  const [createTransactionOpen, setCreateTransactionOpen] = useState(false);
  
  // Form states
  const [newWorkflow, setNewWorkflow] = useState({
    workflow_type: 'ai_trading',
    ai_agent_ids: [''],
    blockchain_networks: ['kontour_mainnet'],
    parameters: {},
    auto_execute: false
  });
  
  const [newTransaction, setNewTransaction] = useState({
    network: 'kontour_mainnet',
    transaction_type: 'transfer',
    from_address: '',
    to_address: '',
    amount: 0,
    ai_agent_id: '',
    quantum_secure: false
  });

  useEffect(() => {
    loadData();
    
    // Setup WebSocket connection
    const newSocket = io(WEB3_AI_SERVICE_URL);
    setSocket(newSocket);
    
    newSocket.on('blockchain_status', (data) => {
      // Handle real-time updates
      console.log('Blockchain status update:', data);
    });
    
    return () => {
      newSocket.close();
    };
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load workflows
      const workflowsResponse = await fetch(`${WEB3_AI_SERVICE_URL}/workflows`);
      const workflowsData = await workflowsResponse.json();
      setWorkflows(workflowsData.workflows);
      
      // Load transactions
      const transactionsResponse = await fetch(`${WEB3_AI_SERVICE_URL}/transactions`);
      const transactionsData = await transactionsResponse.json();
      setTransactions(transactionsData.transactions);
      
      // Load AI decisions
      const decisionsResponse = await fetch(`${WEB3_AI_SERVICE_URL}/ai-decisions`);
      const decisionsData = await decisionsResponse.json();
      setAIDecisions(decisionsData.decisions);
      
      setError(null);
    } catch (err) {
      setError('Failed to load data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const createWorkflow = async () => {
    try {
      const response = await fetch(`${WEB3_AI_SERVICE_URL}/ai-workflow`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newWorkflow),
      });
      
      if (response.ok) {
        setCreateWorkflowOpen(false);
        setNewWorkflow({
          workflow_type: 'ai_trading',
          ai_agent_ids: [''],
          blockchain_networks: ['kontour_mainnet'],
          parameters: {},
          auto_execute: false
        });
        loadData();
      } else {
        setError('Failed to create workflow');
      }
    } catch (err) {
      setError('Failed to create workflow');
      console.error('Error creating workflow:', err);
    }
  };

  const executeWorkflow = async (workflowId: string) => {
    try {
      const response = await fetch(`${WEB3_AI_SERVICE_URL}/workflows/${workflowId}/execute`, {
        method: 'POST',
      });
      
      if (response.ok) {
        loadData();
      } else {
        setError('Failed to execute workflow');
      }
    } catch (err) {
      setError('Failed to execute workflow');
      console.error('Error executing workflow:', err);
    }
  };

  const createTransaction = async () => {
    try {
      const response = await fetch(`${WEB3_AI_SERVICE_URL}/transaction`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTransaction),
      });
      
      if (response.ok) {
        setCreateTransactionOpen(false);
        setNewTransaction({
          network: 'kontour_mainnet',
          transaction_type: 'transfer',
          from_address: '',
          to_address: '',
          amount: 0,
          ai_agent_id: '',
          quantum_secure: false
        });
        loadData();
      } else {
        setError('Failed to create transaction');
      }
    } catch (err) {
      setError('Failed to create transaction');
      console.error('Error creating transaction:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'processing':
        return 'warning';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const getWorkflowIcon = (type: string) => {
    switch (type) {
      case 'ai_trading':
        return <TrendingUpIcon />;
      case 'cross_chain_arbitrage':
        return <BridgeIcon />;
      case 'defi_yield_farming':
        return <SwapIcon />;
      default:
        return <AIIcon />;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          🌐 Web3 AI Workflow Dashboard
        </Typography>
        <Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateWorkflowOpen(true)}
            sx={{ mr: 1 }}
          >
            Create Workflow
          </Button>
          <Button
            variant="outlined"
            startIcon={<WalletIcon />}
            onClick={() => setCreateTransactionOpen(true)}
            sx={{ mr: 1 }}
          >
            New Transaction
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadData}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Active Workflows
              </Typography>
              <Typography variant="h4">
                {workflows.filter(w => w.status === 'processing').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Total Transactions
              </Typography>
              <Typography variant="h4">
                {transactions.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                AI Decisions
              </Typography>
              <Typography variant="h4">
                {aiDecisions.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Success Rate
              </Typography>
              <Typography variant="h4">
                {workflows.length > 0 
                  ? ((workflows.filter(w => w.status === 'completed').length / workflows.length) * 100).toFixed(1)
                  : 0}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Workflows List */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                AI Workflows ({workflows.length})
              </Typography>
              {workflows.map((workflow) => (
                <Accordion key={workflow.workflow_id} sx={{ mb: 1 }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                      {getWorkflowIcon(workflow.workflow_type)}
                      <Box sx={{ ml: 2, flexGrow: 1 }}>
                        <Typography variant="subtitle1">
                          {workflow.workflow_type.replace('_', ' ').toUpperCase()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {workflow.workflow_id.substring(0, 8)}... • {workflow.blockchain_networks.join(', ')}
                        </Typography>
                      </Box>
                      <Chip
                        label={workflow.status}
                        size="small"
                        color={getStatusColor(workflow.status) as any}
                        sx={{ mr: 2 }}
                      />
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          executeWorkflow(workflow.workflow_id);
                        }}
                        disabled={workflow.status === 'processing'}
                      >
                        <PlayIcon />
                      </IconButton>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        Workflow Steps
                      </Typography>
                      <Stepper orientation="vertical">
                        {workflow.steps.map((step, index) => (
                          <Step key={index} active={true} completed={true}>
                            <StepLabel>
                              {step.step.replace('_', ' ')}
                            </StepLabel>
                            <StepContent>
                              <Typography variant="body2" color="text.secondary">
                                {step.agent_id && `Agent: ${step.agent_id.substring(0, 8)}...`}
                                {step.network && ` • Network: ${step.network}`}
                              </Typography>
                            </StepContent>
                          </Step>
                        ))}
                      </Stepper>
                      
                      {workflow.results && Object.keys(workflow.results).length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="subtitle2" gutterBottom>
                            Results
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            {Object.entries(workflow.results).map(([key, value]) => (
                              <Chip
                                key={key}
                                label={`${key}: ${value}`}
                                size="small"
                                variant="outlined"
                              />
                            ))}
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </AccordionDetails>
                </Accordion>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Transactions */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Transactions
              </Typography>
              {transactions.slice(0, 10).map((tx) => (
                <Box key={tx.tx_hash} sx={{ mb: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  <Typography variant="subtitle2">
                    {tx.tx_hash.substring(0, 10)}...
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {tx.network} • {tx.amount} KTR
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <Chip
                      label={tx.status}
                      size="small"
                      color={getStatusColor(tx.status) as any}
                    />
                    {tx.quantum_secured && (
                      <Chip
                        label="Quantum Secured"
                        size="small"
                        color="secondary"
                        sx={{ ml: 1 }}
                      />
                    )}
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>

          {/* AI Decisions */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                AI Decisions
              </Typography>
              {aiDecisions.slice(0, 5).map((decision, index) => (
                <Box key={index} sx={{ mb: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  <Typography variant="subtitle2">
                    {decision.decision_type}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Confidence: {(decision.confidence * 100).toFixed(1)}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Risk Score: {(decision.risk_score * 100).toFixed(1)}%
                  </Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Create Workflow Dialog */}
      <Dialog open={createWorkflowOpen} onClose={() => setCreateWorkflowOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create AI Workflow</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="dense">
            <InputLabel>Workflow Type</InputLabel>
            <Select
              value={newWorkflow.workflow_type}
              onChange={(e) => setNewWorkflow({ ...newWorkflow, workflow_type: e.target.value })}
            >
              <MenuItem value="ai_trading">AI Trading</MenuItem>
              <MenuItem value="cross_chain_arbitrage">Cross-Chain Arbitrage</MenuItem>
              <MenuItem value="defi_yield_farming">DeFi Yield Farming</MenuItem>
              <MenuItem value="nft_minting">NFT Minting</MenuItem>
            </Select>
          </FormControl>
          
          <TextField
            margin="dense"
            label="AI Agent IDs (comma separated)"
            fullWidth
            variant="outlined"
            value={newWorkflow.ai_agent_ids.join(', ')}
            onChange={(e) => setNewWorkflow({ 
              ...newWorkflow, 
              ai_agent_ids: e.target.value.split(',').map(id => id.trim()) 
            })}
          />
          
          <FormControl fullWidth margin="dense">
            <InputLabel>Blockchain Networks</InputLabel>
            <Select
              multiple
              value={newWorkflow.blockchain_networks}
              onChange={(e) => setNewWorkflow({ 
                ...newWorkflow, 
                blockchain_networks: typeof e.target.value === 'string' ? [e.target.value] : e.target.value 
              })}
            >
              <MenuItem value="kontour_mainnet">Kontour Mainnet</MenuItem>
              <MenuItem value="ethereum">Ethereum</MenuItem>
              <MenuItem value="polygon">Polygon</MenuItem>
              <MenuItem value="solana">Solana</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateWorkflowOpen(false)}>Cancel</Button>
          <Button onClick={createWorkflow} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      {/* Create Transaction Dialog */}
      <Dialog open={createTransactionOpen} onClose={() => setCreateTransactionOpen(false)}>
        <DialogTitle>Create Transaction</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="dense">
            <InputLabel>Network</InputLabel>
            <Select
              value={newTransaction.network}
              onChange={(e) => setNewTransaction({ ...newTransaction, network: e.target.value })}
            >
              <MenuItem value="kontour_mainnet">Kontour Mainnet</MenuItem>
              <MenuItem value="ethereum">Ethereum</MenuItem>
              <MenuItem value="polygon">Polygon</MenuItem>
              <MenuItem value="solana">Solana</MenuItem>
            </Select>
          </FormControl>
          
          <TextField
            margin="dense"
            label="From Address"
            fullWidth
            variant="outlined"
            value={newTransaction.from_address}
            onChange={(e) => setNewTransaction({ ...newTransaction, from_address: e.target.value })}
          />
          
          <TextField
            margin="dense"
            label="To Address"
            fullWidth
            variant="outlined"
            value={newTransaction.to_address}
            onChange={(e) => setNewTransaction({ ...newTransaction, to_address: e.target.value })}
          />
          
          <TextField
            margin="dense"
            label="Amount"
            type="number"
            fullWidth
            variant="outlined"
            value={newTransaction.amount}
            onChange={(e) => setNewTransaction({ ...newTransaction, amount: parseFloat(e.target.value) })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateTransactionOpen(false)}>Cancel</Button>
          <Button onClick={createTransaction} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Web3AIWorkflowDashboard;
