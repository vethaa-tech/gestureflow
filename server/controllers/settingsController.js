const Settings = require('../models/Settings');

const isValidSensitivity = (value) =>
  typeof value === 'number' && value >= 1 && value <= 10;

// GET /api/settings  -> get settings (creates defaults if none exist)
exports.getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

// PUT /api/settings  -> update settings
exports.updateSettings = async (req, res, next) => {
  try {
    const { cursorSensitivity, gestureSensitivity } = req.body;

    if (cursorSensitivity !== undefined && !isValidSensitivity(cursorSensitivity)) {
      return res.status(400).json({
        success: false,
        message: 'cursorSensitivity must be a number between 1 and 10',
      });
    }
    if (gestureSensitivity !== undefined && !isValidSensitivity(gestureSensitivity)) {
      return res.status(400).json({
        success: false,
        message: 'gestureSensitivity must be a number between 1 and 10',
      });
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }
    if (cursorSensitivity !== undefined) settings.cursorSensitivity = cursorSensitivity;
    if (gestureSensitivity !== undefined) settings.gestureSensitivity = gestureSensitivity;

    await settings.save();
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};