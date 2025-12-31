const { getLeaderboard, getUserStats } = require('../utils/gamification');

// @desc    Get leaderboard
// @route   GET /api/leaderboard
// @access  Public
exports.getLeaderboard = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit, 10) || 10;
        const leaderboard = await getLeaderboard(limit);

        res.status(200).json({
            success: true,
            count: leaderboard.length,
            data: leaderboard
        });

    } catch (error) {
        console.error('Get leaderboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching leaderboard'
        });
    }
};

// @desc    Get user stats
// @route   GET /api/leaderboard/user/:id
// @access  Public
exports.getUserStats = async (req, res) => {
    try {
        const userId = req.params.id;
        const stats = await getUserStats(userId);

        res.status(200).json({
            success: true,
            data: stats
        });

    } catch (error) {
        console.error('Get user stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching user statistics'
        });
    }
};

// @desc    Get current user's stats
// @route   GET /api/leaderboard/me
// @access  Private
exports.getMyStats = async (req, res) => {
    try {
        const stats = await getUserStats(req.user.id);

        res.status(200).json({
            success: true,
            data: stats
        });

    } catch (error) {
        console.error('Get my stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching your statistics'
        });
    }
};
