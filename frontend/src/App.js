import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import VideoDiary from './pages/VideoDiary';
import HabitTracker from './pages/HabitTracker';
import Navbar from './components/Navbar';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    if (token && userId) {
      setUser({ token, userId });
    }
  }, []);

  return (
    <Router>
      <div className="App">
        {user && <Navbar user={user} setUser={setUser} />}
        <Routes>
          <Route path="/login" element={
            !user ? <Login setUser={setUser} /> : <Navigate to="/dashboard" />
          } />
          <Route path="/register" element={
            !user ? <Register setUser={setUser} /> : <Navigate to="/dashboard" />
          } />
          <Route path="/dashboard" element={
            user ? <Dashboard user={user} /> : <Navigate to="/login" />
          } />
          <Route path="/diary" element={
            user ? <VideoDiary user={user} /> : <Navigate to="/login" />
          } />
          <Route path="/habits" element={
            user ? <HabitTracker user={user} /> : <Navigate to="/login" />
          } />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;