import React, { useState, useEffect } from 'react';
import { habitService } from '../services/api';
import './HabitTracker.css';

const HabitTracker = ({ user }) => {
  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState({
    name: '',
    category: 'other',
    type: 'boolean',
    unit: '',
    target: 1
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadHabits();
  }, []);

  const loadHabits = async () => {
    try {
      const response = await habitService.getHabits();
      setHabits(response.data);
    } catch (error) {
      console.error('Error loading habits:', error);
    }
  };

  const createHabit = async (e) => {
    e.preventDefault();
    try {
      await habitService.createHabit(newHabit);
      setNewHabit({
        name: '',
        category: 'other',
        type: 'boolean',
        unit: '',
        target: 1
      });
      setShowAddForm(false);
      loadHabits();
    } catch (error) {
      console.error('Error creating habit:', error);
    }
  };

  const logHabit = async (habitId, completed, value = null) => {
    try {
      await habitService.logHabit(habitId, {
        date: selectedDate,
        completed,
        value
      });
      loadHabits();
    } catch (error) {
      console.error('Error logging habit:', error);
    }
  };

  const getHabitStatus = (habit) => {
    const todayLog = habit.logs?.find(l => 
      new Date(l.date).toDateString() === new Date(selectedDate).toDateString()
    );
    return todayLog?.completed || false;
  };

  const getHabitValue = (habit) => {
    const todayLog = habit.logs?.find(l => 
      new Date(l.date).toDateString() === new Date(selectedDate).toDateString()
    );
    return todayLog?.value || 0;
  };

  const categoryIcons = {
    sleep: '😴',
    study: '📚',
    exercise: '💪',
    meditation: '🧘',
    reading: '📖',
    other: '⭐'
  };

  return (
    <div className="container">
      <h1>Habit Tracker</h1>

      <div className="date-selector">
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="date-input"
        />
      </div>

      <button 
        className="btn btn-primary"
        onClick={() => setShowAddForm(!showAddForm)}
        style={{ margin: '20px 0' }}
      >
        {showAddForm ? 'Cancel' : 'Add New Habit'}
      </button>

      {showAddForm && (
        <div className="card">
          <form onSubmit={createHabit}>
            <div className="input-group">
              <input
                type="text"
                placeholder="Habit name"
                value={newHabit.name}
                onChange={(e) => setNewHabit({...newHabit, name: e.target.value})}
                required
              />
            </div>
            <div className="input-group">
              <select
                value={newHabit.category}
                onChange={(e) => setNewHabit({...newHabit, category: e.target.value})}
              >
                <option value="sleep">Sleep</option>
                <option value="study">Study</option>
                <option value="exercise">Exercise</option>
                <option value="meditation">Meditation</option>
                <option value="reading">Reading</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="input-group">
              <select
                value={newHabit.type}
                onChange={(e) => setNewHabit({...newHabit, type: e.target.value})}
              >
                <option value="boolean">Yes/No</option>
                <option value="numeric">Number</option>
                <option value="duration">Duration</option>
              </select>
            </div>
            {newHabit.type !== 'boolean' && (
              <>
                <div className="input-group">
                  <input
                    type="text"
                    placeholder="Unit (e.g., hours, pages)"
                    value={newHabit.unit}
                    onChange={(e) => setNewHabit({...newHabit, unit: e.target.value})}
                  />
                </div>
                <div className="input-group">
                  <input
                    type="number"
                    placeholder="Daily target"
                    value={newHabit.target}
                    onChange={(e) => setNewHabit({...newHabit, target: e.target.value})}
                  />
                </div>
              </>
            )}
            <button type="submit" className="btn btn-success">Create Habit</button>
          </form>
        </div>
      )}

      <div className="habits-grid grid grid-2">
        {habits.map(habit => (
          <div key={habit._id} className="card habit-card">
            <div className="habit-header">
              <h3>
                {categoryIcons[habit.category]} {habit.name}
              </h3>
              <span className="habit-category">{habit.category}</span>
            </div>
            
            <div className="habit-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{
                    width: `${(getHabitValue(habit) / habit.target) * 100}%`,
                    backgroundColor: getHabitStatus(habit) ? '#28a745' : '#007bff'
                  }}
                />
              </div>
              <span className="progress-text">
                {getHabitValue(habit)} / {habit.target} {habit.unit}
              </span>
            </div>

            <div className="habit-controls">
              {habit.type === 'boolean' ? (
                <button
                  className={`btn ${getHabitStatus(habit) ? 'btn-success' : 'btn-secondary'}`}
                  onClick={() => logHabit(habit._id, !getHabitStatus(habit))}
                >
                  {getHabitStatus(habit) ? '✓ Completed' : 'Mark Complete'}
                </button>
              ) : (
                <div className="numeric-control">
                  <input
                    type="number"
                    value={getHabitValue(habit)}
                    onChange={(e) => logHabit(habit._id, true, e.target.value)}
                    min="0"
                    className="numeric-input"
                  />
                  <span className="unit-label">{habit.unit}</span>
                </div>
              )}
            </div>

            <div className="habit-streak">
              🔥 Streak: {calculateStreak(habit.logs)} days
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const calculateStreak = (logs) => {
  if (!logs || logs.length === 0) return 0;
  
  const completedLogs = logs
    .filter(log => log.completed)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  
  if (completedLogs.length === 0) return 0;
  
  let streak = 1;
  for (let i = 0; i < completedLogs.length - 1; i++) {
    const current = new Date(completedLogs[i].date);
    const next = new Date(completedLogs[i + 1].date);
    const diffTime = current - next;
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }
  
  return streak;
};

export default HabitTracker;