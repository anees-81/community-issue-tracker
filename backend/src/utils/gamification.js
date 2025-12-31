const User = require('../models/User');

// Point values for different actions
const POINT_VALUES = {
    REPORT_ISSUE: 10,
    VOTE: 1,
    COMMENT: 5,
    ISSUE_RESOLVED: 20,
    HELPFUL_COMMENT: 3
};

// Badge thresholds and definitions
const BADGES = {
    NEWCOMER: { name: 'Newcomer', threshold: 0, description: 'Welcome to the community!' },
    CONTRIBUTOR: { name: 'Contributor', threshold: 25, description: 'Active community member' },
    ADVOCATE: { name: 'Community Advocate', threshold: 100, description: 'Dedicated to improving the community' },
    CHAMPION: { name: 'Community Champion', threshold: 250, description: 'Outstanding community leader' },
    LEGEND: { name: 'Community Legend', threshold: 500, description: 'Legendary community contributor' }
};

/**
 * Calculate points for a specific action
 * @param {string} actionType - Type of action performed
 * @param {number} multiplier - Optional multiplier for special cases
 * @returns {number} Points earned
 */
const calculateActionPoints = (actionType, multiplier = 1) => {
    const basePoints = POINT_VALUES[actionType] || 0;
    return basePoints * multiplier;
};

/**
 * Determine which badges a user should have based on their points
 * @param {number} points - User's total points
 * @returns {Array} Array of badge objects
 */
const getBadgesForPoints = (points) => {
    const earnedBadges = [];
    
    Object.values(BADGES).forEach(badge => {
        if (points >= badge.threshold) {
            earnedBadges.push({
                name: badge.name,
                description: badge.description,
                earnedAt: new Date()
            });
        }
    });
    
    return earnedBadges;
};

/**
 * Get the next badge a user can earn
 * @param {number} points - User's current points
 * @returns {Object|null} Next badge info or null if at max level
 */
const getNextBadge = (points) => {
    const badgeList = Object.values(BADGES).sort((a, b) => a.threshold - b.threshold);
    
    for (const badge of badgeList) {
        if (points < badge.threshold) {
            return {
                ...badge,
                pointsNeeded: badge.threshold - points
            };
        }
    }
    
    return null; // User has earned all badges
};

/**
 * Update user's gamification data after an action
 * @param {string} userId - User ID
 * @param {string} actionType - Type of action performed
 * @param {number} multiplier - Optional multiplier
 * @returns {Object} Updated user gamification data
 */
const updateUserGamification = async (userId, actionType, multiplier = 1) => {
    try {
        const pointsEarned = calculateActionPoints(actionType, multiplier);
        
        // Get current user data
        const user = await User.findById(userId);
        if (!user) {
            throw new Error('User not found');
        }
        
        const newPoints = user.points + pointsEarned;
        const currentBadges = user.badges || [];
        const newBadges = getBadgesForPoints(newPoints);
        
        // Check for newly earned badges
        const newlyEarnedBadges = newBadges.filter(newBadge => 
            !currentBadges.some(currentBadge => currentBadge.name === newBadge.name)
        );
        
        // Update user in database
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                points: newPoints,
                badges: newBadges
            },
            { new: true }
        );
        
        return {
            pointsEarned,
            totalPoints: newPoints,
            newlyEarnedBadges,
            nextBadge: getNextBadge(newPoints),
            user: updatedUser
        };
        
    } catch (error) {
        console.error('Error updating user gamification:', error);
        throw error;
    }
};

/**
 * Get leaderboard data
 * @param {number} limit - Number of top users to return
 * @returns {Array} Top users with their points and badges
 */
const getLeaderboard = async (limit = 10) => {
    try {
        const topUsers = await User.find({ isActive: true })
            .sort({ points: -1 })
            .limit(limit)
            .select('username points badges createdAt')
            .lean();

        // Get additional stats for each user
        const Issue = require('../models/Issue');
        const Vote = require('../models/Vote');
        const Comment = require('../models/Comment');

        const leaderboardWithStats = await Promise.all(
            topUsers.map(async (user, index) => {
                const [issuesReported, votesGiven, commentsPosted] = await Promise.all([
                    Issue.countDocuments({ reportedBy: user._id }),
                    Vote.countDocuments({ userId: user._id }),
                    Comment.countDocuments({ userId: user._id })
                ]);

                return {
                    user: {
                        _id: user._id,
                        username: user.username,
                        badges: user.badges?.map(b => b.name || b) || []
                    },
                    points: user.points,
                    rank: index + 1,
                    issuesReported: issuesReported || 0,
                    votesGiven: votesGiven || 0,
                    commentsPosted: commentsPosted || 0,
                    joinedAt: user.createdAt
                };
            })
        );
        
        return leaderboardWithStats;
        
    } catch (error) {
        console.error('Error getting leaderboard:', error);
        throw error;
    }
};

/**
 * Get user's gamification stats
 * @param {string} userId - User ID
 * @returns {Object} User's gamification statistics
 */
const getUserStats = async (userId) => {
    try {
        const user = await User.findById(userId).select('username points badges createdAt');
        if (!user) {
            throw new Error('User not found');
        }
        
        // Get user's rank
        const usersAbove = await User.countDocuments({ 
            points: { $gt: user.points }, 
            isActive: true 
        });
        const rank = usersAbove + 1;

        // Get additional stats from other collections
        const Issue = require('../models/Issue');
        const Vote = require('../models/Vote');
        const Comment = require('../models/Comment');

        const [issuesReported, votesGiven, commentsPosted, votesReceived] = await Promise.all([
            Issue.countDocuments({ reportedBy: userId }),
            Vote.countDocuments({ userId: userId }),
            Comment.countDocuments({ userId: userId }),
            Vote.countDocuments({ 
                issueId: { $in: await Issue.find({ reportedBy: userId }).select('_id') } 
            })
        ]);
        
        return {
            username: user.username,
            points: user.points,
            badges: user.badges?.map(b => b.name || b) || [],
            rank,
            issuesReported: issuesReported || 0,
            votesGiven: votesGiven || 0,
            commentsPosted: commentsPosted || 0,
            votesReceived: votesReceived || 0,
            nextBadge: getNextBadge(user.points),
            joinedAt: user.createdAt
        };
        
    } catch (error) {
        console.error('Error getting user stats:', error);
        throw error;
    }
};

module.exports = {
    POINT_VALUES,
    BADGES,
    calculateActionPoints,
    getBadgesForPoints,
    getNextBadge,
    updateUserGamification,
    getLeaderboard,
    getUserStats
};