import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { diaryService, habitService } from '../services/api';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './Dashboard.css';

const Dashboard = ({ user }) => {
  const [recentEntries, setRecentEntries] = useState([]);
  const [habitStats, setHabitStats] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [entriesRes, statsRes] = await Promise.all([
        diaryService.getEntries({ limit: 6 }),
        habitService.getStats({
          startDate: new Date(new Date().setDate(new Date().getDate() - 30)),
          endDate: new Date()
        })
      ]);

      setRecentEntries(entriesRes.data.slice(0, 6));
      setHabitStats(statsRes.data);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const getDatesWithEntries = () => {
    return recentEntries.map(entry => new Date(entry.date));
  };

  return (
    <div className="container">
      <h1>Dashboard</h1>
      
      <div className="dashboard-grid grid grid-2">
        <div className="card">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <Link to="/diary" className="btn btn-primary action-btn">
              📹 Record New Entry
            </Link>
            <Link to="/habits" className="btn btn-primary action-btn">
              ✅ Log Habits
            </Link>
          </div>
        </div>

        <div className="card">
          <h2>Calendar</h2>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileClassName={({ date }) => {
              const hasEntry = recentEntries.some(entry => 
                new Date(entry.date).toDateString() === date.toDateString()
              );
              return hasEntry ? 'has-entry' : '';
            }}
          />
        </div>
      </div>

      <div className="dashboard-grid grid grid-2">
        <div className="card">
          <h2>Recent Diary Entries</h2>
          <div className="recent-entries">
            {recentEntries.map(entry => (
              <div key={entry._id} className="entry-item">
                <h4>{entry.title}</h4>
                <p>{new Date(entry.date).toLocaleDateString()}</p>
                <video 
                  src={`http://localhost:5000${entry.videoUrl}`}
                  controls
                  style={{ width: '100%', borderRadius: '8px', marginTop: '8px' }}
                />
              </div>
            ))}
            {recentEntries.length === 0 && (
              <p>No diary entries yet. Start recording!</p>
            )}
          </div>
          <Link to="/diary" className="btn btn-secondary" style={{ marginTop: '16px' }}>
            View All Entries
          </Link>
        </div>

        <div className="card">
          <h2>Habit Overview (Last 30 Days)</h2>
          <div className="habit-stats">
            {habitStats.map(stat => (
              <div key={stat.habitId} className="stat-item">
                <h4>{stat.name}</h4>
                <div className="stat-details">
                  <span className="stat-percentage">
                    {Math.round(stat.completionRate)}%
                  </span>
                  <span className="stat-streak">🔥 {stat.streak} day streak</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${stat.completionRate}%` }}
                  />
                </div>
              </div>
            ))}
            {habitStats.length === 0 && (
              <p>No habits tracked yet. Start building healthy habits!</p>
            )}
          </div>
          <Link to="/habits" className="btn btn-secondary" style={{ marginTop: '16px' }}>
            Track Habits
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;