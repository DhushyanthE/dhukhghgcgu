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
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Psychology as BrainIcon,
  TrendingUp as TrendingUpIcon,
  Security as SecurityIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';
import { io, Socket } from 'socket.io-client';

// Types
interface Agent {
  agent_id: string;
  name: string;
  type: string;
  status: string;
  performance_metrics: {
    total_decisions: number;
    successful_decisions: number;
    accuracy: number;
    profit_loss: number;
    risk_score: number;
  };
  memory_stats: {
    short_term_items: number;
    experiences: number;
    learned_patterns: number;
  };
  task_queue_size: number;
  uptime: number;
}

interface Task {
  task_id: string;
  task_type: string;
  parameters: any;
  priority: string;
  status: string;
  assigned_at: number;
  completed_at?: number;
}

const AI_AGENT_SERVICE_URL = 'http://localhost:8070';

const AIAgentDashboard: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  
  // Dialog states
  const [createAgentOpen, setCreateAgentOpen] = useState(false);
  const [assignTaskOpen, setAssignTaskOpen] = useState(false);
  
  // Form states
  const [newAgent, setNewAgent] = useState({
    name: '',
    agent_type: 'trading',
    initial_capital: 10000
  });
  
  const [newTask, setNewTask] = useState({
    task_type: 'market_analysis',
    parameters: {},
    priority: 'medium'
  });

  useEffect(() => {
    loadAgents();
    
    // Setup WebSocket connection
    const newSocket = io(AI_AGENT_SERVICE_URL);
    setSocket(newSocket);
    
    newSocket.on('agent_status_update', (data) => {
      setAgents(data.data);
    });
    
    return () => {
      newSocket.close();
    };
  }, []);

  const loadAgents = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${AI_AGENT_SERVICE_URL}/agents`);
      const data = await response.json();
      setAgents(data.agents);
      setError(null);
    } catch (err) {
      setError('Failed to load agents');
      console.error('Error loading agents:', err);
    } finally {
      setLoading(false);
    }
  };

  const createAgent = async () => {
    try {
      const response = await fetch(`${AI_AGENT_SERVICE_URL}/agents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newAgent),
      });
      
      if (response.ok) {
        setCreateAgentOpen(false);
        setNewAgent({ name: '', agent_type: 'trading', initial_capital: 10000 });
        loadAgents();
      } else {
        setError('Failed to create agent');
      }
    } catch (err) {
      setError('Failed to create agent');
      console.error('Error creating agent:', err);
    }
  };

  const deleteAgent = async (agentId: string) => {
    try {
      const response = await fetch(`${AI_AGENT_SERVICE_URL}/agents/${agentId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        loadAgents();
      } else {
        setError('Failed to delete agent');
      }
    } catch (err) {
      setError('Failed to delete agent');
      console.error('Error deleting agent:', err);
    }
  };

  const assignTask = async () => {
    if (!selectedAgent) return;
    
    try {
      const response = await fetch(`${AI_AGENT_SERVICE_URL}/agents/${selectedAgent.agent_id}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTask),
      });
      
      if (response.ok) {
        setAssignTaskOpen(false);
        setNewTask({ task_type: 'market_analysis', parameters: {}, priority: 'medium' });
        loadAgentTasks(selectedAgent.agent_id);
      } else {
        setError('Failed to assign task');
      }
    } catch (err) {
      setError('Failed to assign task');
      console.error('Error assigning task:', err);
    }
  };

  const loadAgentTasks = async (agentId: string) => {
    try {
      const response = await fetch(`${AI_AGENT_SERVICE_URL}/agents/${agentId}/tasks`);
      const data = await response.json();
      setTasks(data.tasks);
    } catch (err) {
      console.error('Error loading tasks:', err);
    }
  };

  const executeTask = async (agentId: string) => {
    try {
      const response = await fetch(`${AI_AGENT_SERVICE_URL}/agents/${agentId}/execute`, {
        method: 'POST',
      });
      
      if (response.ok) {
        loadAgents();
        if (selectedAgent?.agent_id === agentId) {
          loadAgentTasks(agentId);
        }
      }
    } catch (err) {
      console.error('Error executing task:', err);
    }
  };

  const getAgentTypeIcon = (type: string) => {
    switch (type) {
      case 'trading':
        return <TrendingUpIcon />;
      case 'analysis':
        return <AnalyticsIcon />;
      case 'security':
        return <SecurityIcon />;
      default:
        return <BrainIcon />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'executing':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          🤖 AI Agent Dashboard
        </Typography>
        <Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateAgentOpen(true)}
            sx={{ mr: 1 }}
          >
            Create Agent
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadAgents}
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

      <Grid container spacing={3}>
        {/* Agents List */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Active Agents ({agents.length})
              </Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Agent</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Performance</TableCell>
                      <TableCell>Queue</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {agents.map((agent) => (
                      <TableRow
                        key={agent.agent_id}
                        hover
                        onClick={() => {
                          setSelectedAgent(agent);
                          loadAgentTasks(agent.agent_id);
                        }}
                        sx={{ cursor: 'pointer' }}
                      >
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {getAgentTypeIcon(agent.type)}
                            <Box sx={{ ml: 1 }}>
                              <Typography variant="subtitle2">
                                {agent.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {agent.agent_id.substring(0, 8)}...
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={agent.type}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={agent.status}
                            size="small"
                            color={getStatusColor(agent.status) as any}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {agent.performance_metrics.total_decisions} decisions
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {agent.performance_metrics.successful_decisions > 0
                              ? ((agent.performance_metrics.successful_decisions / agent.performance_metrics.total_decisions) * 100).toFixed(1)
                              : 0}% success
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {agent.task_queue_size} tasks
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Tooltip title="Execute Task">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                executeTask(agent.agent_id);
                              }}
                            >
                              <PlayIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete Agent">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteAgent(agent.agent_id);
                              }}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Agent Details */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Agent Details
              </Typography>
              {selectedAgent ? (
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    {selectedAgent.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Type: {selectedAgent.type}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Status: {selectedAgent.status}
                  </Typography>
                  
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Performance Metrics
                    </Typography>
                    <Typography variant="body2">
                      Total Decisions: {selectedAgent.performance_metrics.total_decisions}
                    </Typography>
                    <Typography variant="body2">
                      Successful: {selectedAgent.performance_metrics.successful_decisions}
                    </Typography>
                    <Typography variant="body2">
                      Risk Score: {selectedAgent.performance_metrics.risk_score.toFixed(2)}
                    </Typography>
                  </Box>

                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Memory Usage
                    </Typography>
                    <Typography variant="body2">
                      Experiences: {selectedAgent.memory_stats.experiences}
                    </Typography>
                    <Typography variant="body2">
                      Patterns: {selectedAgent.memory_stats.learned_patterns}
                    </Typography>
                  </Box>

                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{ mt: 2 }}
                    onClick={() => setAssignTaskOpen(true)}
                  >
                    Assign Task
                  </Button>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Select an agent to view details
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Tasks */}
          {selectedAgent && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Tasks ({tasks.length})
                </Typography>
                {tasks.map((task) => (
                  <Box key={task.task_id} sx={{ mb: 1, p: 1, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle2">
                      {task.task_type}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Priority: {task.priority} | Status: {task.status}
                    </Typography>
                  </Box>
                ))}
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Create Agent Dialog */}
      <Dialog open={createAgentOpen} onClose={() => setCreateAgentOpen(false)}>
        <DialogTitle>Create New AI Agent</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Agent Name"
            fullWidth
            variant="outlined"
            value={newAgent.name}
            onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
          />
          <FormControl fullWidth margin="dense">
            <InputLabel>Agent Type</InputLabel>
            <Select
              value={newAgent.agent_type}
              onChange={(e) => setNewAgent({ ...newAgent, agent_type: e.target.value })}
            >
              <MenuItem value="trading">Trading</MenuItem>
              <MenuItem value="analysis">Analysis</MenuItem>
              <MenuItem value="optimization">Optimization</MenuItem>
              <MenuItem value="security">Security</MenuItem>
              <MenuItem value="portfolio">Portfolio</MenuItem>
            </Select>
          </FormControl>
          {newAgent.agent_type === 'trading' && (
            <TextField
              margin="dense"
              label="Initial Capital"
              type="number"
              fullWidth
              variant="outlined"
              value={newAgent.initial_capital}
              onChange={(e) => setNewAgent({ ...newAgent, initial_capital: parseFloat(e.target.value) })}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateAgentOpen(false)}>Cancel</Button>
          <Button onClick={createAgent} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      {/* Assign Task Dialog */}
      <Dialog open={assignTaskOpen} onClose={() => setAssignTaskOpen(false)}>
        <DialogTitle>Assign Task to Agent</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="dense">
            <InputLabel>Task Type</InputLabel>
            <Select
              value={newTask.task_type}
              onChange={(e) => setNewTask({ ...newTask, task_type: e.target.value })}
            >
              <MenuItem value="market_analysis">Market Analysis</MenuItem>
              <MenuItem value="portfolio_optimization">Portfolio Optimization</MenuItem>
              <MenuItem value="risk_assessment">Risk Assessment</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth margin="dense">
            <InputLabel>Priority</InputLabel>
            <Select
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
            >
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
              <MenuItem value="critical">Critical</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignTaskOpen(false)}>Cancel</Button>
          <Button onClick={assignTask} variant="contained">Assign</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AIAgentDashboard;
