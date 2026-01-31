// Advanced Analytics Dashboard for Kontour Coin
class AdvancedAnalyticsManager {
    constructor() {
        this.analyticsData = new Map();
        this.realTimeMetrics = new Map();
        this.quantumMetrics = new Map();
        this.securityMetrics = new Map();
        this.designProjects = new Map();
        this.updateInterval = null;
        this.init();
    }

    init() {
        this.loadAnalyticsModules();
        this.setupEventListeners();
        this.startRealTimeUpdates();
        this.connectWebSockets();
    }

    async loadAnalyticsModules() {
        try {
            // Load Data Monetization Analytics
            const monetizationResponse = await fetch('http://localhost:8004/api/analytics/data-monetization');
            if (monetizationResponse.ok) {
                const data = await monetizationResponse.json();
                this.analyticsData.set('monetization', data.report);
            }

            // Load Strategic Decision Analytics
            const strategicResponse = await fetch('http://localhost:8004/api/analytics/strategic-decisions/cryptocurrency');
            if (strategicResponse.ok) {
                const data = await strategicResponse.json();
                this.analyticsData.set('strategic', data.analysis);
            }

            // Load Digital Transformation Report
            const transformationResponse = await fetch('http://localhost:8004/api/analytics/digital-transformation');
            if (transformationResponse.ok) {
                const data = await transformationResponse.json();
                this.analyticsData.set('transformation', data.report);
            }

            // Load Enterprise Intelligence
            const intelligenceResponse = await fetch('http://localhost:8004/api/analytics/enterprise-intelligence');
            if (intelligenceResponse.ok) {
                const data = await intelligenceResponse.json();
                this.analyticsData.set('intelligence', data.report);
            }

            this.updateAnalyticsDashboard();
        } catch (error) {
            console.log('Loading mock analytics data...');
            this.loadMockAnalytics();
        }
    }

    loadMockAnalytics() {
        // Mock data for offline functionality
        this.analyticsData.set('monetization', {
            summary: {
                total_revenue: 573000,
                average_growth_rate: 0.21,
                data_value_score: 0.87,
                monetization_efficiency: 0.73
            },
            revenue_breakdown: [
                { source: 'API_Access', value: 125000, growth: 0.15 },
                { source: 'Premium_Analytics', value: 89000, growth: 0.22 },
                { source: 'Data_Licensing', value: 156000, growth: 0.18 },
                { source: 'AI_Insights', value: 203000, growth: 0.28 }
            ]
        });

        this.analyticsData.set('strategic', {
            performance_metrics: {
                overall_success_rate: 0.89,
                implementation_efficiency: 0.92,
                strategic_alignment: 0.85
            },
            ai_recommendations: [
                {
                    strategy: 'Quantum-Enhanced DeFi Protocols',
                    confidence: 0.87,
                    expected_roi: 0.34,
                    implementation_timeline: '6-9 months'
                }
            ]
        });

        this.updateAnalyticsDashboard();
    }

