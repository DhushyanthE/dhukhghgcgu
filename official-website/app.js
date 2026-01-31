/**
 * Kontour Coin Official Website JavaScript
 * Real-time data integration with AI APIs and Silicon Valley data
 */

class KontourCoinApp {
    constructor() {
        this.apiBaseUrl = 'http://localhost:3002/api';
        this.socket = null;
        this.priceChart = null;
        this.currentPeriod = '24h';
        this.marketData = {};
        this.aiMetrics = {};
        
        this.init();
    }

    async init() {
        console.log('🚀 Initializing Kontour Coin App...');
        
        // Initialize WebSocket connection
        this.initWebSocket();
        
        // Load initial data
        await this.loadMarketData();
        await this.loadAIMetrics();
        
        // Initialize price chart
        this.initPriceChart();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Start real-time updates
        this.startRealTimeUpdates();
        
        console.log('✅ Kontour Coin App initialized successfully');
    }

    initWebSocket() {
        try {
            this.socket = io('http://localhost:3002');
            
            this.socket.on('connect', () => {
                console.log('🔌 WebSocket connected');
                this.socket.emit('subscribe', ['market', 'ai', 'quantum']);
            });

            this.socket.on('marketUpdate', (data) => {
                this.updateMarketData(data);
            });

            this.socket.on('aiUpdate', (data) => {
                this.updateAIMetrics(data);
            });

            this.socket.on('disconnect', () => {
                console.log('🔌 WebSocket disconnected');
            });

        } catch (error) {
            console.error('❌ WebSocket connection failed:', error);
        }
    }

