import React from 'react';
import '../styles/main.css';

const statusColors = {
  Pending: 'badge-neutral',
  Completed: 'badge-success',
  'Not Accessible': 'badge-danger',
};

const ClassroomCard = ({ name, status, onStatusChange }) => (
  <div className="classroom-card">
    <div className="classroom-header">
      <span className="classroom-name">{name}</span>
      <span className={`status-badge ${statusColors[status]}`}>{status}</span>
    </div>
    <div className="status-buttons">
      {['Pending', 'Completed', 'Not Accessible'].map((s) => (
        <button
          key={s}
          className={`status-btn ${status === s ? 'active' : ''}`}
          onClick={() => onStatusChange(s)}
        >
          {s}
        </button>
      ))}
    </div>
  </div>
);

export default ClassroomCard;
