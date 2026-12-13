const Session = require('../models/Session');

const GESTURE_KEYS = ['move', 'click', 'scroll', 'drag', 'pause'];

const isValidCount = (value) => Number.isInteger(value) && value >= 0;

// POST /api/sessions  -> start a new session
exports.createSession = async (req, res, next) => {
  try {
    const session = await Session.create({ startTime: new Date() });
    res.status(201).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

// PUT /api/sessions/:id/end  -> end a session and save counts
exports.endSession = async (req, res, next) => {
  try {
    const { clickCount = 0, scrollCount = 0, dragCount = 0, gestureUsage = {} } = req.body;

    if (![clickCount, scrollCount, dragCount].every(isValidCount)) {
      return res.status(400).json({
        success: false,
        message: 'clickCount, scrollCount and dragCount must be non-negative integers',
      });
    }

    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }
    if (session.status === 'ended') {
      return res.status(400).json({ success: false, message: 'Session already ended' });
    }

    for (const key of GESTURE_KEYS) {
      if (gestureUsage[key] !== undefined) {
        if (!isValidCount(gestureUsage[key])) {
          return res.status(400).json({
            success: false,
            message: `gestureUsage.${key} must be a non-negative integer`,
          });
        }
        session.gestureUsage[key] = gestureUsage[key];
      }
    }

    session.clickCount = clickCount;
    session.scrollCount = scrollCount;
    session.dragCount = dragCount;
    session.endTime = new Date();
    session.duration = Math.round((session.endTime - session.startTime) / 1000);
    session.status = 'ended';

    await session.save();
    res.status(200).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

// GET /api/sessions  -> session history (latest first)
exports.getSessions = async (req, res, next) => {
  try {
    const sessions = await Session.find().sort({ startTime: -1 }).limit(50);
    res.status(200).json({ success: true, count: sessions.length, data: sessions });
  } catch (error) {
    next(error);
  }
};