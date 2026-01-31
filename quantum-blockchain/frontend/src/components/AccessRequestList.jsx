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
  IconButton,
  Tooltip,
  Grid
} from '@mui/material';
import { 
  InfoOutlined, 
  ContentCopyOutlined,
  CheckCircleOutline,
  CancelOutlined,
  HourglassEmptyOutlined
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

const AccessRequestList = ({ accessRequests, datasets }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDialog = (request) => {
    setSelectedRequest(request);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  // Filter requests based on search term
  const filteredRequests = accessRequests.filter(request => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    
    return (
      request.id?.toString().includes(searchTerm) ||
      request.dataId?.toString().includes(searchTerm) ||
      request.requester?.toLowerCase().includes(searchLower) ||
      request.assessment?.toLowerCase().includes(searchLower)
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

  // Get status chip for request
  const getStatusChip = (request) => {
    if (request.granted) {
      return <Chip icon={<CheckCircleOutline />} label="Granted" color="success" size="small" />;
    } else if (request.agiApproved === false) {
      return <Chip icon={<CancelOutlined />} label="Denied" color="error" size="small" />;
    } else if (request.agiApproved === true) {
      return <Chip icon={<HourglassEmptyOutlined />} label="AGI Approved" color="info" size="small" />;
    } else {
      return <Chip icon={<HourglassEmptyOutlined />} label="Pending" color="warning" size="small" />;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" component="h2">
          Access Requests
        </Typography>
        <TextField
          label="Search requests"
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
              <TableCell>ID</TableCell>
              <TableCell>Dataset</TableCell>
              <TableCell>Requester</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Requested</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRequests
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((request) => (
                <TableRow key={request.id}>
                  <TableCell>{request.id}</TableCell>
                  <TableCell>{getDatasetName(request.dataId)}</TableCell>
                  <TableCell>
                    <Tooltip title={request.requester}>
                      <Typography variant="body2" noWrap sx={{ maxWidth: 100 }}>
                        {request.requester.substring(0, 6)}...{request.requester.substring(request.requester.length - 4)}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell>{getStatusChip(request)}</TableCell>
                  <TableCell>
                    {request.timestamp 
                      ? formatDistanceToNow(new Date(request.timestamp * 1000), { addSuffix: true }) 
                      : 'Unknown'
                    }
                  </TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => handleOpenDialog(request)}>
                      <InfoOutlined fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredRequests.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      
      {selectedRequest && (
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            Access Request Details (#
            {selectedRequest.id})
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>Dataset</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Typography variant="body2">
                    {getDatasetName(selectedRequest.dataId)} (ID: {selectedRequest.dataId})
                  </Typography>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Requester</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="body2" component="div" sx={{ wordBreak: 'break-all' }}>
                      {selectedRequest.requester}
                    </Typography>
                    <IconButton size="small" onClick={() => copyToClipboard(selectedRequest.requester)}>
                      <ContentCopyOutlined fontSize="small" />
                    </IconButton>
                  </Box>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Status</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  {getStatusChip(selectedRequest)}
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Timestamp</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                  <Typography variant="body2">
                    {selectedRequest.timestamp 
                      ? new Date(selectedRequest.timestamp * 1000).toLocaleString() 
                      : 'Unknown'
                    }
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>AGI Assessment</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2, minHeight: '200px' }}>
                  {selectedRequest.assessment ? (
                    <Typography variant="body2" style={{ whiteSpace: 'pre-line' }}>
                      {selectedRequest.assessment}
                    </Typography>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No assessment available yet.
                    </Typography>
                  )}
                </Paper>
                
                {selectedRequest.quantumSeed && (
                  <>
                    <Typography variant="subtitle1" gutterBottom>Quantum Seed</Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                      <Typography variant="body2">
                        {selectedRequest.quantumSeed}
                      </Typography>
                    </Paper>
                  </>
                )}
                
                {selectedRequest.assessmentCID && (
                  <>
                    <Typography variant="subtitle1" gutterBottom>Assessment CID</Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography variant="body2" component="div" sx={{ wordBreak: 'break-all' }}>
                          {selectedRequest.assessmentCID}
                        </Typography>
                        <Box>
                          <IconButton size="small" onClick={() => copyToClipboard(selectedRequest.assessmentCID)}>
                            <ContentCopyOutlined fontSize="small" />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            component="a" 
                            href={`https://ipfs.io/ipfs/${selectedRequest.assessmentCID}`} 
                            target="_blank"
                          >
                            <VisibilityOutlined fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                    </Paper>
                  </>
                )}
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

export default AccessRequestList;import React, { useState } from 'react';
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
  IconButton,
  Tooltip,
  Grid
} from '@mui/material';
import { 
  InfoOutlined, 
  ContentCopyOutlined,
  CheckCircleOutline,
  CancelOutlined,
  HourglassEmptyOutlined
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

const AccessRequestList = ({ accessRequests, datasets }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDialog = (request) => {
    setSelectedRequest(request);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  // Filter requests based on search term
  const filteredRequests = accessRequests.filter(request => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    
    return (
      request.id?.toString().includes(searchTerm) ||
      request.dataId?.toString().includes(searchTerm) ||
      request.requester?.toLowerCase().includes(searchLower) ||
      request.assessment?.toLowerCase().includes(searchLower)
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

  // Get status chip for request
  const getStatusChip = (request) => {
    if (request.granted) {
      return <Chip icon={<CheckCircleOutline />} label="Granted" color="success" size="small" />;
    } else if (request.agiApproved === false) {
      return <Chip icon={<CancelOutlined />} label="Denied" color="error" size="small" />;
    } else if (request.agiApproved === true) {
      return <Chip icon={<HourglassEmptyOutlined />} label="AGI Approved" color="info" size="small" />;
    } else {
      return <Chip icon={<HourglassEmptyOutlined />} label="Pending" color="warning" size="small" />;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" component="h2">
          Access Requests
        </Typography>
        <TextField
          label="Search requests"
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
              <TableCell>ID</TableCell>
              <TableCell>Dataset</TableCell>
              <TableCell>Requester</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Requested</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRequests
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((request) => (
                <TableRow key={request.id}>
                  <TableCell>{request.id}</TableCell>
                  <TableCell>{getDatasetName(request.dataId)}</TableCell>
                  <TableCell>
                    <Tooltip title={request.requester}>
                      <Typography variant="body2" noWrap sx={{ maxWidth: 100 }}>
                        {request.requester.substring(0, 6)}...{request.requester.substring(request.requester.length - 4)}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell>{getStatusChip(request)}</TableCell>
                  <TableCell>
                    {request.timestamp 
                      ? formatDistanceToNow(new Date(request.timestamp * 1000), { addSuffix: true }) 
                      : 'Unknown'
                    }
                  </TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => handleOpenDialog(request)}>
                      <InfoOutlined fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredRequests.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      
      {selectedRequest && (
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            Access Request Details (#
            {selectedRequest.id})
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>Dataset</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Typography variant="body2">
                    {getDatasetName(selectedRequest.dataId)} (ID: {selectedRequest.dataId})
                  </Typography>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Requester</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="body2" component="div" sx={{ wordBreak: 'break-all' }}>
                      {selectedRequest.requester}
                    </Typography>
                    <IconButton size="small" onClick={() => copyToClipboard(selectedRequest.requester)}>
                      <ContentCopyOutlined fontSize="small" />
                    </IconButton>
                  </Box>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Status</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  {getStatusChip(selectedRequest)}
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Timestamp</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                  <Typography variant="body2">
                    {selectedRequest.timestamp 
                      ? new Date(selectedRequest.timestamp * 1000).toLocaleString() 
                      : 'Unknown'
                    }
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>AGI Assessment</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2, minHeight: '200px' }}>
                  {selectedRequest.assessment ? (
                    <Typography variant="body2" style={{ whiteSpace: 'pre-line' }}>
                      {selectedRequest.assessment}
                    </Typography>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No assessment available yet.
                    </Typography>
                  )}
                </Paper>
                
                {selectedRequest.quantumSeed && (
                  <>
                    <Typography variant="subtitle1" gutterBottom>Quantum Seed</Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                      <Typography variant="body2">
                        {selectedRequest.quantumSeed}
                      </Typography>
                    </Paper>
                  </>
                )}
                
                {selectedRequest.assessmentCID && (
                  <>
                    <Typography variant="subtitle1" gutterBottom>Assessment CID</Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography variant="body2" component="div" sx={{ wordBreak: 'break-all' }}>
                          {selectedRequest.assessmentCID}
                        </Typography>
                        <Box>
                          <IconButton size="small" onClick={() => copyToClipboard(selectedRequest.assessmentCID)}>
                            <ContentCopyOutlined fontSize="small" />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            component="a" 
                            href={`https://ipfs.io/ipfs/${selectedRequest.assessmentCID}`} 
                            target="_blank"
                          >
                            <VisibilityOutlined fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                    </Paper>
                  </>
                )}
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

export default AccessRequestList;