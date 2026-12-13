const mongoose = require('mongoose');
const Session = require('../models/Session');
const GestureActivity = require('../models/GestureActivity');

const GESTURE_TYPES = ['move', 'click', 'scroll', 'drag', 'pause'];

// POST /api/gestures  -> record one gesture activity
exports.recordActivity = async (req, res, next) => {
  try {
    const { sessionId, gestureType, action } = req.body;

    if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ success: false, message: 'Valid sessionId is required' });
    }
    if (!GESTURE_TYPES.includes(gestureType)) {
      return res.status(400).json({
        success: false,
        message: `gestureType must be one of: ${GESTURE_TYPES.join(', ')}`,
      });
    }
    if (!action || typeof action !== 'string' || !action.trim()) {
      return res.status(400).json({ success: false, message: 'action is required' });
    }

    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const activity = await GestureActivity.create({ sessionId, gestureType, action });
    res.status(201).json({ success: true, data: activity });
  } catch (error) {
    next(error);
  }
};

// GET /api/gestures/recent  -> latest 10 activities
exports.getRecentActivity = async (req, res, next) => {
  try {
    const activities = await GestureActivity.find().sort({ timestamp: -1 }).limit(10);
    res.status(200).json({ success: true, count: activities.length, data: activities });
  } catch (error) {
    next(error);
  }
};