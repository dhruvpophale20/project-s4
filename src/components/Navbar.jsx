import React from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ isEventActive, onLogout, user, onUserLogout }) => {
  const navigate = useNavigate();

  const handleLeave = () => {
    onLogout();
    navigate('/');
  };

  const handleUserLogout = () => {
    if (onUserLogout) {
      onUserLogout();
    }
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-title">Event-Based Classroom Announcement System</div>
      <div className="navbar-actions">
        <button className="nav-btn" onClick={() => navigate('/')}>Home</button>
        <button className="nav-btn" onClick={() => navigate('/create')}>Create Event</button>
        <button className="nav-btn" onClick={() => navigate('/admin')}>Management</button>
      </div>
      {user ? (
        <div className="navbar-user">
          <span className="navbar-user-name">Welcome, <strong>{user.username}</strong></span>
          <button className="nav-btn leave" onClick={handleUserLogout}>Logout</button>
        </div>
      ) : (
        <div className="navbar-actions">
          <button className="nav-btn" onClick={() => navigate('/login')}>Login</button>
          <button className="nav-btn" onClick={() => navigate('/register')}>Register</button>
        </div>
      )}
      {isEventActive && (
        <div className="navbar-info">
          <button className="nav-btn leave" onClick={handleLeave}>Leave Event</button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