    setupEventListeners() {
        // Analytics filter buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('analytics-filter-btn')) {
                document.querySelectorAll('.analytics-filter-btn').forEach(btn => 
                    btn.classList.remove('active'));
                e.target.classList.add('active');
                
                const filter = e.target.dataset.filter;
                this.filterAnalytics(filter);
            }
        });

        // Generate report buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('generate-report-btn')) {
                const reportType = e.target.dataset.reportType;
                this.generateCustomReport(reportType);
            }
        });
    }

    connectWebSockets() {
        try {
            // Analytics WebSocket
            const analyticsWs = new WebSocket('ws://localhost:8004');
            analyticsWs.onmessage = (event) => {
                const data = JSON.parse(event.data);
                if (data.type === 'analytics_update') {
                    this.handleAnalyticsUpdate(data.metrics);
                }
            };

            // Quantum-Genomics WebSocket
            const quantumWs = new WebSocket('ws://localhost:8005');
            quantumWs.onmessage = (event) => {
                const data = JSON.parse(event.data);
                if (data.type === 'quantum_genomic_update') {
                    this.handleQuantumUpdate(data.metrics);
                }
            };

            // Security-Design WebSocket
            const securityWs = new WebSocket('ws://localhost:8006');
            securityWs.onmessage = (event) => {
                const data = JSON.parse(event.data);
                if (data.type === 'security_design_update') {
                    this.handleSecurityUpdate(data.metrics);
                }
            };
        } catch (error) {
            console.log('WebSocket connections failed, using polling');
        }
    }

    handleAnalyticsUpdate(metrics) {
        Object.entries(metrics).forEach(([key, value]) => {
            this.realTimeMetrics.set(key, value);
        });
        this.updateRealTimeMetricsDisplay();
    }

    handleQuantumUpdate(metrics) {
        Object.entries(metrics).forEach(([key, value]) => {
            this.quantumMetrics.set(key, value);
        });
        this.updateQuantumMetricsDisplay();
    }

    handleSecurityUpdate(metrics) {
        Object.entries(metrics).forEach(([key, value]) => {
            this.securityMetrics.set(key, value);
        });
        this.updateSecurityMetricsDisplay();
    }

    updateAnalyticsDashboard() {
        this.updateMonetizationDashboard();
        this.updateStrategicDashboard();
        this.updateTransformationDashboard();
        this.updateIntelligenceDashboard();
    }

    updateMonetizationDashboard() {
        const monetization = this.analyticsData.get('monetization');
        if (!monetization) return;

        const container = document.getElementById('monetization-dashboard');
        if (!container) return;

        container.innerHTML = `
            <div class="analytics-section">
                <h3>💰 Data Monetization Analytics</h3>
                
                <div class="metrics-grid">
                    <div class="metric-card">
                        <div class="metric-value">$${monetization.summary.total_revenue.toLocaleString()}</div>
                        <div class="metric-label">Total Revenue</div>
                        <div class="metric-change positive">+${(monetization.summary.average_growth_rate * 100).toFixed(1)}%</div>
                    </div>
                    
                    <div class="metric-card">
                        <div class="metric-value">${(monetization.summary.data_value_score * 100).toFixed(1)}%</div>
                        <div class="metric-label">Data Value Score</div>
                        <div class="metric-change positive">+2.3%</div>
                    </div>
                    
                    <div class="metric-card">
                        <div class="metric-value">${(monetization.summary.monetization_efficiency * 100).toFixed(1)}%</div>
                        <div class="metric-label">Monetization Efficiency</div>
                        <div class="metric-change positive">+1.8%</div>
                    </div>
                </div>
                
                <div class="revenue-breakdown">
                    <h4>Revenue Streams</h4>
                    <div class="revenue-chart">
                        ${monetization.revenue_breakdown.map(stream => `
                            <div class="revenue-item">
                                <div class="revenue-source">${stream.source.replace('_', ' ')}</div>
                                <div class="revenue-bar">
                                    <div class="revenue-fill" style="width: ${(stream.value / monetization.summary.total_revenue) * 100}%"></div>
                                </div>
                                <div class="revenue-value">$${stream.value.toLocaleString()}</div>
                                <div class="revenue-growth">+${(stream.growth * 100).toFixed(1)}%</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    updateStrategicDashboard() {
        const strategic = this.analyticsData.get('strategic');
        if (!strategic) return;

        const container = document.getElementById('strategic-dashboard');
        if (!container) return;

        container.innerHTML = `
            <div class="analytics-section">
                <h3>🎯 Strategic Decision Analytics</h3>
                
                <div class="strategic-metrics">
                    <div class="metric-card">
                        <div class="metric-value">${(strategic.performance_metrics.overall_success_rate * 100).toFixed(1)}%</div>
                        <div class="metric-label">Success Rate</div>
                    </div>
                    
                    <div class="metric-card">
                        <div class="metric-value">${(strategic.performance_metrics.implementation_efficiency * 100).toFixed(1)}%</div>
                        <div class="metric-label">Implementation Efficiency</div>
                    </div>
                    
                    <div class="metric-card">
                        <div class="metric-value">${(strategic.performance_metrics.strategic_alignment * 100).toFixed(1)}%</div>
                        <div class="metric-label">Strategic Alignment</div>
                    </div>
                </div>
                
                <div class="ai-recommendations">
                    <h4>🤖 AI Recommendations</h4>
                    ${strategic.ai_recommendations.map(rec => `
                        <div class="recommendation-card">
                            <div class="rec-header">
                                <h5>${rec.strategy}</h5>
                                <span class="confidence-badge">${(rec.confidence * 100).toFixed(0)}% confidence</span>
                            </div>
                            <div class="rec-metrics">
                                <span class="roi">ROI: ${(rec.expected_roi * 100).toFixed(1)}%</span>
                                <span class="timeline">Timeline: ${rec.implementation_timeline}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    updateRealTimeMetricsDisplay() {
        const container = document.getElementById('real-time-metrics');
        if (!container) return;

        const metrics = Array.from(this.realTimeMetrics.entries());
        
        container.innerHTML = `
            <div class="real-time-section">
                <h3>⚡ Real-Time Analytics</h3>
                <div class="real-time-grid">
                    ${metrics.map(([key, value]) => `
                        <div class="real-time-metric">
                            <div class="metric-name">${key.replace(/_/g, ' ').toUpperCase()}</div>
                            <div class="metric-value">${this.formatMetricValue(value)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    updateQuantumMetricsDisplay() {
        const container = document.getElementById('quantum-metrics');
        if (!container) return;

        const metrics = Array.from(this.quantumMetrics.entries());
        
        container.innerHTML = `
            <div class="quantum-section">
                <h3>⚛️ Quantum Computing Metrics</h3>
                <div class="quantum-grid">
                    ${metrics.map(([key, value]) => `
                        <div class="quantum-metric">
                            <div class="metric-name">${key.replace(/_/g, ' ').toUpperCase()}</div>
                            <div class="metric-value">${this.formatMetricValue(value)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    updateSecurityMetricsDisplay() {
        const container = document.getElementById('security-metrics');
        if (!container) return;

        const metrics = Array.from(this.securityMetrics.entries());
        
        container.innerHTML = `
            <div class="security-section">
                <h3>🛡️ Security & Design Metrics</h3>
                <div class="security-grid">
                    ${metrics.map(([key, value]) => `
                        <div class="security-metric">
                            <div class="metric-name">${key.replace(/_/g, ' ').toUpperCase()}</div>
                            <div class="metric-value">${this.formatMetricValue(value)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    formatMetricValue(value) {
        if (typeof value === 'number') {
            if (value < 1) {
                return (value * 100).toFixed(1) + '%';
            } else if (value > 1000) {
                return value.toLocaleString();
            } else {
                return value.toFixed(2);
            }
        }
        return value;
    }

    async generateCustomReport(reportType) {
        try {
            let response;
            switch (reportType) {
                case 'quantum':
                    response = await fetch('http://localhost:8005/api/quantum/jobs');
                    break;
                case 'genomics':
                    response = await fetch('http://localhost:8005/api/genomics/analyses');
                    break;
                case 'security':
                    response = await fetch('http://localhost:8006/api/security/report/kontour_system');
                    break;
                case 'design':
                    response = await fetch('http://localhost:8006/api/design/frame-problem', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            problem_statement: 'Improve user experience for crypto trading',
                            stakeholders: ['traders', 'investors', 'developers'],
                            context: 'AI-powered platform'
                        })
                    });
                    break;
                default:
                    throw new Error('Unknown report type');
            }

            if (response.ok) {
                const data = await response.json();
                this.displayCustomReport(reportType, data);
            }
        } catch (error) {
            console.error('Error generating report:', error);
            this.showNotification('Failed to generate report', 'error');
        }
    }

    displayCustomReport(reportType, data) {
        const modal = document.getElementById('report-modal');
        if (!modal) return;

        const content = modal.querySelector('.report-content');
        content.innerHTML = `
            <h3>${reportType.toUpperCase()} Report</h3>
            <div class="report-data">
                <pre>${JSON.stringify(data, null, 2)}</pre>
            </div>
        `;

        modal.classList.add('active');
    }

    filterAnalytics(filter) {
        const sections = document.querySelectorAll('.analytics-section');
        sections.forEach(section => {
            if (filter === 'all' || section.classList.contains(filter)) {
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
            }
        });
    }

    startRealTimeUpdates() {
        this.updateInterval = setInterval(() => {
            this.loadAnalyticsModules();
        }, 10000); // Update every 10 seconds
    }

    showNotification(message, type = 'info') {
        if (window.workflowManager) {
            window.workflowManager.showNotification(message, type);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }

    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
    }
}

// Global analytics manager instance
let advancedAnalytics;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('advanced-analytics-dashboard')) {
        advancedAnalytics = new AdvancedAnalyticsManager();
        window.advancedAnalytics = advancedAnalytics;
    }
});

// Global functions
function generateReport(reportType) {
    if (advancedAnalytics) {
        advancedAnalytics.generateCustomReport(reportType);
    }
}

function filterAnalytics(filter) {
    if (advancedAnalytics) {
        advancedAnalytics.filterAnalytics(filter);
    }
}

function closeReportModal() {
    const modal = document.getElementById('report-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}
