import axios from 'axios';

// Base URLs for different services
const INDEXING_API_URL = process.env.REACT_APP_INDEXING_API_URL || 'http://localhost:3013';
const INGESTION_API_URL = process.env.REACT_APP_INGESTION_API_URL || 'http://localhost:3011';
const AGI_API_URL = process.env.REACT_APP_AGI_API_URL || 'http://localhost:8010';
const ACCESS_API_URL = process.env.REACT_APP_ACCESS_API_URL || 'http://localhost:3012';

// Create axios instances for different services
const indexingApi = axios.create({
  baseURL: INDEXING_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

const ingestionApi = axios.create({
  baseURL: INGESTION_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

const agiApi = axios.create({
  baseURL: AGI_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

const accessApi = axios.create({
  baseURL: ACCESS_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Error handler
const handleError = (error) => {
  console.error('API Error:', error);
  
  if (error.response) {
    // The request was made and the server responded with a status code
    // that falls out of the range of 2xx
    throw new Error(error.response.data.error || 'Server error');
  } else if (error.request) {
    // The request was made but no response was received
    throw new Error('No response from server. Please check your connection.');
  } else {
    // Something happened in setting up the request that triggered an Error
    throw new Error(error.message || 'Unknown error occurred');
  }
};

// Dataset APIs
export const fetchDatasets = async (limit = 100, offset = 0) => {
  try {
    const response = await indexingApi.get('/api/datasets', {
      params: { limit, offset }
    });
    return response.data.datasets || [];
  } catch (error) {
    handleError(error);
  }
};

export const fetchDataset = async (id) => {
  try {
    const response = await indexingApi.get(`/api/datasets/${id}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const uploadDataset = async (formData) => {
  try {
    // For file uploads, we need to use multipart/form-data
    const response = await ingestionApi.post('/api/genomic-data', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Access Request APIs
export const fetchAccessRequests = async (limit = 100, offset = 0, dataId = null, requester = null) => {
  try {
    const params = { limit, offset };
    if (dataId) params.dataId = dataId;
    if (requester) params.requester = requester;
    
    const response = await indexingApi.get('/api/access-requests', { params });
    return response.data.accessRequests || [];
  } catch (error) {
    handleError(error);
  }
};

export const fetchAccessRequest = async (id) => {
  try {
    const response = await indexingApi.get(`/api/access-requests/${id}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const requestAccess = async (requestData) => {
  try {
    const response = await ingestionApi.post('/api/access-request', requestData);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// AGI Decision APIs
export const fetchAGIDecisions = async (limit = 100, offset = 0, dataId = null) => {
  try {
    const params = { limit, offset };
    if (dataId) params.dataId = dataId;
    
    const response = await indexingApi.get('/api/agi-decisions', { params });
    return response.data.agiDecisions || [];
  } catch (error) {
    handleError(error);
  }
};

export const fetchAGISummaries = async (limit = 100, offset = 0, dataId = null) => {
  try {
    const params = { limit, offset };
    if (dataId) params.dataId = dataId;
    
    const response = await indexingApi.get('/api/agi-summaries', { params });
    return response.data.agiSummaries || [];
  } catch (error) {
    handleError(error);
  }
};

export const simulateAGIDecision = async (simulationData) => {
  try {
    const response = await agiApi.post('/simulate', simulationData);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getPromptTemplates = async () => {
  try {
    const response = await agiApi.get('/templates');
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Access Management APIs
export const fetchPendingApprovals = async () => {
  try {
    const response = await accessApi.get('/api/approvals/pending');
    return response.data.approvals || [];
  } catch (error) {
    handleError(error);
  }
};

export const executeApproval = async (approvalId) => {
  try {
    const response = await accessApi.post(`/api/approvals/${approvalId}/execute`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const addApprovalSignature = async (approvalId, address, signature) => {
  try {
    const response = await accessApi.post(`/api/approvals/${approvalId}/approve`, {
      address,
      signature
    });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// System Metrics APIs
export const getSystemMetrics = async () => {
  try {
    const response = await indexingApi.get('/health');
    return response.data;
  } catch (error) {
    // For health endpoints, we'll just return a default object instead of throwing
    console.error('Error fetching system metrics:', error);
    return {
      services: [
        { name: 'Event Bus', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' },
        { name: 'AGI Orchestrator', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' },
        { name: 'Ingestion Service', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' },
        { name: 'Access Manager', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' },
        { name: 'Indexing & Cache', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' },
        { name: 'Quantum Utilities', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' }
      ],
      eventCounts: {
        'data:registered': 0,
        'access:requested': 0,
        'agi:decision': 0,
        'agi:summary': 0,
        'access:granted': 0,
        'access:denied': 0,
        'system:error': 0
      },
      performance: {
        avgResponseTime: 0,
        p95ResponseTime: 0,
        p99ResponseTime: 0,
        throughput: 0
      },
      resources: {
        cpuUsage: 0,
        memoryUsage: 0,
        diskUsage: 0,
        networkUsage: 0
      }
    };
  }
};

// IPFS APIs
export const fetchFromIPFS = async (cid) => {
  try {
    const response = await indexingApi.get(`/api/ipfs/${cid}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};import axios from 'axios';

// Base URLs for different services
const INDEXING_API_URL = process.env.REACT_APP_INDEXING_API_URL || 'http://localhost:3013';
const INGESTION_API_URL = process.env.REACT_APP_INGESTION_API_URL || 'http://localhost:3011';
const AGI_API_URL = process.env.REACT_APP_AGI_API_URL || 'http://localhost:8010';
const ACCESS_API_URL = process.env.REACT_APP_ACCESS_API_URL || 'http://localhost:3012';

// Create axios instances for different services
const indexingApi = axios.create({
  baseURL: INDEXING_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

const ingestionApi = axios.create({
  baseURL: INGESTION_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

const agiApi = axios.create({
  baseURL: AGI_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

const accessApi = axios.create({
  baseURL: ACCESS_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Error handler
const handleError = (error) => {
  console.error('API Error:', error);
  
  if (error.response) {
    // The request was made and the server responded with a status code
    // that falls out of the range of 2xx
    throw new Error(error.response.data.error || 'Server error');
  } else if (error.request) {
    // The request was made but no response was received
    throw new Error('No response from server. Please check your connection.');
  } else {
    // Something happened in setting up the request that triggered an Error
    throw new Error(error.message || 'Unknown error occurred');
  }
};

// Dataset APIs
export const fetchDatasets = async (limit = 100, offset = 0) => {
  try {
    const response = await indexingApi.get('/api/datasets', {
      params: { limit, offset }
    });
    return response.data.datasets || [];
  } catch (error) {
    handleError(error);
  }
};

export const fetchDataset = async (id) => {
  try {
    const response = await indexingApi.get(`/api/datasets/${id}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const uploadDataset = async (formData) => {
  try {
    // For file uploads, we need to use multipart/form-data
    const response = await ingestionApi.post('/api/genomic-data', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Access Request APIs
export const fetchAccessRequests = async (limit = 100, offset = 0, dataId = null, requester = null) => {
  try {
    const params = { limit, offset };
    if (dataId) params.dataId = dataId;
    if (requester) params.requester = requester;
    
    const response = await indexingApi.get('/api/access-requests', { params });
    return response.data.accessRequests || [];
  } catch (error) {
    handleError(error);
  }
};

export const fetchAccessRequest = async (id) => {
  try {
    const response = await indexingApi.get(`/api/access-requests/${id}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const requestAccess = async (requestData) => {
  try {
    const response = await ingestionApi.post('/api/access-request', requestData);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// AGI Decision APIs
export const fetchAGIDecisions = async (limit = 100, offset = 0, dataId = null) => {
  try {
    const params = { limit, offset };
    if (dataId) params.dataId = dataId;
    
    const response = await indexingApi.get('/api/agi-decisions', { params });
    return response.data.agiDecisions || [];
  } catch (error) {
    handleError(error);
  }
};

export const fetchAGISummaries = async (limit = 100, offset = 0, dataId = null) => {
  try {
    const params = { limit, offset };
    if (dataId) params.dataId = dataId;
    
    const response = await indexingApi.get('/api/agi-summaries', { params });
    return response.data.agiSummaries || [];
  } catch (error) {
    handleError(error);
  }
};

export const simulateAGIDecision = async (simulationData) => {
  try {
    const response = await agiApi.post('/simulate', simulationData);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getPromptTemplates = async () => {
  try {
    const response = await agiApi.get('/templates');
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Access Management APIs
export const fetchPendingApprovals = async () => {
  try {
    const response = await accessApi.get('/api/approvals/pending');
    return response.data.approvals || [];
  } catch (error) {
    handleError(error);
  }
};

export const executeApproval = async (approvalId) => {
  try {
    const response = await accessApi.post(`/api/approvals/${approvalId}/execute`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const addApprovalSignature = async (approvalId, address, signature) => {
  try {
    const response = await accessApi.post(`/api/approvals/${approvalId}/approve`, {
      address,
      signature
    });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// System Metrics APIs
export const getSystemMetrics = async () => {
  try {
    const response = await indexingApi.get('/health');
    return response.data;
  } catch (error) {
    // For health endpoints, we'll just return a default object instead of throwing
    console.error('Error fetching system metrics:', error);
    return {
      services: [
        { name: 'Event Bus', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' },
        { name: 'AGI Orchestrator', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' },
        { name: 'Ingestion Service', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' },
        { name: 'Access Manager', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' },
        { name: 'Indexing & Cache', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' },
        { name: 'Quantum Utilities', status: 'unknown', uptime: 'N/A', lastRestart: 'N/A' }
      ],
      eventCounts: {
        'data:registered': 0,
        'access:requested': 0,
        'agi:decision': 0,
        'agi:summary': 0,
        'access:granted': 0,
        'access:denied': 0,
        'system:error': 0
      },
      performance: {
        avgResponseTime: 0,
        p95ResponseTime: 0,
        p99ResponseTime: 0,
        throughput: 0
      },
      resources: {
        cpuUsage: 0,
        memoryUsage: 0,
        diskUsage: 0,
        networkUsage: 0
      }
    };
  }
};

// IPFS APIs
export const fetchFromIPFS = async (cid) => {
  try {
    const response = await indexingApi.get(`/api/ipfs/${cid}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};