import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventAPI, departmentAPI, classroomAPI } from '../api';
import '../styles/main.css';

const CreateEvent = ({ setEvent }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    departmentId: '',
    startTime: '',
    endTime: '',
  });

  const [departments, setDepartments] = useState([]);
  const [eventCode, setEventCode] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const res = await departmentAPI.list();
        setDepartments(res.data);
      } catch (err) {
        alert('Failed to load departments');
      }
    };
    fetchDepts();
  }, []);

  const handleGenerate = async () => {
    const { title, departmentId, startTime, endTime } = formData;
    
    // Check for missing fields individually to provide better feedback
    const missing = [];
    if (!title) missing.push("Event Title");
    if (!departmentId) missing.push("Department");
    if (!startTime) missing.push("Start Time");
    if (!endTime) missing.push("End Time");

    if (missing.length > 0) {
      alert(`Please fill the following required fields: ${missing.join(", ")}`);
      return;
    }

    try {
      setLoading(true);
      const res = await eventAPI.create(formData);
      
      const newEvent = {
        name: res.data.title,
        code: res.data.eventCode,
        expiresAt: res.data.endTime,
      };

      setEventCode(newEvent.code);
      setEvent(newEvent);
      localStorage.setItem('currentEvent', JSON.stringify(newEvent));
      alert(`Event created! Code: ${newEvent.code}`);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-event-section wide-form">
      <h2>Create New Event</h2>
      
      <div className="form-grid">
        <div className="form-group">
          <label>Event Title *</label>
          <input
            type="text"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Annual Tech Meet"
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <input
            type="text"
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief details..."
          />
        </div>

        <div className="form-group">
          <label>Department *</label>
          <select
            value={formData.departmentId}
            onChange={e => setFormData({ ...formData, departmentId: e.target.value })}
          >
            <option value="">Select Department</option>
            <option value="ALL">ALL Dept</option>
            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>Start Time *</label>
          <input
            type="datetime-local"
            value={formData.startTime}
            onChange={e => setFormData({ ...formData, startTime: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label>End Time *</label>
          <input
            type="datetime-local"
            value={formData.endTime}
            onChange={e => setFormData({ ...formData, endTime: e.target.value })}
          />
        </div>
      </div>

      <button className="form-btn" onClick={handleGenerate} disabled={loading}>
        {loading ? 'Generating...' : 'Generate Event Code'}
      </button>

      {eventCode && (
        <div className="event-code-display">
          <span>Your Event Code: <strong className="code-text">{eventCode}</strong></span>
          <button className="form-btn success-btn" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
        </div>
      )}
    </div>
  );
};

export default CreateEvent;


