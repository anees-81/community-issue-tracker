const express = require('express');
const { 
    createIssue, 
    getAllIssues, 
    getIssueById, 
    updateIssue, 
    deleteIssue, 
    getUserIssues 
} = require('../controllers/issueController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/issues
// @desc    Get all issues with filtering and pagination
// @access  Public
router.get('/', optionalAuth, getAllIssues);

// @route   POST /api/issues
// @desc    Create new issue
// @access  Private
router.post('/', protect, createIssue);

// @route   GET /api/issues/user/me
// @desc    Get current user's issues
// @access  Private
router.get('/user/me', protect, getUserIssues);

// @route   GET /api/issues/:id
// @desc    Get single issue
// @access  Public
router.get('/:id', optionalAuth, getIssueById);

// @route   PUT /api/issues/:id
// @desc    Update issue
// @access  Private (owner only)
router.put('/:id', protect, updateIssue);

// @route   DELETE /api/issues/:id
// @desc    Delete issue
// @access  Private (owner only)
router.delete('/:id', protect, deleteIssue);

module.exports = router;