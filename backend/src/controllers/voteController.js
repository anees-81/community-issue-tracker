const Vote = require('../models/Vote');
const Issue = require('../models/Issue');
const User = require('../models/User');

// @desc    Toggle vote on issue
// @route   POST /api/votes/:issueId
// @access  Private
exports.toggleVote = async (req, res) => {
    try {
        const { issueId } = req.params;
        const { voteType } = req.body;
        const userId = req.user.id;

        // Validation
        if (!voteType || !['upvote', 'downvote'].includes(voteType)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid vote type (upvote or downvote)'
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

        // Use the static method from Vote model to toggle vote
        const vote = await Vote.toggleVote(userId, issueId, voteType);

        // Update issue vote counts
        await issue.updateVoteCounts();

        // Award/remove points for voting
        if (vote) {
            await User.findByIdAndUpdate(userId, { $inc: { points: 1 } });
        } else {
            await User.findByIdAndUpdate(userId, { $inc: { points: -1 } });
        }

        // Get updated issue with vote counts
        const updatedIssue = await Issue.findById(issueId);

        // Emit socket event for real-time updates
        const io = req.app.get('socketio');
        io.to(`issue-${issueId}`).emit('vote-updated', {
            issueId,
            upvoteCount: updatedIssue.upvoteCount,
            downvoteCount: updatedIssue.downvoteCount,
            totalScore: updatedIssue.totalScore
        });

        res.status(200).json({
            success: true,
            message: vote ? `Issue ${voteType}d successfully` : 'Vote removed successfully',
            data: {
                vote: vote ? vote.voteType : null,
                upvoteCount: updatedIssue.upvoteCount,
                downvoteCount: updatedIssue.downvoteCount,
                totalScore: updatedIssue.totalScore
            }
        });

    } catch (error) {
        console.error('Toggle vote error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error processing vote'
        });
    }
};

// @desc    Get user's vote for an issue
// @route   GET /api/votes/:issueId/user
// @access  Private
exports.getUserVote = async (req, res) => {
    try {
        const { issueId } = req.params;
        const userId = req.user.id;

        const vote = await Vote.findOne({ user: userId, issue: issueId });

        res.status(200).json({
            success: true,
            data: {
                vote: vote ? vote.voteType : null
            }
        });

    } catch (error) {
        console.error('Get user vote error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching vote'
        });
    }
};

// @desc    Get vote statistics for an issue
// @route   GET /api/votes/:issueId/stats
// @access  Public
exports.getVoteStats = async (req, res) => {
    try {
        const { issueId } = req.params;

        const upvotes = await Vote.countDocuments({ issue: issueId, voteType: 'upvote' });
        const downvotes = await Vote.countDocuments({ issue: issueId, voteType: 'downvote' });

        res.status(200).json({
            success: true,
            data: {
                upvoteCount: upvotes,
                downvoteCount: downvotes,
                totalScore: upvotes - downvotes,
                totalVotes: upvotes + downvotes
            }
        });

    } catch (error) {
        console.error('Get vote stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching vote statistics'
        });
    }
};