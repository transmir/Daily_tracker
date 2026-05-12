const express = require('express');
const Habit = require('../models/Habit');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Create habit
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, category, type, unit, target } = req.body;
    
    const habit = new Habit({
      userId: req.user.userId,
      name,
      category,
      type: type || 'boolean',
      unit: unit || '',
      target: target || 1
    });

    await habit.save();
    res.status(201).json(habit);
  } catch (error) {
    res.status(500).json({ message: 'Error creating habit' });
  }
});

// Get all habits
router.get('/', authMiddleware, async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.user.userId });
    res.json(habits);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching habits' });
  }
});

// Log habit completion
router.post('/:id/log', authMiddleware, async (req, res) => {
  try {
    const { date, completed, value } = req.body;
    
    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    // Check if log for this date already exists
    const existingLog = habit.logs.find(l => 
      new Date(l.date).toDateString() === new Date(date).toDateString()
    );

    if (existingLog) {
      existingLog.completed = completed;
      existingLog.value = value;
    } else {
      habit.logs.push({ date, completed, value });
    }

    await habit.save();
    res.json(habit);
  } catch (error) {
    res.status(500).json({ message: 'Error logging habit' });
  }
});

// Get habit statistics
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const habits = await Habit.find({ userId: req.user.userId });

    const stats = habits.map(habit => {
      const logs = habit.logs.filter(log => {
        const logDate = new Date(log.date);
        return logDate >= new Date(startDate) && logDate <= new Date(endDate);
      });

      const completedDays = logs.filter(log => log.completed).length;
      const totalDays = logs.length;

      return {
        habitId: habit._id,
        name: habit.name,
        category: habit.category,
        completionRate: totalDays > 0 ? (completedDays / totalDays) * 100 : 0,
        streak: calculateStreak(logs)
      };
    });

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

function calculateStreak(logs) {
  if (logs.length === 0) return 0;
  
  const sortedLogs = logs.sort((a, b) => new Date(b.date) - new Date(a.date));
  let streak = 0;
  
  for (let i = 0; i < sortedLogs.length; i++) {
    if (sortedLogs[i].completed) {
      streak++;
    } else {
      break;
    }
  }
  
  return streak;
}

module.exports = router;