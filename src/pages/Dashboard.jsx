import React, { useState, useEffect, useCallback } from 'react';
import { eventAPI } from '../api';
import '../styles/main.css';

function Dashboard({ event, setEvent, user }) {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  // Recovery logic for refresh
  useEffect(() => {
    if (!event) {
      const saved = localStorage.getItem('currentEvent');
      if (saved) {
        setEvent(JSON.parse(saved));
      }
    }
  }, [event, setEvent]);

  const fetchDashboard = useCallback(async (showLoading = true) => {
    if (!event?.code) return;
    try {
      if (showLoading) setLoading(true);
      setErrorMsg(null);
      const res = await eventAPI.getDashboard(event.code);
      setDashboardData(res.data);
    } catch (err) {
      if (showLoading) setErrorMsg(err.response?.data?.error || 'Failed to load dashboard data');
      console.error('Fetch error:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [event]);

  useEffect(() => {
    if (event?.code) {
      fetchDashboard(true); // First load with loading state
      
      const interval = setInterval(() => {
        fetchDashboard(false); // Background sync without loading state
      }, 10000);
      
      return () => clearInterval(interval);
    }
  }, [event?.code, fetchDashboard]);

  const handleStatusChange = async (classId, newStatus) => {
    try {
      await eventAPI.updateClassStatus(event.code, classId, newStatus);
      // Optimistic update
      setDashboardData(prev => ({
        ...prev,
        classes: prev.classes.map(c => 
          c._id === classId ? { ...c, status: newStatus, changedBy: user?.username || 'You' } : c
        )
      }));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  if (!event) return <div className="dashboard-section"><h2>Please create or join an event first.</h2></div>;
  if (loading) return <div className="dashboard-section"><h2>Loading dashboard...</h2></div>;
  if (errorMsg) return <div className="dashboard-section"><h2>Error: {errorMsg}</h2><p>Try creating a new event or re-joining with a valid code.</p></div>;
  if (!dashboardData) return <div className="dashboard-section"><h2>Event dashboard not available.</h2></div>;

  const { event: eventInfo, classes } = dashboardData;

  return (
    <div className="dashboard-container">
      <div className="event-info-card">
        <div className="event-badge-row">
          <span className="event-code-badge large">CODE: {eventInfo.eventCode}</span>
          <span className="dept-label">{eventInfo.departmentId?.name || "All Departments"}</span>
        </div>
        
        <h1 className="event-hero-title">{eventInfo.title}</h1>
        <p className="event-hero-desc">{eventInfo.description || "No description provided."}</p>
        
        <div className="event-meta-grid">
          <div className="meta-item">
            <span className="meta-label">Start Time</span>
            <span className="meta-value">{new Date(eventInfo.startTime).toLocaleString()}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">End Time</span>
            <span className="meta-value">{new Date(eventInfo.endTime).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="status-board-container">
        <h2 className="status-board-title">Classroom Status Board</h2>
        <div className="status-grid">
          {classes.map((cls) => (
            <div key={cls._id} className="status-card">
              <div className="status-card-header">
                <div>
                  <span className="status-class-id">{cls.classIdText}</span>
                  <div className="status-changed-by">
                    {cls.changedBy ? `Updated by: ${cls.changedBy}` : "No updates yet"}
                  </div>
                </div>
                <span className={`status-indicator-pill ${cls.status}`}>
                  {cls.status === 'inaccessible' ? 'Not Accessible' : cls.status.charAt(0).toUpperCase() + cls.status.slice(1)}
                </span>
              </div>

              <div className="status-btn-group-modern">
                <button 
                  className={`status-btn-pill ${cls.status === 'pending' ? 'active' : ''}`}
                  onClick={() => handleStatusChange(cls._id, 'pending')}
                >
                  Pending
                </button>
                <button 
                  className={`status-btn-pill ${cls.status === 'completed' ? 'active' : ''}`}
                  onClick={() => handleStatusChange(cls._id, 'completed')}
                >
                  Completed
                </button>
                <button 
                  className={`status-btn-pill ${cls.status === 'inaccessible' ? 'active' : ''}`}
                  onClick={() => handleStatusChange(cls._id, 'inaccessible')}
                >
                  Inaccessible
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

