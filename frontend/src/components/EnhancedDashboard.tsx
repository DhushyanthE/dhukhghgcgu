import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

interface DashboardData {
  bigData: {
    activeJobs: number;
    processedRecords: number;
    analyticsResults: number;
  };
  neuralNetworks: {
    activeModels: number;
    trainingJobs: number;
    predictions: number;
  };
  iot: {
    connectedDevices: number;
    dataPoints: number;
    alerts: number;
  };
  agenticAI: {
    activeAgents: number;
    completedTasks: number;
    collaborations: number;
  };
  realTimeMetrics: {
    timestamp: string;
    value: number;
  }[];
}

const EnhancedDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard/enhanced');
      const data = await response.json();
      setDashboardData(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="text-center text-red-500">
        Failed to load dashboard data
      </div>
    );
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Enhanced Kontour Dashboard</h1>
        <Badge variant="outline" className="text-green-600">
          Real-time Active
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="bigdata">Big Data</TabsTrigger>
          <TabsTrigger value="neural">Neural Networks</TabsTrigger>
          <TabsTrigger value="iot">IoT</TabsTrigger>
          <TabsTrigger value="agents">Agentic AI</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Big Data Jobs</CardTitle>
                <div className="h-4 w-4 text-blue-600">📊</div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData.bigData.activeJobs}</div>
                <p className="text-xs text-muted-foreground">
                  {dashboardData.bigData.processedRecords.toLocaleString()} records processed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Neural Models</CardTitle>
                <div className="h-4 w-4 text-green-600">🧠</div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData.neuralNetworks.activeModels}</div>
                <p className="text-xs text-muted-foreground">
                  {dashboardData.neuralNetworks.predictions.toLocaleString()} predictions made
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">IoT Devices</CardTitle>
                <div className="h-4 w-4 text-orange-600">🌐</div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData.iot.connectedDevices}</div>
                <p className="text-xs text-muted-foreground">
                  {dashboardData.iot.dataPoints.toLocaleString()} data points
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">AI Agents</CardTitle>
                <div className="h-4 w-4 text-purple-600">🤖</div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData.agenticAI.activeAgents}</div>
                <p className="text-xs text-muted-foreground">
                  {dashboardData.agenticAI.completedTasks} tasks completed
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Real-time System Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dashboardData.realTimeMetrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="timestamp" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bigdata" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Big Data Processing Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Active Jobs</span>
                    <Badge variant="secondary">{dashboardData.bigData.activeJobs}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Processed Records</span>
                    <Badge variant="secondary">{dashboardData.bigData.processedRecords.toLocaleString()}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Analytics Results</span>
                    <Badge variant="secondary">{dashboardData.bigData.analyticsResults}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Spark Cluster Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Master Node</span>
                    <Badge variant="outline" className="text-green-600">Active</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Worker Nodes</span>
                    <Badge variant="outline" className="text-green-600">2 Active</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Memory Usage</span>
                    <Badge variant="outline">4GB / 8GB</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="neural" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Neural Network Models</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Active Models</span>
                    <Badge variant="secondary">{dashboardData.neuralNetworks.activeModels}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Training Jobs</span>
                    <Badge variant="secondary">{dashboardData.neuralNetworks.trainingJobs}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Total Predictions</span>
                    <Badge variant="secondary">{dashboardData.neuralNetworks.predictions.toLocaleString()}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Model Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={[
                    { name: 'TensorFlow', accuracy: 0.92 },
                    { name: 'PyTorch', accuracy: 0.89 },
                    { name: 'Quantum Enhanced', accuracy: 0.95 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="accuracy" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="iot" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>IoT Device Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Connected Devices</span>
                    <Badge variant="secondary">{dashboardData.iot.connectedDevices}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Data Points Today</span>
                    <Badge variant="secondary">{dashboardData.iot.dataPoints.toLocaleString()}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Active Alerts</span>
                    <Badge variant={dashboardData.iot.alerts > 0 ? "destructive" : "secondary"}>
                      {dashboardData.iot.alerts}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Device Types Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Sensors', value: 45 },
                        { name: 'Actuators', value: 25 },
                        { name: 'Gateways', value: 20 },
                        { name: 'Others', value: 10 }
                      ]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {[
                        { name: 'Sensors', value: 45 },
                        { name: 'Actuators', value: 25 },
                        { name: 'Gateways', value: 20 },
                        { name: 'Others', value: 10 }
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="agents" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Agentic AI Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Active Agents</span>
                    <Badge variant="secondary">{dashboardData.agenticAI.activeAgents}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Completed Tasks</span>
                    <Badge variant="secondary">{dashboardData.agenticAI.completedTasks}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Agent Collaborations</span>
                    <Badge variant="secondary">{dashboardData.agenticAI.collaborations}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Agent Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={[
                    { name: 'Trading', efficiency: 0.88 },
                    { name: 'Security', efficiency: 0.92 },
                    { name: 'Analytics', efficiency: 0.85 },
                    { name: 'Optimization', efficiency: 0.90 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="efficiency" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center space-x-4">
        <Button onClick={fetchDashboardData} variant="outline">
          Refresh Data
        </Button>
        <Button variant="outline">
          Export Report
        </Button>
        <Button variant="outline">
          Configure Alerts
        </Button>
      </div>
    </div>
  );
};

export default EnhancedDashboard;
