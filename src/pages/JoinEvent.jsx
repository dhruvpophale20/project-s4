import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventAPI } from '../api';
import '../styles/main.css';

const JoinEvent = ({ setJoined, setEvent }) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!code) return;

    try {
      setLoading(true);
      const res = await eventAPI.join(code);
      
      const eventData = {
        name: res.data.title,
        code: res.data.eventCode,
        expiresAt: res.data.endTime,
      };

      setEvent(eventData);
      setJoined(true);
      localStorage.setItem('currentEvent', JSON.stringify(eventData));
      
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to join event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="join-event-section">
      <h2>Join Event</h2>
      <form onSubmit={handleJoin}>
        <div className="form-group">
          <label>Event Code</label>
          <input
            type="text"
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            placeholder="Enter 6-char code"
            maxLength={6}
          />
        </div>
        <button className="form-btn" type="submit" disabled={loading}>
          {loading ? 'Joining...' : 'Join Dashboard'}
        </button>
      </form>
    </div>
  );
};

export default JoinEvent;
