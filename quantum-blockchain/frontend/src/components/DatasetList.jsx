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
  Tooltip
} from '@mui/material';
import { 
  InfoOutlined, 
  DescriptionOutlined, 
  ContentCopyOutlined,
  VisibilityOutlined
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { ethers } from 'ethers';

const DatasetList = ({ datasets }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDialog = (dataset) => {
    setSelectedDataset(dataset);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  // Filter datasets based on search term
  const filteredDatasets = datasets.filter(dataset => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    const metadata = typeof dataset.metadata === 'string' 
      ? JSON.parse(dataset.metadata) 
      : dataset.metadata;
    
    return (
      dataset.id?.toString().includes(searchTerm) ||
      dataset.owner?.toLowerCase().includes(searchLower) ||
      dataset.ipfsHash?.toLowerCase().includes(searchLower) ||
      JSON.stringify(metadata).toLowerCase().includes(searchLower) ||
      dataset.summary?.toLowerCase().includes(searchLower)
    );
  });

  // Format price from wei to ETH
  const formatPrice = (priceWei) => {
    if (!priceWei) return '0 ETH';
    try {
      return `${ethers.utils.formatEther(priceWei)} ETH`;
    } catch (error) {
      return `${priceWei} wei`;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" component="h2">
          Genomic Datasets
        </Typography>
        <TextField
          label="Search datasets"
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
              <TableCell>Owner</TableCell>
              <TableCell>IPFS Hash</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Registered</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredDatasets
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((dataset) => {
                const metadata = typeof dataset.metadata === 'string' 
                  ? JSON.parse(dataset.metadata) 
                  : dataset.metadata;
                
                return (
                  <TableRow key={dataset.id}>
                    <TableCell>{dataset.id}</TableCell>
                    <TableCell>
                      <Tooltip title={dataset.owner}>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 100 }}>
                          {dataset.owner.substring(0, 6)}...{dataset.owner.substring(dataset.owner.length - 4)}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Tooltip title={dataset.ipfsHash}>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 100 }}>
                            {dataset.ipfsHash.substring(0, 6)}...{dataset.ipfsHash.substring(dataset.ipfsHash.length - 4)}
                          </Typography>
                        </Tooltip>
                        <IconButton size="small" onClick={() => copyToClipboard(dataset.ipfsHash)}>
                          <ContentCopyOutlined fontSize="small" />
                        </IconButton>
                        <IconButton 
                          size="small" 
                          component="a" 
                          href={`https://ipfs.io/ipfs/${dataset.ipfsHash}`} 
                          target="_blank"
                        >
                          <VisibilityOutlined fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                    <TableCell>{formatPrice(dataset.price)}</TableCell>
                    <TableCell>
                      <Chip 
                        label={dataset.active ? "Active" : "Inactive"} 
                        color={dataset.active ? "success" : "default"} 
                        size="small" 
                      />
                    </TableCell>
                    <TableCell>
                      {dataset.timestamp 
                        ? formatDistanceToNow(new Date(dataset.timestamp * 1000), { addSuffix: true }) 
                        : 'Unknown'
                      }
                    </TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => handleOpenDialog(dataset)}>
                        <InfoOutlined fontSize="small" />
                      </IconButton>
                      {dataset.summary && (
                        <IconButton size="small" onClick={() => handleOpenDialog({ ...dataset, showSummary: true })}>
                          <DescriptionOutlined fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredDatasets.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      
      {selectedDataset && (
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedDataset.showSummary 
              ? `Dataset Summary (#${selectedDataset.id})` 
              : `Dataset Details (#${selectedDataset.id})`
            }
          </DialogTitle>
          <DialogContent dividers>
            {selectedDataset.showSummary ? (
              <Box>
                <Typography variant="h6" gutterBottom>AGI-Generated Summary</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                  <Typography variant="body1" style={{ whiteSpace: 'pre-line' }}>
                    {selectedDataset.summary || 'No summary available yet.'}
                  </Typography>
                </Paper>
                {selectedDataset.quantumSeed && (
                  <Box mt={2}>
                    <Typography variant="body2" color="text.secondary">
                      Generated with quantum seed: {selectedDataset.quantumSeed}
                    </Typography>
                  </Box>
                )}
              </Box>
            ) : (
              <Box>
                <Typography variant="subtitle1" gutterBottom>Metadata</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <pre style={{ margin: 0, overflow: 'auto' }}>
                    {JSON.stringify(
                      typeof selectedDataset.metadata === 'string' 
                        ? JSON.parse(selectedDataset.metadata) 
                        : selectedDataset.metadata, 
                      null, 2
                    )}
                  </pre>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Owner</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="body2" component="div" sx={{ wordBreak: 'break-all' }}>
                      {selectedDataset.owner}
                    </Typography>
                    <IconButton size="small" onClick={() => copyToClipboard(selectedDataset.owner)}>
                      <ContentCopyOutlined fontSize="small" />
                    </IconButton>
                  </Box>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>IPFS Hash</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="body2" component="div" sx={{ wordBreak: 'break-all' }}>
                      {selectedDataset.ipfsHash}
                    </Typography>
                    <Box>
                      <IconButton size="small" onClick={() => copyToClipboard(selectedDataset.ipfsHash)}>
                        <ContentCopyOutlined fontSize="small" />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        component="a" 
                        href={`https://ipfs.io/ipfs/${selectedDataset.ipfsHash}`} 
                        target="_blank"
                      >
                        <VisibilityOutlined fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </Paper>
                
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="subtitle1" gutterBottom>Price</Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                      <Typography variant="body2">
                        {formatPrice(selectedDataset.price)}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle1" gutterBottom>Status</Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                      <Chip 
                        label={selectedDataset.active ? "Active" : "Inactive"} 
                        color={selectedDataset.active ? "success" : "default"} 
                      />
                    </Paper>
                  </Grid>
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            {!selectedDataset.showSummary && selectedDataset.summary && (
              <Button onClick={() => setSelectedDataset({ ...selectedDataset, showSummary: true })}>
                View Summary
              </Button>
            )}
            {selectedDataset.showSummary && (
              <Button onClick={() => setSelectedDataset({ ...selectedDataset, showSummary: false })}>
                View Details
              </Button>
            )}
            <Button onClick={handleCloseDialog}>Close</Button>
          </DialogActions>
        </Dialog>
      )}
    </Paper>
  );
};

export default DatasetList;import React, { useState } from 'react';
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
  Tooltip
} from '@mui/material';
import { 
  InfoOutlined, 
  DescriptionOutlined, 
  ContentCopyOutlined,
  VisibilityOutlined
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { ethers } from 'ethers';

const DatasetList = ({ datasets }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDialog = (dataset) => {
    setSelectedDataset(dataset);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  // Filter datasets based on search term
  const filteredDatasets = datasets.filter(dataset => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    const metadata = typeof dataset.metadata === 'string' 
      ? JSON.parse(dataset.metadata) 
      : dataset.metadata;
    
    return (
      dataset.id?.toString().includes(searchTerm) ||
      dataset.owner?.toLowerCase().includes(searchLower) ||
      dataset.ipfsHash?.toLowerCase().includes(searchLower) ||
      JSON.stringify(metadata).toLowerCase().includes(searchLower) ||
      dataset.summary?.toLowerCase().includes(searchLower)
    );
  });

  // Format price from wei to ETH
  const formatPrice = (priceWei) => {
    if (!priceWei) return '0 ETH';
    try {
      return `${ethers.utils.formatEther(priceWei)} ETH`;
    } catch (error) {
      return `${priceWei} wei`;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" component="h2">
          Genomic Datasets
        </Typography>
        <TextField
          label="Search datasets"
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
              <TableCell>Owner</TableCell>
              <TableCell>IPFS Hash</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Registered</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredDatasets
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((dataset) => {
                const metadata = typeof dataset.metadata === 'string' 
                  ? JSON.parse(dataset.metadata) 
                  : dataset.metadata;
                
                return (
                  <TableRow key={dataset.id}>
                    <TableCell>{dataset.id}</TableCell>
                    <TableCell>
                      <Tooltip title={dataset.owner}>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 100 }}>
                          {dataset.owner.substring(0, 6)}...{dataset.owner.substring(dataset.owner.length - 4)}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Tooltip title={dataset.ipfsHash}>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 100 }}>
                            {dataset.ipfsHash.substring(0, 6)}...{dataset.ipfsHash.substring(dataset.ipfsHash.length - 4)}
                          </Typography>
                        </Tooltip>
                        <IconButton size="small" onClick={() => copyToClipboard(dataset.ipfsHash)}>
                          <ContentCopyOutlined fontSize="small" />
                        </IconButton>
                        <IconButton 
                          size="small" 
                          component="a" 
                          href={`https://ipfs.io/ipfs/${dataset.ipfsHash}`} 
                          target="_blank"
                        >
                          <VisibilityOutlined fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                    <TableCell>{formatPrice(dataset.price)}</TableCell>
                    <TableCell>
                      <Chip 
                        label={dataset.active ? "Active" : "Inactive"} 
                        color={dataset.active ? "success" : "default"} 
                        size="small" 
                      />
                    </TableCell>
                    <TableCell>
                      {dataset.timestamp 
                        ? formatDistanceToNow(new Date(dataset.timestamp * 1000), { addSuffix: true }) 
                        : 'Unknown'
                      }
                    </TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => handleOpenDialog(dataset)}>
                        <InfoOutlined fontSize="small" />
                      </IconButton>
                      {dataset.summary && (
                        <IconButton size="small" onClick={() => handleOpenDialog({ ...dataset, showSummary: true })}>
                          <DescriptionOutlined fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredDatasets.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      
      {selectedDataset && (
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedDataset.showSummary 
              ? `Dataset Summary (#${selectedDataset.id})` 
              : `Dataset Details (#${selectedDataset.id})`
            }
          </DialogTitle>
          <DialogContent dividers>
            {selectedDataset.showSummary ? (
              <Box>
                <Typography variant="h6" gutterBottom>AGI-Generated Summary</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                  <Typography variant="body1" style={{ whiteSpace: 'pre-line' }}>
                    {selectedDataset.summary || 'No summary available yet.'}
                  </Typography>
                </Paper>
                {selectedDataset.quantumSeed && (
                  <Box mt={2}>
                    <Typography variant="body2" color="text.secondary">
                      Generated with quantum seed: {selectedDataset.quantumSeed}
                    </Typography>
                  </Box>
                )}
              </Box>
            ) : (
              <Box>
                <Typography variant="subtitle1" gutterBottom>Metadata</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <pre style={{ margin: 0, overflow: 'auto' }}>
                    {JSON.stringify(
                      typeof selectedDataset.metadata === 'string' 
                        ? JSON.parse(selectedDataset.metadata) 
                        : selectedDataset.metadata, 
                      null, 2
                    )}
                  </pre>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>Owner</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="body2" component="div" sx={{ wordBreak: 'break-all' }}>
                      {selectedDataset.owner}
                    </Typography>
                    <IconButton size="small" onClick={() => copyToClipboard(selectedDataset.owner)}>
                      <ContentCopyOutlined fontSize="small" />
                    </IconButton>
                  </Box>
                </Paper>
                
                <Typography variant="subtitle1" gutterBottom>IPFS Hash</Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="body2" component="div" sx={{ wordBreak: 'break-all' }}>
                      {selectedDataset.ipfsHash}
                    </Typography>
                    <Box>
                      <IconButton size="small" onClick={() => copyToClipboard(selectedDataset.ipfsHash)}>
                        <ContentCopyOutlined fontSize="small" />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        component="a" 
                        href={`https://ipfs.io/ipfs/${selectedDataset.ipfsHash}`} 
                        target="_blank"
                      >
                        <VisibilityOutlined fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </Paper>
                
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="subtitle1" gutterBottom>Price</Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                      <Typography variant="body2">
                        {formatPrice(selectedDataset.price)}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle1" gutterBottom>Status</Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                      <Chip 
                        label={selectedDataset.active ? "Active" : "Inactive"} 
                        color={selectedDataset.active ? "success" : "default"} 
                      />
                    </Paper>
                  </Grid>
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            {!selectedDataset.showSummary && selectedDataset.summary && (
              <Button onClick={() => setSelectedDataset({ ...selectedDataset, showSummary: true })}>
                View Summary
              </Button>
            )}
            {selectedDataset.showSummary && (
              <Button onClick={() => setSelectedDataset({ ...selectedDataset, showSummary: false })}>
                View Details
              </Button>
            )}
            <Button onClick={handleCloseDialog}>Close</Button>
          </DialogActions>
        </Dialog>
      )}
    </Paper>
  );
};

export default DatasetList;