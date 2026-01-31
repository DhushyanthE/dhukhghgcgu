import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export default function WorkflowVisualization({ workflowId }) {
  const [workflowData, setWorkflowData] = useState({ nodes: [], edges: [] });
  const [metrics, setMetrics] = useState({ cpu: [], memory: [], latency: [] });

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:3001?workflowId=${workflowId}`);

    ws.onmessage = (event) => {
      const update = JSON.parse(event.data);
      if (update.type === 'workflow_update') {
        setWorkflowData(prev => ({
          nodes: [...prev.nodes, ...update.data.newNodes],
          edges: [...prev.edges, ...update.data.newEdges]
        }));
        
        setMetrics(prev => ({
          cpu: [...prev.cpu, { x: Date.now(), y: update.data.metrics.cpu }],
          memory: [...prev.memory, { x: Date.now(), y: update.data.metrics.memory }],
          latency: [...prev.latency, { x: Date.now(), y: update.data.metrics.latency }]
        }));
      }
    };

    return () => ws.close();
  }, [workflowId]);

  const chartData = {
    datasets: [
      {
        label: 'CPU Usage (%)',
        data: metrics.cpu,
        borderColor: 'rgb(255, 99, 132)',
        tension: 0.1
      },
      {
        label: 'Memory Usage (MB)',
        data: metrics.memory,
        borderColor: 'rgb(54, 162, 235)',
        tension: 0.1
      },
      {
        label: 'Latency (ms)',
        data: metrics.latency,
        borderColor: 'rgb(75, 192, 192)',
        tension: 0.1
      }
    ]
  };

  return (
    <div className="workflow-dashboard">
      <div className="metrics-chart">
        <Line data={chartData} 
              options={{ responsive: true, scales: { x: { type: 'time' }}}} />
      </div>
      <div className="workflow-graph">
        {/* Add workflow visualization using react-flow or similar */}
      </div>
    </div>
  );
}