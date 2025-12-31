const Issue = require('../models/Issue');
const Comment = require('../models/Comment');
const Vote = require('../models/Vote');
const User = require('../models/User');

// @desc    Create new issue
// @route   POST /api/issues
// @access  Private
exports.createIssue = async (req, res) => {
    try {
        const { title, description, category, priority, location, imageUrl } = req.body;

        // Validation
        if (!title || !description || !category || !location) {
            return res.status(400).json({
                success: false,
                message: 'Please provide title, description, category, and location'
            });
        }

        const issue = await Issue.create({
            title,
            description,
            category,
            priority: priority || 'Medium',
            location,
            imageUrl,
            user: req.user.id
        });

        await issue.populate('user', 'username email');

        // Award points to user for creating issue
        await User.findByIdAndUpdate(req.user.id, { $inc: { points: 10 } });

        // Emit socket event for real-time updates
        const io = req.app.get('socketio');
        io.emit('new-issue', issue);

        res.status(201).json({
            success: true,
            message: 'Issue created successfully',
            data: issue
        });

    } catch (error) {
        console.error('Create issue error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error creating issue'
        });
    }
};

// @desc    Get all issues with filtering and pagination
// @route   GET /api/issues
// @access  Public
exports.getAllIssues = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const startIndex = (page - 1) * limit;

        // Build filter object
        let filter = {};
        
        if (req.query.category) {
            filter.category = req.query.category;
        }
        
        if (req.query.priority) {
            filter.priority = req.query.priority;
        }
        
        if (req.query.status) {
            filter.status = req.query.status;
        }

        if (req.query.search) {
            filter.$or = [
                { title: { $regex: req.query.search, $options: 'i' } },
                { description: { $regex: req.query.search, $options: 'i' } },
                { location: { $regex: req.query.search, $options: 'i' } }
            ];
        }

        // Sort options
        let sortBy = {};
        if (req.query.sortBy) {
            const parts = req.query.sortBy.split(':');
            sortBy[parts[0]] = parts[1] === 'desc' ? -1 : 1;
        } else {
            sortBy.createdAt = -1; // Default sort by newest
        }

        const issues = await Issue.find(filter)
            .populate('user', 'username email')
            .sort(sortBy)
            .limit(limit * 1)
            .skip(startIndex);

        const total = await Issue.countDocuments(filter);

        res.status(200).json({
            success: true,
            count: issues.length,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            },
            data: issues
        });

    } catch (error) {
        console.error('Get issues error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching issues'
        });
    }
};

// @desc    Get single issue
// @route   GET /api/issues/:id
// @access  Public
exports.getIssueById = async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id)
            .populate('user', 'username email points')
            .populate({
                path: 'comments',
                populate: {
                    path: 'user',
                    select: 'username'
                },
                options: { sort: { createdAt: -1 } }
            });

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: 'Issue not found'
            });
        }

        // Get user's vote if authenticated
        let userVote = null;
        if (req.user && req.user.id) {
            userVote = await Vote.findOne({ user: req.user.id, issue: req.params.id });
        }

        res.status(200).json({
            success: true,
            data: {
                ...issue.toObject(),
                userVote: userVote ? userVote.voteType : null
            }
        });

    } catch (error) {
        console.error('Get issue error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching issue'
        });
    }
};

// @desc    Update issue
// @route   PUT /api/issues/:id
// @access  Private (owner only)
exports.updateIssue = async (req, res) => {
    try {
        let issue = await Issue.findById(req.params.id);

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: 'Issue not found'
            });
        }

        // Check ownership
        if (issue.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this issue'
            });
        }

        const { title, description, category, priority, location, status, imageUrl } = req.body;

        issue = await Issue.findByIdAndUpdate(
            req.params.id,
            { title, description, category, priority, location, status, imageUrl },
            { new: true, runValidators: true }
        ).populate('user', 'username email');

        // Emit socket event for real-time updates
        const io = req.app.get('socketio');
        io.to(`issue-${req.params.id}`).emit('issue-updated', issue);

        res.status(200).json({
            success: true,
            message: 'Issue updated successfully',
            data: issue
        });

    } catch (error) {
        console.error('Update issue error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating issue'
        });
    }
};

// @desc    Delete issue
// @route   DELETE /api/issues/:id
// @access  Private (owner only)
exports.deleteIssue = async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: 'Issue not found'
            });
        }

        // Check ownership
        if (issue.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this issue'
            });
        }

        // Delete associated votes and comments
        await Vote.deleteMany({ issue: req.params.id });
        await Comment.deleteMany({ issue: req.params.id });

        await Issue.findByIdAndDelete(req.params.id);

        // Emit socket event for real-time updates
        const io = req.app.get('socketio');
        io.emit('issue-deleted', req.params.id);

        res.status(200).json({
            success: true,
            message: 'Issue deleted successfully'
        });

    } catch (error) {
        console.error('Delete issue error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error deleting issue'
        });
    }
};

// @desc    Get user's issues
// @route   GET /api/issues/user/me
// @access  Private
exports.getUserIssues = async (req, res) => {
    try {
        const issues = await Issue.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .populate('user', 'username email');

        res.status(200).json({
            success: true,
            count: issues.length,
            data: issues
        });

    } catch (error) {
        console.error('Get user issues error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching user issues'
        });
    }
};