import React from 'react';

const QuantumBadge = ({ seed }) => {
  return (
    <div className="quantum-badge">
      <div className="quantum-icon">⚛️</div>
      <div className="quantum-info">
        <span className="quantum-label">Quantum Secured</span>
        {seed && <span className="quantum-seed">Seed: {seed}</span>}
      </div>
    </div>
  );
};

export default QuantumBadge;