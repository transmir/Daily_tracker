const mongoose = require('mongoose');

const habitLogSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  }
});

const habitSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['sleep', 'study', 'exercise', 'meditation', 'reading', 'other'],
    required: true
  },
  type: {
    type: String,
    enum: ['boolean', 'numeric', 'duration'],
    default: 'boolean'
  },
  unit: {
    type: String,
    default: ''
  },
  target: {
    type: Number,
    default: 1
  },
  logs: [habitLogSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Habit', habitSchema);