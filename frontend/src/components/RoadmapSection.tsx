import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface RoadmapItem {
  period: string;
  title: string;
  status: 'Completed' | 'In Development' | 'Planned' | 'Not Started' | 'Conceptual';
  items: string[];
  progress?: number;
}

const RoadmapSection: React.FC = () => {
  const [selectedPhase, setSelectedPhase] = useState<number>(0);
  const [animationKey, setAnimationKey] = useState(0);

  const roadmapData: RoadmapItem[] = [
    {
      period: "2025 Q1-Q2",
      title: "Research & Design",
      status: "Planned",
      progress: 15,
      items: [
        "Whitepaper Development",
        "Node Specifications",
        "Security Audits",
        "Launch Educational Platform",
        "Interactive Learning Modules",
        "Community Tutorials",
        "Developer Documentation"
      ]
    },
    {
      period: "2025 Q3-2026 Q1",
      title: "Core Protocol Development",
      status: "In Development",
      progress: 35,
      items: [
        "Hybrid DPoS + BFT Consensus Codebase",
        "Sharding Implementation",
        "ZK-Rollup Framework",
        "Security Testing",
        "GameFi Platform Launch",
        "NFT Marketplace",
        "Play-to-Earn Mechanics",
        "Game Developer SDK"
      ]
    },
    {
      period: "2026 Q2-Q3",
      title: "Testnet Launch",
      status: "Not Started",
      progress: 0,
      items: [
        "Stress Testing (100,000 TPS)",
        "Cross-shard Validation",
        "Latency Testing",
        "Validator Onboarding",
        "Governance Portal",
        "Staking Platform",
        "Community Events",
        "DeFi Integration"
      ]
    },
    {
      period: "2026 Q4",
      title: "Mainnet Launch",
      status: "Not Started",
      progress: 0,
      items: [
        "101 Validator Nodes",
        "Regulatory Compliance (MSB, VASP, FSA)",
        "Exchange Integration",
        "Public Sale"
      ]
    },
    {
      period: "2027+",
      title: "Ecosystem Expansion",
      status: "Conceptual",
      progress: 0,
      items: [
        "Enterprise Partnerships",
        "DeFi Protocol Suite",
        "Launch in 50+ countries",
        "Implement quantum resistance",
        "Scale to 100k+ validators",
        "Deploy advanced DeFi protocols",
        "Cross-chain Integration",
        "Mobile App Launch",
        "Enterprise Solutions",
        "Advanced Trading Features",
        "Release enterprise APIs",
        "Launch institutional partnerships",
        "Obtain regulatory licenses",
        "Deploy institutional custody"
      ]
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationKey(prev => prev + 1);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return '#02c076';
      case 'In Development':
        return '#f0b90b';
      case 'Planned':
        return '#3b82f6';
      case 'Not Started':
        return '#6b7280';
      case 'Conceptual':
        return '#8b5cf6';
      default:
        return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed':
        return '✅';
      case 'In Development':
        return '🚧';
      case 'Planned':
        return '📋';
      case 'Not Started':
        return '⏳';
      case 'Conceptual':
        return '💡';
      default:
        return '📋';
    }
  };

  return (
    <div className="roadmap-section">
      <div className="roadmap-header">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <i className="fas fa-route"></i>
          Kontour Coin Roadmap
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Our journey to revolutionize cryptocurrency with quantum computing and AI
        </motion.p>
      </div>

      <div className="roadmap-container">
        {/* Timeline Navigation */}
        <div className="timeline-nav">
          {roadmapData.map((phase, index) => (
            <motion.button
              key={index}
              className={`timeline-btn ${selectedPhase === index ? 'active' : ''}`}
              onClick={() => setSelectedPhase(index)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{ '--status-color': getStatusColor(phase.status) } as React.CSSProperties}
            >
              <div className="timeline-period">{phase.period}</div>
              <div className="timeline-title">{phase.title}</div>
              <div className="timeline-status">
                <span className="status-icon">{getStatusIcon(phase.status)}</span>
                <span className="status-text">{phase.status}</span>
              </div>
              {phase.progress !== undefined && phase.progress > 0 && (
                <div className="progress-bar">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${phase.progress}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                </div>
              )}
            </motion.button>
          ))}
        </div>

        {/* Phase Details */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedPhase}
            className="phase-details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4 }}
          >
            <div className="phase-header">
              <div className="phase-info">
                <h3>{roadmapData[selectedPhase].title}</h3>
                <div className="phase-meta">
                  <span className="period">{roadmapData[selectedPhase].period}</span>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(roadmapData[selectedPhase].status) }}
                  >
                    {getStatusIcon(roadmapData[selectedPhase].status)} {roadmapData[selectedPhase].status}
                  </span>
                </div>
              </div>
              
              {roadmapData[selectedPhase].progress !== undefined && (
                <div className="progress-circle">
                  <svg width="80" height="80" viewBox="0 0 80 80">
                    <circle
                      cx="40"
                      cy="40"
                      r="35"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="6"
                      fill="none"
                    />
                    <motion.circle
                      cx="40"
                      cy="40"
                      r="35"
                      stroke={getStatusColor(roadmapData[selectedPhase].status)}
                      strokeWidth="6"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 35}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 35 }}
                      animate={{ 
                        strokeDashoffset: 2 * Math.PI * 35 * (1 - (roadmapData[selectedPhase].progress || 0) / 100)
                      }}
                      transition={{ duration: 1, delay: 0.5 }}
                    />
                  </svg>
                  <div className="progress-text">
                    {roadmapData[selectedPhase].progress}%
                  </div>
                </div>
              )}
            </div>

            <div className="phase-items">
              {roadmapData[selectedPhase].items.map((item, index) => (
                <motion.div
                  key={index}
                  className="phase-item"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <div className="item-icon">
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <div className="item-text">{item}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Key Metrics */}
      <motion.div
        className="roadmap-metrics"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.8 }}
      >
        <div className="metric-card">
          <div className="metric-icon">🎯</div>
          <div className="metric-value">100,000</div>
          <div className="metric-label">TPS Target</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">🔗</div>
          <div className="metric-value">101</div>
          <div className="metric-label">Validator Nodes</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">🌍</div>
          <div className="metric-value">50+</div>
          <div className="metric-label">Countries</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">⚛️</div>
          <div className="metric-value">100%</div>
          <div className="metric-label">Quantum Resistant</div>
        </div>
      </motion.div>

      <style jsx>{`
        .roadmap-section {
          padding: 5rem 2rem;
          background: linear-gradient(135deg, #0b0e11 0%, #1e2329 100%);
          color: #ffffff;
        }

        .roadmap-header {
          text-align: center;
          margin-bottom: 4rem;
        }

        .roadmap-header h2 {
          font-size: 2.5rem;
          font-weight: 800;
          margin-bottom: 1rem;
          background: linear-gradient(135deg, #f0b90b, #fcd535);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
        }

        .roadmap-header p {
          font-size: 1.125rem;
          color: #848e9c;
          max-width: 600px;
          margin: 0 auto;
        }

        .roadmap-container {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 3rem;
        }

        .timeline-nav {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .timeline-btn {
          background: #1e2329;
          border: 1px solid #2b3139;
          border-radius: 12px;
          padding: 1.5rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: left;
          position: relative;
          overflow: hidden;
        }

        .timeline-btn:hover {
          background: #2b3139;
          transform: translateX(5px);
        }

        .timeline-btn.active {
          background: rgba(240, 185, 11, 0.1);
          border-color: #f0b90b;
        }

        .timeline-btn::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: var(--status-color);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .timeline-btn.active::before {
          opacity: 1;
        }

        .timeline-period {
          font-size: 0.875rem;
          color: #848e9c;
          margin-bottom: 0.5rem;
          font-weight: 500;
        }

        .timeline-title {
          font-size: 1rem;
          font-weight: 600;
          color: #ffffff;
          margin-bottom: 0.75rem;
        }

        .timeline-status {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .status-icon {
          font-size: 0.875rem;
        }

        .status-text {
          font-size: 0.75rem;
          color: #848e9c;
          text-transform: uppercase;
          font-weight: 500;
        }

        .progress-bar {
          height: 4px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 2px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: var(--status-color);
          border-radius: 2px;
        }

        .phase-details {
          background: #1e2329;
          border: 1px solid #2b3139;
          border-radius: 16px;
          padding: 2rem;
        }

        .phase-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2rem;
        }

        .phase-info h3 {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: #ffffff;
        }

        .phase-meta {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .period {
          font-size: 0.875rem;
          color: #848e9c;
          font-weight: 500;
        }

        .status-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          color: #ffffff;
          text-transform: uppercase;
        }

        .progress-circle {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .progress-text {
          position: absolute;
          font-size: 1rem;
          font-weight: 700;
          color: #ffffff;
        }

        .phase-items {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1rem;
        }

        .phase-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .phase-item:hover {
          background: rgba(255, 255, 255, 0.05);
          transform: translateY(-2px);
        }

        .item-icon {
          color: #02c076;
          font-size: 1.125rem;
        }

        .item-text {
          font-size: 0.875rem;
          color: #ffffff;
          font-weight: 500;
        }

        .roadmap-metrics {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 2rem;
          margin-top: 4rem;
          max-width: 1200px;
          margin-left: auto;
          margin-right: auto;
        }

        .metric-card {
          background: #1e2329;
          border: 1px solid #2b3139;
          border-radius: 12px;
          padding: 2rem;
          text-align: center;
          transition: all 0.3s ease;
        }

        .metric-card:hover {
          background: #2b3139;
          transform: translateY(-5px);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }

        .metric-icon {
          font-size: 2rem;
          margin-bottom: 1rem;
        }

        .metric-value {
          font-size: 2rem;
          font-weight: 800;
          color: #f0b90b;
          margin-bottom: 0.5rem;
          font-family: 'JetBrains Mono', monospace;
        }

        .metric-label {
          font-size: 0.875rem;
          color: #848e9c;
          font-weight: 500;
        }

        @media (max-width: 768px) {
          .roadmap-container {
            grid-template-columns: 1fr;
            gap: 2rem;
          }

          .timeline-nav {
            flex-direction: row;
            overflow-x: auto;
            padding-bottom: 1rem;
          }

          .timeline-btn {
            min-width: 250px;
          }

          .phase-header {
            flex-direction: column;
            gap: 1rem;
          }

          .phase-items {
            grid-template-columns: 1fr;
          }

          .roadmap-metrics {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default RoadmapSection;
