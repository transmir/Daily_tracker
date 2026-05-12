const express = require('express');
const Diary = require('../models/Diary');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Upload video diary entry
router.post('/upload', authMiddleware, upload.single('video'), async (req, res) => {
  try {
    const { title, description, date } = req.body;
    
    const diaryEntry = new Diary({
      userId: req.user.userId,
      videoUrl: `/uploads/${req.file.filename}`,
      title: title || 'Untitled Entry',
      description: description || '',
      date: date || new Date()
    });

    await diaryEntry.save();
    res.status(201).json(diaryEntry);
  } catch (error) {
    res.status(500).json({ message: 'Error uploading video' });
  }
});

// Get all diary entries for user
router.get('/entries', authMiddleware, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let query = { userId: req.user.userId };

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const entries = await Diary.find(query).sort({ date: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching entries' });
  }
});

// Get single diary entry
router.get('/entry/:id', authMiddleware, async (req, res) => {
  try {
    const entry = await Diary.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!entry) {
      return res.status(404).json({ message: 'Entry not found' });
    }

    res.json(entry);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching entry' });
  }
});

// Delete diary entry
router.delete('/entry/:id', authMiddleware, async (req, res) => {
  try {
    const entry = await Diary.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!entry) {
      return res.status(404).json({ message: 'Entry not found' });
    }

    res.json({ message: 'Entry deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting entry' });
  }
});

module.exports = router;