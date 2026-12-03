const dataService = require('../utils/dataService');

// @desc    Get dynamic dashboard statistics and distributions
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await dataService.getDashboardStats();
    return res.status(200).json({
      success: true,
      ...stats,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDashboardStats,
};
