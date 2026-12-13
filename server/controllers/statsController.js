const Session = require('../models/Session');
const GestureActivity = require('../models/GestureActivity');

// GET /api/stats  -> dashboard statistics
exports.getStats = async (req, res, next) => {
  try {
    const totalSessions = await Session.countDocuments();

    const totals = await Session.aggregate([
      {
        $group: {
          _id: null,
          totalClicks: { $sum: '$clickCount' },
          totalScrolls: { $sum: '$scrollCount' },
          totalDrags: { $sum: '$dragCount' },
        },
      },
    ]);

    const summary = totals[0] || { totalClicks: 0, totalScrolls: 0, totalDrags: 0 };

    const recentActivity = await GestureActivity.find()
      .sort({ timestamp: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        totalSessions,
        totalClicks: summary.totalClicks,
        totalScrolls: summary.totalScrolls,
        totalDrags: summary.totalDrags,
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};