    async loadMarketData() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/market/overview`);
            const data = await response.json();
            
            this.marketData = data;
            this.updateMarketDisplay(data);
            
        } catch (error) {
            console.error('❌ Failed to load market data:', error);
            this.showFallbackData();
        }
    }

    async loadAIMetrics() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/ai/agents`);
            const data = await response.json();
            
            this.aiMetrics = data;
            this.updateAIDisplay(data);
            
        } catch (error) {
            console.error('❌ Failed to load AI metrics:', error);
        }
    }

    updateMarketData(data) {
        this.marketData = { ...this.marketData, ...data };
        this.updateMarketDisplay(this.marketData);
    }

    updateAIMetrics(data) {
        this.aiMetrics = { ...this.aiMetrics, ...data };
        this.updateAIDisplay(this.aiMetrics);
    }

    updateMarketDisplay(data) {
        // Update price ticker
        const ktrPrice = data.kontourPrice || data.kontour?.price || 1.25;
        const ktrChange = data.priceChange24h || data.kontour?.priceChange24h || 5.67;
        
        this.updateElement('ktrPrice', `$${ktrPrice.toFixed(2)}`);
        this.updateElement('ktrChange', `${ktrChange > 0 ? '+' : ''}${ktrChange.toFixed(2)}%`);
        this.updateChangeClass('ktrChange', ktrChange);

        // Update stats
        this.updateElement('marketCap', this.formatCurrency(data.marketCap || 625000000));
        this.updateElement('volume24h', this.formatCurrency(data.volume24h || 15000000));
        this.updateElement('holders', this.formatNumber(data.holders || 125000));

        // Update crypto prices if available
        if (data.crypto) {
            if (data.crypto.bitcoin) {
                this.updateElement('btcPrice', `$${this.formatNumber(data.crypto.bitcoin.price)}`);
                this.updateElement('btcChange', `${data.crypto.bitcoin.change24h > 0 ? '+' : ''}${data.crypto.bitcoin.change24h.toFixed(2)}%`);
                this.updateChangeClass('btcChange', data.crypto.bitcoin.change24h);
            }
            
            if (data.crypto.ethereum) {
                this.updateElement('ethPrice', `$${this.formatNumber(data.crypto.ethereum.price)}`);
                this.updateElement('ethChange', `${data.crypto.ethereum.change24h > 0 ? '+' : ''}${data.crypto.ethereum.change24h.toFixed(2)}%`);
                this.updateChangeClass('ethChange', data.crypto.ethereum.change24h);
            }
        }
    }

    updateAIDisplay(data) {
        const totalAgents = data.totalAgents || data.total || 67;
        this.updateElement('aiAgents', this.formatNumber(totalAgents));
        this.updateElement('activeAgents', this.formatNumber(data.activeWorkflows || data.active || 23));
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    updateChangeClass(id, change) {
        const element = document.getElementById(id);
        if (element) {
            element.className = element.className.replace(/positive|negative/g, '');
            element.classList.add('price-change', change >= 0 ? 'positive' : 'negative');
        }
    }

    formatCurrency(value) {
        if (value >= 1e9) {
            return `$${(value / 1e9).toFixed(1)}B`;
        } else if (value >= 1e6) {
            return `$${(value / 1e6).toFixed(1)}M`;
        } else if (value >= 1e3) {
            return `$${(value / 1e3).toFixed(1)}K`;
        }
        return `$${value.toFixed(2)}`;
    }

    formatNumber(value) {
        if (value >= 1e6) {
            return `${(value / 1e6).toFixed(1)}M`;
        } else if (value >= 1e3) {
            return `${(value / 1e3).toFixed(1)}K`;
        }
        return value.toString();
    }

    async initPriceChart() {
        const ctx = document.getElementById('priceChart');
        if (!ctx) return;

        try {
            const priceData = await this.loadPriceHistory('24h');
            
            this.priceChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: priceData.map(point => new Date(point.timestamp).toLocaleTimeString()),
                    datasets: [{
                        label: 'KTR Price',
                        data: priceData.map(point => point.price),
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0,
                        pointHoverRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        x: {
                            display: true,
                            grid: {
                                color: 'rgba(255, 255, 255, 0.1)'
                            },
                            ticks: {
                                color: '#a1a1aa'
                            }
                        },
                        y: {
                            display: true,
                            grid: {
                                color: 'rgba(255, 255, 255, 0.1)'
                            },
                            ticks: {
                                color: '#a1a1aa',
                                callback: function(value) {
                                    return '$' + value.toFixed(2);
                                }
                            }
                        }
                    },
                    interaction: {
                        intersect: false,
                        mode: 'index'
                    }
                }
            });

        } catch (error) {
            console.error('❌ Failed to initialize price chart:', error);
        }
    }

    async loadPriceHistory(period) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/market/prices/history?period=${period}&interval=1h`);
            const data = await response.json();
            return data.data || this.generateFallbackPriceData(period);
        } catch (error) {
            console.error('❌ Failed to load price history:', error);
            return this.generateFallbackPriceData(period);
        }
    }

    generateFallbackPriceData(period) {
        const points = period === '24h' ? 24 : period === '7d' ? 168 : 720;
        const data = [];
        let price = 1.25;
        
        for (let i = 0; i < points; i++) {
            price *= (1 + (Math.random() - 0.5) * 0.02);
            data.push({
                timestamp: Date.now() - (points - i) * 3600000,
                price: price,
                volume: 500000 + Math.random() * 200000
            });
        }
        
        return data;
    }

    setupEventListeners() {
        // Chart period buttons
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const period = e.target.dataset.period;
                await this.updateChartPeriod(period);
                
                // Update active button
                document.querySelectorAll('.chart-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });

        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Add loading states to buttons
        document.querySelectorAll('.btn-primary, .btn-secondary, .cta-button').forEach(btn => {
            btn.addEventListener('click', function(e) {
                if (this.href && this.href.includes('#trade')) {
                    e.preventDefault();
                    this.classList.add('loading');
                    setTimeout(() => {
                        this.classList.remove('loading');
                        window.open('https://app.kontourcoin.com/trade', '_blank');
                    }, 1000);
                }
            });
        });
    }

    async updateChartPeriod(period) {
        this.currentPeriod = period;
        
        if (!this.priceChart) return;
        
        try {
            const priceData = await this.loadPriceHistory(period);
            
            this.priceChart.data.labels = priceData.map(point => {
                const date = new Date(point.timestamp);
                if (period === '24h') {
                    return date.toLocaleTimeString();
                } else if (period === '7d') {
                    return date.toLocaleDateString();
                } else {
                    return date.toLocaleDateString();
                }
            });
            
            this.priceChart.data.datasets[0].data = priceData.map(point => point.price);
            this.priceChart.update('none');
            
        } catch (error) {
            console.error('❌ Failed to update chart period:', error);
        }
    }

    startRealTimeUpdates() {
        // Update market data every 5 seconds
        setInterval(async () => {
            try {
                await this.loadMarketData();
            } catch (error) {
                console.error('❌ Real-time update failed:', error);
            }
        }, 5000);

        // Update AI metrics every 10 seconds
        setInterval(async () => {
            try {
                await this.loadAIMetrics();
            } catch (error) {
                console.error('❌ AI metrics update failed:', error);
            }
        }, 10000);

        // Update price chart every 30 seconds
        setInterval(async () => {
            if (this.priceChart && this.currentPeriod === '24h') {
                try {
                    const priceData = await this.loadPriceHistory(this.currentPeriod);
                    this.priceChart.data.labels = priceData.map(point => 
                        new Date(point.timestamp).toLocaleTimeString()
                    );
                    this.priceChart.data.datasets[0].data = priceData.map(point => point.price);
                    this.priceChart.update('none');
                } catch (error) {
                    console.error('❌ Chart update failed:', error);
                }
            }
        }, 30000);
    }

    showFallbackData() {
        // Show fallback data when API is unavailable
        this.updateMarketDisplay({
            kontourPrice: 1.25,
            priceChange24h: 5.67,
            marketCap: 625000000,
            volume24h: 15000000,
            holders: 125000,
            crypto: {
                bitcoin: { price: 45234, change24h: 2.34 },
                ethereum: { price: 3456, change24h: -1.23 }
            }
        });

        this.updateAIDisplay({
            totalAgents: 67,
            activeWorkflows: 23
        });
    }

    // Utility methods for external API calls
    async callAIAPI(endpoint, data) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/ai/${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            console.error(`❌ AI API call failed (${endpoint}):`, error);
            throw error;
        }
    }

    async callQuantumAPI(endpoint, data) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/quantum/${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            console.error(`❌ Quantum API call failed (${endpoint}):`, error);
            throw error;
        }
    }

    async getSiliconValleyData() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/siliconvalley/overview`);
            return await response.json();
        } catch (error) {
            console.error('❌ Silicon Valley data fetch failed:', error);
            throw error;
        }
    }
}

