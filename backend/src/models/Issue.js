const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },
    category: {
        type: String,
        required: true,
        enum: ['Infrastructure', 'Safety', 'Environment', 'Transportation', 'Community Services', 'Other']
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        required: true,
        default: 'Medium'
    },
    status: {
        type: String,
        enum: ['Open', 'In Progress', 'Resolved', 'Closed'],
        default: 'Open'
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    imageUrl: {
        type: String,
        default: null
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    votes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vote',
    }],
    comments: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment',
    }],
    upvoteCount: {
        type: Number,
        default: 0
    },
    downvoteCount: {
        type: Number,
        default: 0
    },
    totalScore: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Index for better query performance
issueSchema.index({ category: 1, priority: 1, status: 1 });
issueSchema.index({ user: 1 });
issueSchema.index({ createdAt: -1 });

// Virtual for vote score
issueSchema.virtual('voteScore').get(function() {
    return this.upvoteCount - this.downvoteCount;
});

// Method to update vote counts
issueSchema.methods.updateVoteCounts = async function() {
    const Vote = mongoose.model('Vote');
    const upvotes = await Vote.countDocuments({ issue: this._id, voteType: 'upvote' });
    const downvotes = await Vote.countDocuments({ issue: this._id, voteType: 'downvote' });
    
    this.upvoteCount = upvotes;
    this.downvoteCount = downvotes;
    this.totalScore = upvotes - downvotes;
    
    return this.save();
};

module.exports = mongoose.model('Issue', issueSchema);