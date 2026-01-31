import React from 'react';

const SafetyIndicator = ({ isSafe, probability }) => {
  const safetyLevel = isSafe ? 'safe' : 'unsafe';
  const safetyPercentage = probability ? Math.round((1 - probability) * 100) : 100;
  
  return (
    <div className={`safety-indicator ${safetyLevel}`}>
      <div className="safety-icon">
        {isSafe ? '✅' : '⚠️'}
      </div>
      <div className="safety-info">
        <div className="safety-label">
          {isSafe ? 'Quantum Safety Check: Passed' : 'Quantum Safety Check: Failed'}
        </div>
        <div className="safety-meter">
          <div 
            className="safety-meter-fill" 
            style={{ width: `${safetyPercentage}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default SafetyIndicator;