// Roadmap functionality
class RoadmapManager {
    constructor() {
        this.currentPhase = 0;
        this.autoRotateInterval = null;
        this.init();
    }

    init() {
        this.timelineItems = document.querySelectorAll('.timeline-item');
        this.phaseDetails = document.querySelectorAll('.phase-details');

        if (this.timelineItems.length === 0) return;

        this.bindEvents();
        this.startAutoRotate();
    }

    bindEvents() {
        this.timelineItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                this.selectPhase(index);
            });

            // Add hover effects
            item.addEventListener('mouseenter', () => {
                this.pauseAutoRotate();
            });

            item.addEventListener('mouseleave', () => {
                this.resumeAutoRotate();
            });
        });
    }

    selectPhase(index) {
        // Remove active class from all items
        this.timelineItems.forEach(i => i.classList.remove('active'));
        this.phaseDetails.forEach(p => p.classList.remove('active'));

        // Add active class to selected item
        this.timelineItems[index].classList.add('active');
        const targetPhase = document.getElementById(`phase-${index}`);
        if (targetPhase) {
            targetPhase.classList.add('active');
        }

        // Animate progress bars
        const progressFills = this.timelineItems[index].querySelectorAll('.progress-fill');
        progressFills.forEach(fill => {
            const width = fill.style.width;
            fill.style.width = '0%';
            setTimeout(() => {
                fill.style.width = width;
            }, 100);
        });

        this.currentPhase = index;
    }

    startAutoRotate() {
        this.autoRotateInterval = setInterval(() => {
            this.currentPhase = (this.currentPhase + 1) % this.timelineItems.length;
            this.selectPhase(this.currentPhase);
        }, 8000); // Rotate every 8 seconds
    }

    pauseAutoRotate() {
        if (this.autoRotateInterval) {
            clearInterval(this.autoRotateInterval);
            this.autoRotateInterval = null;
        }
    }

    resumeAutoRotate() {
        if (!this.autoRotateInterval) {
            this.startAutoRotate();
        }
    }
}

// Enhanced navigation
function initializeNavigation() {
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.nav-links a');

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.kontourApp = new KontourCoinApp();
    window.roadmapManager = new RoadmapManager();
    initializeNavigation();

    console.log('💎 Kontour Coin platform with roadmap initialized successfully!');
});

// Global functions for external access
window.KontourAPI = {
    predict: async (type, data, timeframe) => {
        return await window.kontourApp.callAIAPI('predict', { type, data, timeframe });
    },
    
    analyze: async (text, analysisType) => {
        return await window.kontourApp.callAIAPI('analyze', { text, analysisType });
    },
    
    quantumRandom: async (bits, count) => {
        return await window.kontourApp.callQuantumAPI('random', { bits, count });
    },
    
    getSVData: async () => {
        return await window.kontourApp.getSiliconValleyData();
    }
};

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = KontourCoinApp;
}
