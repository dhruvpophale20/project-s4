import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/main.css';

const Home = ({ user }) => {
  const navigate = useNavigate();

  return (
    <div className="welcome-bg">
      <div className="welcome-card">
        {user ? (
          <>
            <h1 className="hero-title">Welcome back, {user.username}!</h1>
            <p className="hero-desc">
              Ready to coordinate your next event?<br />
              Create a new event or join an existing one.
            </p>
          </>
        ) : (
          <>
            <h1 className="hero-title">Event-Based Classroom Announcement System</h1>
            <p className="hero-desc">
              A modern dashboard for coordinating classroom announcements during college events.<br />
              Login or register to get started.
            </p>
          </>
        )}
        <div className="hero-actions">
          <button className="hero-btn" onClick={() => navigate('/create')}>Create Event</button>
          <button className="hero-btn" onClick={() => navigate('/join')}>Join Event</button>
        </div>
      </div>
    </div>
  );
};

export default Home;
