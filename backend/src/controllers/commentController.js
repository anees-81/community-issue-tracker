const Comment = require('../models/Comment');
const Issue = require('../models/Issue');
const User = require('../models/User');

// @desc    Add comment to issue
// @route   POST /api/comments/:issueId
// @access  Private
exports.addComment = async (req, res) => {
    try {
        const { issueId } = req.params;
        const { content } = req.body;

        // Validation
        if (!content || content.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Comment content is required'
            });
        }

        // Check if issue exists
        const issue = await Issue.findById(issueId);
        if (!issue) {
            return res.status(404).json({
                success: false,
                message: 'Issue not found'
            });
        }

        // Create comment
        const comment = await Comment.create({
            user: req.user.id,
            issue: issueId,
            content: content.trim()
        });

        await comment.populate('user', 'username email');

        // Add comment to issue
        await Issue.findByIdAndUpdate(issueId, {
            $push: { comments: comment._id }
        });

        // Award points to user for commenting
        await User.findByIdAndUpdate(req.user.id, { $inc: { points: 5 } });

        // Emit socket event for real-time updates
        const io = req.app.get('socketio');
        io.to(`issue-${issueId}`).emit('new-comment', comment);

        res.status(201).json({
            success: true,
            message: 'Comment added successfully',
            data: comment
        });

    } catch (error) {
        console.error('Add comment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error adding comment'
        });
    }
};

// @desc    Get comments for an issue
// @route   GET /api/comments/:issueId
// @access  Public
exports.getComments = async (req, res) => {
    try {
        const { issueId } = req.params;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 20;
        const startIndex = (page - 1) * limit;

        // Check if issue exists
        const issue = await Issue.findById(issueId);
        if (!issue) {
            return res.status(404).json({
                success: false,
                message: 'Issue not found'
            });
        }

        const comments = await Comment.find({ issue: issueId })
            .populate('user', 'username email')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip(startIndex);

        const total = await Comment.countDocuments({ issue: issueId });

        res.status(200).json({
            success: true,
            count: comments.length,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            },
            data: comments
        });

    } catch (error) {
        console.error('Get comments error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching comments'
        });
    }
};

// @desc    Update comment
// @route   PUT /api/comments/:id
// @access  Private (owner only)
exports.updateComment = async (req, res) => {
    try {
        const { content } = req.body;

        // Validation
        if (!content || content.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Comment content is required'
            });
        }

        let comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found'
            });
        }

        // Check ownership
        if (comment.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this comment'
            });
        }

        comment = await Comment.findByIdAndUpdate(
            req.params.id,
            {
                content: content.trim(),
                isEdited: true,
                editedAt: Date.now()
            },
            { new: true, runValidators: true }
        ).populate('user', 'username email');

        // Emit socket event for real-time updates
        const io = req.app.get('socketio');
        io.to(`issue-${comment.issue}`).emit('comment-updated', comment);

        res.status(200).json({
            success: true,
            message: 'Comment updated successfully',
            data: comment
        });

    } catch (error) {
        console.error('Update comment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating comment'
        });
    }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private (owner only)
exports.deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found'
            });
        }

        // Check ownership
        if (comment.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this comment'
            });
        }

        // Remove comment from issue
        await Issue.findByIdAndUpdate(comment.issue, {
            $pull: { comments: comment._id }
        });

        await Comment.findByIdAndDelete(req.params.id);

        // Emit socket event for real-time updates
        const io = req.app.get('socketio');
        io.to(`issue-${comment.issue}`).emit('comment-deleted', req.params.id);

        res.status(200).json({
            success: true,
            message: 'Comment deleted successfully'
        });

    } catch (error) {
        console.error('Delete comment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error deleting comment'
        });
    }
};