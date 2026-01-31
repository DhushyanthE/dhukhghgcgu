import React, { useState } from 'react';
import { 
  Paper, 
  Typography, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  TablePagination,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  TextField,
  LinearProgress,
  Grid
} from '@mui/material';
import { 
  CheckCircleOutline,
  CancelOutlined,
  MemoryOutlined
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

const AGIDecisionList = ({ decisions, datasets }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedDecision, setSelectedDecision] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDialog = (decision) => {
    setSelectedDecision(decision);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  // Filter decisions based on search term
  const filteredDecisions = decisions.filter(decision => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    
    return (
      decision.id?.toString().includes(searchTerm) ||
      decision.dataId?.toString().includes(searchTerm) ||
      decision.reqId?.toString().includes(searchTerm) ||
      decision.decision?.toLowerCase().includes(searchLower) ||
      decision.reasoning?.toLowerCase().includes(searchLower)
    );
  });

  // Get dataset name from dataId
  const getDatasetName = (dataId) => {
    const dataset = datasets.find(d => d.id === dataId);
    if (!dataset) return `Dataset #${dataId}`;
    
    const metadata = typeof dataset.metadata === 'string' 
      ? JSON.parse(dataset.metadata) 
      : dataset.metadata;
    
    return metadata.name || metadata.title || `Dataset #${dataId}`;
  };

  // Get decision chip
  const getDecisionChip = (decision) => {
    if (decision.decision === 'APPROVE') {
      return <Chip icon={<CheckCircleOutline />} label="Approve" color="success" />;
    } else {
      return <Chip icon={<CancelOutlined />} label="Deny" color="error" />;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" component="h2">
          AGI Decisions
        </Typography>
        <TextField
          label="Search decisions"
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Box>
      
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Dataset</TableCell>
              <TableCell>Request ID</TableCell>
              <TableCell>Decision</TableCell>
              <TableCell>Confidence</TableCell>
              <TableCell>Quantum Seed</TableCell>
              <TableCell>Timestamp</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredDecisions
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((decision) => (
                <TableRow key={decision.id}>
                  <TableCell>{getDatasetName(decision.dataId)}</TableCell>
                  <TableCell>{decision.reqId || 'N/A'}</TableCell>
                  <TableCell>{getDecisionChip(decision)}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ width: '100%', mr: 1 }}>
                        <LinearProgress 
                          variant="determinate" 
                          value={decision.confidence * 100} 
                          color={decision.confidence > 0.7 ? "success" : "warning"}
                        />
                      </Box>
                      <Box sx={{ minWidth: 35 }}>
                        <Typography variant="body2" color="text.secondary">
                          {Math.round(decision.confidence * 100)}%
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      icon={<MemoryOutlined />} 
                      label={decision.quantumSeed} 
                      size="small" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    {decision.timestamp 
                      ? formatDistanceToNow(new Date(decision.timestamp * 1000), { addSuffix: true }) 
                      : 'Unknown'
                    }
                  </TableCell>
                  <TableCell>
                    <Button 
                      size="small" 
                      variant="outlined" 
                      onClick={() => handleOpenDialog(decision)}
                    >
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredDecisions.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      
      {selectedDecision && (
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            AGI Decision Details
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" gutterBottom>Dataset</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Typography variant="body2">
                    {getDatasetName(selectedDecision.dataId)} (ID: {selectedDecision.dataId})
                  </Typography>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Request ID</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Typography variant="body2">
                    {selectedDecision.reqId || 'N/A'}
                  </Typography>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Decision</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  {getDecisionChip(selectedDecision)}
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Confidence</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ width: '100%', mr: 1 }}>
                      <LinearProgress 
                        variant="determinate" 
                        value={selectedDecision.confidence * 100} 
                        color={selectedDecision.confidence > 0.7 ? "success" : "warning"}
                      />
                    </Box>
                    <Box sx={{ minWidth: 35 }}>
                      <Typography variant="body2" color="text.secondary">
                        {Math.round(selectedDecision.confidence * 100)}%
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Quantum Seed</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <MemoryOutlined sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      {selectedDecision.quantumSeed}
                    </Typography>
                  </Box>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Timestamp</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                  <Typography variant="body2">
                    {selectedDecision.timestamp 
                      ? new Date(selectedDecision.timestamp * 1000).toLocaleString() 
                      : 'Unknown'
                    }
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={8}>
                <Typography variant="subtitle1" gutterBottom>Reasoning</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', minHeight: '400px' }}>
                  <Typography variant="body2" style={{ whiteSpace: 'pre-line' }}>
                    {selectedDecision.reasoning}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Close</Button>
          </DialogActions>
        </Dialog>
      )}
    </Paper>
  );
};

