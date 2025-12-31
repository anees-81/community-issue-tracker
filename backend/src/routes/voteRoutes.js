const express = require('express');
const { toggleVote, getUserVote, getVoteStats } = require('../controllers/voteController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/votes/:issueId
// @desc    Toggle vote on issue (upvote/downvote)
// @access  Private
router.post('/:issueId', protect, toggleVote);

// @route   GET /api/votes/:issueId/user
// @desc    Get user's vote for an issue
// @access  Private
router.get('/:issueId/user', protect, getUserVote);

// @route   GET /api/votes/:issueId/stats
// @desc    Get vote statistics for an issue
// @access  Public
router.get('/:issueId/stats', getVoteStats);

module.exports = router;