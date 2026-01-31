import type { NextApiRequest, NextApiResponse } from 'next';

type HealthResponse = {
  status: 'UP' | 'DOWN';
  timestamp: number;
  version: string;
  services: {
    database: 'UP' | 'DOWN';
    blockchain: 'UP' | 'DOWN';
    quantum: 'UP' | 'DOWN';
    ai: 'UP' | 'DOWN';
  };
  uptime: number;
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
};

const startTime = Date.now();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<HealthResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      status: 'DOWN',
      timestamp: Date.now(),
      version: '1.0.0',
      services: {
        database: 'DOWN',
        blockchain: 'DOWN',
        quantum: 'DOWN',
        ai: 'DOWN'
      },
      uptime: 0,
      memory: {
        used: 0,
        total: 0,
        percentage: 0
      }
    });
  }

  try {
    // Check memory usage
    const memoryUsage = process.memoryUsage();
    const totalMemory = memoryUsage.heapTotal;
    const usedMemory = memoryUsage.heapUsed;
    const memoryPercentage = (usedMemory / totalMemory) * 100;

    // Calculate uptime
    const uptime = Date.now() - startTime;

    // Mock service checks (in a real app, these would be actual health checks)
    const services = {
      database: Math.random() > 0.1 ? 'UP' as const : 'DOWN' as const,
      blockchain: Math.random() > 0.05 ? 'UP' as const : 'DOWN' as const,
      quantum: Math.random() > 0.15 ? 'UP' as const : 'DOWN' as const,
      ai: Math.random() > 0.1 ? 'UP' as const : 'DOWN' as const
    };

    // Overall status
    const allServicesUp = Object.values(services).every(status => status === 'UP');
    const overallStatus = allServicesUp ? 'UP' : 'DOWN';

    const healthResponse: HealthResponse = {
      status: overallStatus,
      timestamp: Date.now(),
      version: '1.0.0',
      services,
      uptime,
      memory: {
        used: usedMemory,
        total: totalMemory,
        percentage: Math.round(memoryPercentage * 100) / 100
      }
    };

    // Set appropriate status code
    const statusCode = overallStatus === 'UP' ? 200 : 503;
    
    res.status(statusCode).json(healthResponse);
  } catch (error) {
    console.error('Health check error:', error);
    
    res.status(503).json({
      status: 'DOWN',
      timestamp: Date.now(),
      version: '1.0.0',
      services: {
        database: 'DOWN',
        blockchain: 'DOWN',
        quantum: 'DOWN',
        ai: 'DOWN'
      },
      uptime: Date.now() - startTime,
      memory: {
        used: 0,
        total: 0,
        percentage: 0
      }
    });
  }
}