export default AGIDecisionList;import React, { useState } from 'react';
import { 
  Paper, 
  Typography, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  TablePagination,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  TextField,
  LinearProgress,
  Grid
} from '@mui/material';
import { 
  CheckCircleOutline,
  CancelOutlined,
  MemoryOutlined
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

const AGIDecisionList = ({ decisions, datasets }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedDecision, setSelectedDecision] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDialog = (decision) => {
    setSelectedDecision(decision);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  // Filter decisions based on search term
  const filteredDecisions = decisions.filter(decision => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    
    return (
      decision.id?.toString().includes(searchTerm) ||
      decision.dataId?.toString().includes(searchTerm) ||
      decision.reqId?.toString().includes(searchTerm) ||
      decision.decision?.toLowerCase().includes(searchLower) ||
      decision.reasoning?.toLowerCase().includes(searchLower)
    );
  });

  // Get dataset name from dataId
  const getDatasetName = (dataId) => {
    const dataset = datasets.find(d => d.id === dataId);
    if (!dataset) return `Dataset #${dataId}`;
    
    const metadata = typeof dataset.metadata === 'string' 
      ? JSON.parse(dataset.metadata) 
      : dataset.metadata;
    
    return metadata.name || metadata.title || `Dataset #${dataId}`;
  };

  // Get decision chip
  const getDecisionChip = (decision) => {
    if (decision.decision === 'APPROVE') {
      return <Chip icon={<CheckCircleOutline />} label="Approve" color="success" />;
    } else {
      return <Chip icon={<CancelOutlined />} label="Deny" color="error" />;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" component="h2">
          AGI Decisions
        </Typography>
        <TextField
          label="Search decisions"
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Box>
      
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Dataset</TableCell>
              <TableCell>Request ID</TableCell>
              <TableCell>Decision</TableCell>
              <TableCell>Confidence</TableCell>
              <TableCell>Quantum Seed</TableCell>
              <TableCell>Timestamp</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredDecisions
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((decision) => (
                <TableRow key={decision.id}>
                  <TableCell>{getDatasetName(decision.dataId)}</TableCell>
                  <TableCell>{decision.reqId || 'N/A'}</TableCell>
                  <TableCell>{getDecisionChip(decision)}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ width: '100%', mr: 1 }}>
                        <LinearProgress 
                          variant="determinate" 
                          value={decision.confidence * 100} 
                          color={decision.confidence > 0.7 ? "success" : "warning"}
                        />
                      </Box>
                      <Box sx={{ minWidth: 35 }}>
                        <Typography variant="body2" color="text.secondary">
                          {Math.round(decision.confidence * 100)}%
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      icon={<MemoryOutlined />} 
                      label={decision.quantumSeed} 
                      size="small" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    {decision.timestamp 
                      ? formatDistanceToNow(new Date(decision.timestamp * 1000), { addSuffix: true }) 
                      : 'Unknown'
                    }
                  </TableCell>
                  <TableCell>
                    <Button 
                      size="small" 
                      variant="outlined" 
                      onClick={() => handleOpenDialog(decision)}
                    >
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredDecisions.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      
      {selectedDecision && (
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            AGI Decision Details
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" gutterBottom>Dataset</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Typography variant="body2">
                    {getDatasetName(selectedDecision.dataId)} (ID: {selectedDecision.dataId})
                  </Typography>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Request ID</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Typography variant="body2">
                    {selectedDecision.reqId || 'N/A'}
                  </Typography>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Decision</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  {getDecisionChip(selectedDecision)}
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Confidence</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ width: '100%', mr: 1 }}>
                      <LinearProgress 
                        variant="determinate" 
                        value={selectedDecision.confidence * 100} 
                        color={selectedDecision.confidence > 0.7 ? "success" : "warning"}
                      />
                    </Box>
                    <Box sx={{ minWidth: 35 }}>
                      <Typography variant="body2" color="text.secondary">
                        {Math.round(selectedDecision.confidence * 100)}%
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Quantum Seed</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <MemoryOutlined sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      {selectedDecision.quantumSeed}
                    </Typography>
                  </Box>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Timestamp</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                  <Typography variant="body2">
                    {selectedDecision.timestamp 
                      ? new Date(selectedDecision.timestamp * 1000).toLocaleString() 
                      : 'Unknown'
                    }
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={8}>
                <Typography variant="subtitle1" gutterBottom>Reasoning</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', minHeight: '400px' }}>
                  <Typography variant="body2" style={{ whiteSpace: 'pre-line' }}>
                    {selectedDecision.reasoning}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Close</Button>
          </DialogActions>
        </Dialog>
      )}
    </Paper>
  );
};

