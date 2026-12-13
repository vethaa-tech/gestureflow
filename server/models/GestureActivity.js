const mongoose = require('mongoose');

const gestureActivitySchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true,
  },
  gestureType: {
    type: String,
    required: true,
    enum: ['move', 'click', 'scroll', 'drag', 'pause'],
  },
  action: { type: String, required: true, trim: true },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('GestureActivity', gestureActivitySchema);