const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    startTime: { type: Date, required: true, default: Date.now },
    endTime: { type: Date, default: null },
    duration: { type: Number, default: 0 },
    clickCount: { type: Number, default: 0, min: 0 },
    scrollCount: { type: Number, default: 0, min: 0 },
    dragCount: { type: Number, default: 0, min: 0 },
    gestureUsage: {
      move: { type: Number, default: 0 },
      click: { type: Number, default: 0 },
      scroll: { type: Number, default: 0 },
      drag: { type: Number, default: 0 },
      pause: { type: Number, default: 0 },
    },
    status: { type: String, enum: ['active', 'ended'], default: 'active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Session', sessionSchema);