import React from 'react';
import '../styles/main.css';

const ProgressBar = ({ completed, total }) => {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return (
    <div className="progress-bar-container">
      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="progress-bar-label">
        {percent}% Completed
      </div>
    </div>
  );
};

export default ProgressBar;
