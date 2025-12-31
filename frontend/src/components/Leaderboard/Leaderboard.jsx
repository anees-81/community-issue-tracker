import React, { useState, useEffect } from 'react';
import { leaderboardAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Leaderboard = () => {
    const { isAuthenticated, user } = useAuth();
    const [leaderboard, setLeaderboard] = useState([]);
    const [userStats, setUserStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [timeframe, setTimeframe] = useState('all'); // all, month, week

    useEffect(() => {
        fetchLeaderboard();
        if (isAuthenticated) {
            fetchUserStats();
        }
    }, [timeframe, isAuthenticated]);

    const fetchLeaderboard = async () => {
        try {
            setLoading(true);
            const response = await leaderboardAPI.getLeaderboard({ timeframe });
            setLeaderboard(response.data || []);
            setError('');
        } catch (err) {
            setError('Failed to load leaderboard');
            console.error('Error fetching leaderboard:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchUserStats = async () => {
        try {
            const response = await leaderboardAPI.getMyStats();
            setUserStats(response.data);
        } catch (err) {
            console.error('Error fetching user stats:', err);
        }
    };

    const handleTimeframeChange = (newTimeframe) => {
        setTimeframe(newTimeframe);
    };

    const getRankSuffix = (rank) => {
        if (rank === 1) return 'st';
        if (rank === 2) return 'nd';
        if (rank === 3) return 'rd';
        return 'th';
    };

    const getBadgeIcon = (badge) => {
        const badgeIcons = {
            'Reporter': '📝',
            'Voter': '🗳️',
            'Commenter': '💬',
            'Community Helper': '🤝',
            'Issue Resolver': '✅',
            'Top Contributor': '⭐',
            'Super User': '🚀'
        };
        return badgeIcons[badge] || '🏆';
    };

    const getBadgeColor = (badge) => {
        const badgeColors = {
            'Reporter': 'badge-primary',
            'Voter': 'badge-success',
            'Commenter': 'badge-info',
            'Community Helper': 'badge-warning',
            'Issue Resolver': 'badge-success',
            'Top Contributor': 'badge-error',
            'Super User': 'badge-purple'
        };
        return badgeColors[badge] || 'badge-secondary';
    };

    if (loading) {
        return (
            <div className="container">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading leaderboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="page-header">
                <h1>Community Leaderboard</h1>
                <p>Top contributors making a difference in our community</p>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {/* User Stats Card */}
            {isAuthenticated && userStats && (
                <div className="card user-stats-card" style={{ marginBottom: '2rem' }}>
                    <div className="card-body">
                        <h3>Your Stats</h3>
                        <div className="stats-grid">
                            <div className="stat-item">
                                <div className="stat-value">{userStats.points}</div>
                                <div className="stat-label">Points</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-value">{userStats.rank || 'Unranked'}</div>
                                <div className="stat-label">Rank</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-value">{userStats.issuesReported}</div>
                                <div className="stat-label">Issues Reported</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-value">{userStats.votesGiven}</div>
                                <div className="stat-label">Votes Given</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-value">{userStats.commentsPosted}</div>
                                <div className="stat-label">Comments Posted</div>
                            </div>
                        </div>
                        
                        {userStats.badges && userStats.badges.length > 0 && (
                            <div className="user-badges">
                                <h4>Your Badges</h4>
                                <div className="badges-list">
                                    {userStats.badges.map((badge, index) => (
                                        <span key={index} className={`badge ${getBadgeColor(badge)}`}>
                                            {getBadgeIcon(badge)} {badge}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Timeframe Filter */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div className="card-body">
                    <div className="timeframe-filter">
                        <button
                            className={`btn ${timeframe === 'all' ? 'btn-primary' : 'btn-outline'}`}
                            onClick={() => handleTimeframeChange('all')}
                        >
                            All Time
                        </button>
                        <button
                            className={`btn ${timeframe === 'month' ? 'btn-primary' : 'btn-outline'}`}
                            onClick={() => handleTimeframeChange('month')}
                        >
                            This Month
                        </button>
                        <button
                            className={`btn ${timeframe === 'week' ? 'btn-primary' : 'btn-outline'}`}
                            onClick={() => handleTimeframeChange('week')}
                        >
                            This Week
                        </button>
                    </div>
                </div>
            </div>

            {/* Leaderboard */}
            {leaderboard.length === 0 ? (
                <div className="empty-state">
                    <h3>No Data Available</h3>
                    <p>No leaderboard data for the selected timeframe.</p>
                </div>
            ) : (
                <div className="leaderboard-list">
                    {leaderboard.map((entry, index) => (
                        <div 
                            key={entry.user._id || entry.user} 
                            className={`leaderboard-item ${index < 3 ? 'top-three' : ''} ${
                                isAuthenticated && user && (user._id === entry.user._id || user._id === entry.user) ? 'current-user' : ''
                            }`}
                        >
                            <div className="rank">
                                <span className="rank-number">
                                    {index + 1}<sup>{getRankSuffix(index + 1)}</sup>
                                </span>
                                {index === 0 && <span className="crown">👑</span>}
                                {index === 1 && <span className="medal">🥈</span>}
                                {index === 2 && <span className="medal">🥉</span>}
                            </div>

                            <div className="user-info">
                                <div className="username">
                                    {entry.user.username || 'Unknown User'}
                                    {isAuthenticated && user && (user._id === entry.user._id || user._id === entry.user) && (
                                        <span className="you-indicator">(You)</span>
                                    )}
                                </div>
                                
                                {entry.user.badges && entry.user.badges.length > 0 && (
                                    <div className="user-badges-small">
                                        {entry.user.badges.slice(0, 3).map((badge, badgeIndex) => (
                                            <span key={badgeIndex} className={`badge badge-sm ${getBadgeColor(badge)}`}>
                                                {getBadgeIcon(badge)} {badge}
                                            </span>
                                        ))}
                                        {entry.user.badges.length > 3 && (
                                            <span className="badge badge-sm badge-secondary">
                                                +{entry.user.badges.length - 3} more
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="user-stats">
                                <div className="points">
                                    <span className="points-value">{entry.points}</span>
                                    <span className="points-label">points</span>
                                </div>
                                
                                <div className="activity-stats">
                                    <span className="stat">
                                        {entry.issuesReported || 0} issues
                                    </span>
                                    <span className="stat">
                                        {entry.votesGiven || 0} votes
                                    </span>
                                    <span className="stat">
                                        {entry.commentsPosted || 0} comments
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Points System Info */}
            <div className="card" style={{ marginTop: '2rem' }}>
                <div className="card-body">
                    <h3>How Points Work</h3>
                    <div className="points-info">
                        <div className="points-rule">
                            <strong>+10 points</strong> - Report a new issue
                        </div>
                        <div className="points-rule">
                            <strong>+2 points</strong> - Vote on an issue
                        </div>
                        <div className="points-rule">
                            <strong>+5 points</strong> - Add a comment
                        </div>
                        <div className="points-rule">
                            <strong>+1 point</strong> - Receive an upvote on your issue
                        </div>
                        <div className="points-rule">
                            <strong>Badges</strong> - Earn special recognition for your contributions
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;
