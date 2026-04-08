import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CreateEvent from './pages/CreateEvent';
import JoinEvent from './pages/JoinEvent';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Register from './pages/Register';
import './styles/main.css';

function App() {
  const [event, setEvent] = useState(null);
  const [joined, setJoined] = useState(false);
  const [user, setUser] = useState(null);

  // Recovery logic for browser refresh
  useEffect(() => {
    const savedEvent = localStorage.getItem('currentEvent');
    if (savedEvent) {
      setEvent(JSON.parse(savedEvent));
      setJoined(true);
    }

    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogoutEvent = () => {
    localStorage.removeItem('currentEvent');
    setEvent(null);
    setJoined(false);
  };

  const handleUserLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <Router>
      <Navbar
        isEventActive={!!event}
        onLogout={handleLogoutEvent}
        user={user}
        onUserLogout={handleUserLogout}
      />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register setUser={setUser} />} />
          <Route path="/create" element={<CreateEvent setEvent={setEvent} />} />
          <Route path="/join" element={<JoinEvent setEvent={setEvent} setJoined={setJoined} />} />
          <Route path="/dashboard" element={<Dashboard event={event} setEvent={setEvent} user={user} />} />
          <Route path="/admin" element={<Admin user={user} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
