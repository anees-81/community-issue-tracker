const express = require('express');
const { 
    getLeaderboard, 
    getUserStats, 
    getMyStats 
} = require('../controllers/leaderboardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/leaderboard
// @desc    Get leaderboard
// @access  Public
router.get('/', getLeaderboard);

// @route   GET /api/leaderboard/me
// @desc    Get current user's stats
// @access  Private
router.get('/me', protect, getMyStats);

// @route   GET /api/leaderboard/user/:id
// @desc    Get user stats
// @access  Public
router.get('/user/:id', getUserStats);

module.exports = router;