export default AGIDecisionList;import React, { useState } from 'react';
import { 
  Paper, 
  Typography, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  TablePagination,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  TextField,
  LinearProgress,
  Grid
} from '@mui/material';
import { 
  CheckCircleOutline,
  CancelOutlined,
  MemoryOutlined
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

const AGIDecisionList = ({ decisions, datasets }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedDecision, setSelectedDecision] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDialog = (decision) => {
    setSelectedDecision(decision);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  // Filter decisions based on search term
  const filteredDecisions = decisions.filter(decision => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    
    return (
      decision.id?.toString().includes(searchTerm) ||
      decision.dataId?.toString().includes(searchTerm) ||
      decision.reqId?.toString().includes(searchTerm) ||
      decision.decision?.toLowerCase().includes(searchLower) ||
      decision.reasoning?.toLowerCase().includes(searchLower)
    );
  });

  // Get dataset name from dataId
  const getDatasetName = (dataId) => {
    const dataset = datasets.find(d => d.id === dataId);
    if (!dataset) return `Dataset #${dataId}`;
    
    const metadata = typeof dataset.metadata === 'string' 
      ? JSON.parse(dataset.metadata) 
      : dataset.metadata;
    
    return metadata.name || metadata.title || `Dataset #${dataId}`;
  };

  // Get decision chip
  const getDecisionChip = (decision) => {
    if (decision.decision === 'APPROVE') {
      return <Chip icon={<CheckCircleOutline />} label="Approve" color="success" />;
    } else {
      return <Chip icon={<CancelOutlined />} label="Deny" color="error" />;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" component="h2">
          AGI Decisions
        </Typography>
        <TextField
          label="Search decisions"
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Box>
      
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Dataset</TableCell>
              <TableCell>Request ID</TableCell>
              <TableCell>Decision</TableCell>
              <TableCell>Confidence</TableCell>
              <TableCell>Quantum Seed</TableCell>
              <TableCell>Timestamp</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredDecisions
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((decision) => (
                <TableRow key={decision.id}>
                  <TableCell>{getDatasetName(decision.dataId)}</TableCell>
                  <TableCell>{decision.reqId || 'N/A'}</TableCell>
                  <TableCell>{getDecisionChip(decision)}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ width: '100%', mr: 1 }}>
                        <LinearProgress 
                          variant="determinate" 
                          value={decision.confidence * 100} 
                          color={decision.confidence > 0.7 ? "success" : "warning"}
                        />
                      </Box>
                      <Box sx={{ minWidth: 35 }}>
                        <Typography variant="body2" color="text.secondary">
                          {Math.round(decision.confidence * 100)}%
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      icon={<MemoryOutlined />} 
                      label={decision.quantumSeed} 
                      size="small" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    {decision.timestamp 
                      ? formatDistanceToNow(new Date(decision.timestamp * 1000), { addSuffix: true }) 
                      : 'Unknown'
                    }
                  </TableCell>
                  <TableCell>
                    <Button 
                      size="small" 
                      variant="outlined" 
                      onClick={() => handleOpenDialog(decision)}
                    >
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredDecisions.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      
      {selectedDecision && (
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            AGI Decision Details
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" gutterBottom>Dataset</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Typography variant="body2">
                    {getDatasetName(selectedDecision.dataId)} (ID: {selectedDecision.dataId})
                  </Typography>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Request ID</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Typography variant="body2">
                    {selectedDecision.reqId || 'N/A'}
                  </Typography>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Decision</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  {getDecisionChip(selectedDecision)}
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Confidence</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ width: '100%', mr: 1 }}>
                      <LinearProgress 
                        variant="determinate" 
                        value={selectedDecision.confidence * 100} 
                        color={selectedDecision.confidence > 0.7 ? "success" : "warning"}
                      />
                    </Box>
                    <Box sx={{ minWidth: 35 }}>
                      <Typography variant="body2" color="text.secondary">
                        {Math.round(selectedDecision.confidence * 100)}%
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Quantum Seed</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <MemoryOutlined sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      {selectedDecision.quantumSeed}
                    </Typography>
                  </Box>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Timestamp</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                  <Typography variant="body2">
                    {selectedDecision.timestamp 
                      ? new Date(selectedDecision.timestamp * 1000).toLocaleString() 
                      : 'Unknown'
                    }
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={8}>
                <Typography variant="subtitle1" gutterBottom>Reasoning</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', minHeight: '400px' }}>
                  <Typography variant="body2" style={{ whiteSpace: 'pre-line' }}>
                    {selectedDecision.reasoning}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Close</Button>
          </DialogActions>
        </Dialog>
      )}
    </Paper>
  );
};

export default AGIDecisionList;