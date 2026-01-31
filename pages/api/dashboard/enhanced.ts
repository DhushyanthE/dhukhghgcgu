import type { NextApiRequest, NextApiResponse } from 'next';

type DashboardData = {
  timestamp: number;
  metrics: {
    apiGateway: {
      status: 'Running' | 'Error' | 'Starting';
      requests: number;
      responseTime: number;
    };
    bigData: {
      activeJobs: number;
      processedRecords: number;
      queueSize: number;
    };
    neuralNetworks: {
      activeModels: number;
      predictions: number;
      accuracy: number;
    };
    iotDevices: {
      connected: number;
      dataPoints: number;
      alerts: number;
    };
    agenticAI: {
      activeAgents: number;
      tasks: number;
      efficiency: number;
    };
    systemHealth: {
      overall: number;
      cpu: number;
      memory: number;
      disk: number;
    };
  };
  services: Array<{
    name: string;
    port: number;
    status: 'Running' | 'Starting' | 'Error' | 'Stopped';
    uptime: number;
    responseTime: number;
  }>;
  alerts: Array<{
    id: string;
    level: 'info' | 'warning' | 'error';
    message: string;
    timestamp: number;
  }>;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<DashboardData>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      timestamp: Date.now(),
      metrics: {
        apiGateway: { status: 'Error', requests: 0, responseTime: 0 },
        bigData: { activeJobs: 0, processedRecords: 0, queueSize: 0 },
        neuralNetworks: { activeModels: 0, predictions: 0, accuracy: 0 },
        iotDevices: { connected: 0, dataPoints: 0, alerts: 0 },
        agenticAI: { activeAgents: 0, tasks: 0, efficiency: 0 },
        systemHealth: { overall: 0, cpu: 0, memory: 0, disk: 0 }
      },
      services: [],
      alerts: []
    });
  }

  try {
    // Generate realistic mock data
    const now = Date.now();
    
    const dashboardData: DashboardData = {
      timestamp: now,
      metrics: {
        apiGateway: {
          status: Math.random() > 0.1 ? 'Running' : 'Error',
          requests: Math.floor(Math.random() * 1000) + 500,
          responseTime: Math.floor(Math.random() * 100) + 50
        },
        bigData: {
          activeJobs: Math.floor(Math.random() * 10) + 3,
          processedRecords: Math.floor(Math.random() * 100000) + 50000,
          queueSize: Math.floor(Math.random() * 50) + 10
        },
        neuralNetworks: {
          activeModels: Math.floor(Math.random() * 5) + 6,
          predictions: Math.floor(Math.random() * 500) + 200,
          accuracy: Math.round((Math.random() * 10 + 85) * 100) / 100
        },
        iotDevices: {
          connected: Math.floor(Math.random() * 20) + 35,
          dataPoints: Math.floor(Math.random() * 10000) + 5000,
          alerts: Math.floor(Math.random() * 5)
        },
        agenticAI: {
          activeAgents: Math.floor(Math.random() * 4) + 4,
          tasks: Math.floor(Math.random() * 20) + 10,
          efficiency: Math.round((Math.random() * 15 + 80) * 100) / 100
        },
        systemHealth: {
          overall: Math.round((Math.random() * 5 + 95) * 100) / 100,
          cpu: Math.round((Math.random() * 30 + 20) * 100) / 100,
          memory: Math.round((Math.random() * 40 + 30) * 100) / 100,
          disk: Math.round((Math.random() * 20 + 15) * 100) / 100
        }
      },
      services: [
        {
          name: 'API Gateway',
          port: 8080,
          status: Math.random() > 0.1 ? 'Running' : 'Starting',
          uptime: Math.floor(Math.random() * 86400000) + 3600000, // 1-24 hours
          responseTime: Math.floor(Math.random() * 100) + 50
        },
        {
          name: 'Big Data Service',
          port: 8040,
          status: Math.random() > 0.2 ? 'Running' : 'Starting',
          uptime: Math.floor(Math.random() * 86400000),
          responseTime: Math.floor(Math.random() * 200) + 100
        },
        {
          name: 'Neural Network Service',
          port: 8050,
          status: Math.random() > 0.15 ? 'Running' : 'Starting',
          uptime: Math.floor(Math.random() * 86400000),
          responseTime: Math.floor(Math.random() * 150) + 75
        },
        {
          name: 'IoT Processing Service',
          port: 8060,
          status: Math.random() > 0.1 ? 'Running' : 'Starting',
          uptime: Math.floor(Math.random() * 86400000),
          responseTime: Math.floor(Math.random() * 120) + 60
        },
        {
          name: 'Agentic AI Service',
          port: 8070,
          status: Math.random() > 0.2 ? 'Running' : 'Starting',
          uptime: Math.floor(Math.random() * 86400000),
          responseTime: Math.floor(Math.random() * 180) + 90
        }
      ],
      alerts: [
        ...(Math.random() > 0.7 ? [{
          id: `alert_${now}_1`,
          level: 'warning' as const,
          message: 'High memory usage detected on Neural Network Service',
          timestamp: now - Math.floor(Math.random() * 3600000)
        }] : []),
        ...(Math.random() > 0.8 ? [{
          id: `alert_${now}_2`,
          level: 'info' as const,
          message: 'New AI model deployed successfully',
          timestamp: now - Math.floor(Math.random() * 1800000)
        }] : []),
        ...(Math.random() > 0.9 ? [{
          id: `alert_${now}_3`,
          level: 'error' as const,
          message: 'Connection timeout to external API',
          timestamp: now - Math.floor(Math.random() * 600000)
        }] : [])
      ]
    };

    res.status(200).json(dashboardData);
  } catch (error) {
    console.error('Dashboard API error:', error);
    
    res.status(500).json({
      timestamp: Date.now(),
      metrics: {
        apiGateway: { status: 'Error', requests: 0, responseTime: 0 },
        bigData: { activeJobs: 0, processedRecords: 0, queueSize: 0 },
        neuralNetworks: { activeModels: 0, predictions: 0, accuracy: 0 },
        iotDevices: { connected: 0, dataPoints: 0, alerts: 0 },
        agenticAI: { activeAgents: 0, tasks: 0, efficiency: 0 },
        systemHealth: { overall: 0, cpu: 0, memory: 0, disk: 0 }
      },
      services: [],
      alerts: [{
        id: 'error_' + Date.now(),
        level: 'error',
        message: 'Dashboard API error occurred',
        timestamp: Date.now()
      }]
    });
  }
}
