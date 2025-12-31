const express = require('express');
const { 
    addComment, 
    getComments, 
    updateComment, 
    deleteComment 
} = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/comments/:issueId
// @desc    Add comment to issue
// @access  Private
router.post('/:issueId', protect, addComment);

// @route   GET /api/comments/:issueId
// @desc    Get comments for an issue
// @access  Public
router.get('/:issueId', getComments);

// @route   PUT /api/comments/:id
// @desc    Update comment
// @access  Private (owner only)
router.put('/:id', protect, updateComment);

// @route   DELETE /api/comments/:id
// @desc    Delete comment
// @access  Private (owner only)
router.delete('/:id', protect, deleteComment);

module.exports = router;