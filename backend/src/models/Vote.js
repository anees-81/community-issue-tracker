const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    issue: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Issue',
        required: true
    },
    voteType: {
        type: String,
        enum: ['upvote', 'downvote'],
        required: true
    }
}, {
    timestamps: true
});

// Ensure one vote per user per issue
voteSchema.index({ user: 1, issue: 1 }, { unique: true });

// Static method to toggle vote
voteSchema.statics.toggleVote = async function(userId, issueId, voteType) {
    const existingVote = await this.findOne({ user: userId, issue: issueId });
    
    if (existingVote) {
        if (existingVote.voteType === voteType) {
            // Remove vote if same type
            await this.deleteOne({ _id: existingVote._id });
            return null;
        } else {
            // Update vote type if different
            existingVote.voteType = voteType;
            return await existingVote.save();
        }
    } else {
        // Create new vote
        return await this.create({ user: userId, issue: issueId, voteType });
    }
};

module.exports = mongoose.model('Vote', voteSchema);