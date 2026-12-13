const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    cursorSensitivity: { type: Number, default: 5, min: 1, max: 10 },
    gestureSensitivity: { type: Number, default: 5, min: 1, max: 10 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);