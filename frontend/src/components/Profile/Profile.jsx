import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { issuesAPI, leaderboardAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
    const { user, isAuthenticated, updateUser } = useAuth();
    const [userIssues, setUserIssues] = useState([]);
    const [userStats, setUserStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        username: '',
        email: ''
    });

    useEffect(() => {
        if (isAuthenticated && user) {
            fetchUserData();
        }
    }, [isAuthenticated, user]);

    const fetchUserData = async () => {
        try {
            setLoading(true);
            
            // Fetch user's issues
            const issuesResponse = await issuesAPI.getUserIssues();
            setUserIssues(issuesResponse.data || []);
            
            // Fetch user stats
            const statsResponse = await leaderboardAPI.getMyStats();
            setUserStats(statsResponse.data);
            
            // Set edit form data
            setEditForm({
                username: user.username || '',
                email: user.email || ''
            });
            
            setError('');
        } catch (err) {
            setError('Failed to load profile data');
            console.error('Error fetching profile data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleEditToggle = () => {
        setIsEditing(!isEditing);
        if (!isEditing) {
            setEditForm({
                username: user.username || '',
                email: user.email || ''
            });
        }
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        
        try {
            await updateUser(editForm);
            setIsEditing(false);
        } catch (err) {
            setError(err.message || 'Failed to update profile');
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'badge-error';
            case 'medium': return 'badge-warning';
            case 'low': return 'badge-success';
            default: return 'badge-secondary';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'open': return 'badge-primary';
            case 'in-progress': return 'badge-warning';
            case 'resolved': return 'badge-success';
            case 'closed': return 'badge-secondary';
            default: return 'badge-secondary';
        }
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

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (!isAuthenticated) {
        return (
            <div className="container">
                <div className="empty-state">
                    <h3>Access Denied</h3>
                    <p>Please log in to view your profile.</p>
                    <Link to="/login" className="btn btn-primary">
                        Login
                    </Link>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="container">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="profile-page">
                {error && (
                    <div className="alert alert-error">
                        {error}
                    </div>
                )}

                {/* Profile Header */}
                <div className="card profile-header">
                    <div className="card-body">
                        {isEditing ? (
                            <form onSubmit={handleEditSubmit}>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Username</label>
                                        <input
                                            type="text"
                                            name="username"
                                            value={editForm.username}
                                            onChange={handleEditChange}
                                            className="form-input"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={editForm.email}
                                            onChange={handleEditChange}
                                            className="form-input"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-actions">
                                    <button type="submit" className="btn btn-primary">
                                        Save Changes
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={handleEditToggle}
                                        className="btn btn-outline"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <div className="profile-info">
                                    <div className="profile-details">
                                        <h1>{user.username}</h1>
                                        <p className="profile-email">{user.email}</p>
                                        <p className="profile-joined">
                                            Member since {formatDate(user.createdAt)}
                                        </p>
                                    </div>
                                    <button 
                                        onClick={handleEditToggle}
                                        className="btn btn-outline"
                                    >
                                        Edit Profile
                                    </button>
                                </div>

                                {user.badges && user.badges.length > 0 && (
                                    <div className="profile-badges">
                                        <h3>Badges</h3>
                                        <div className="badges-list">
                                            {user.badges.map((badge, index) => (
                                                <span key={index} className={`badge ${getBadgeColor(badge)}`}>
                                                    {getBadgeIcon(badge)} {badge}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {/* Stats Overview */}
                {userStats && (
                    <div className="card stats-overview">
                        <div className="card-body">
                            <h3>Your Statistics</h3>
                            <div className="stats-grid">
                                <div className="stat-item">
                                    <div className="stat-value">{userStats.points}</div>
                                    <div className="stat-label">Total Points</div>
                                </div>
                                <div className="stat-item">
                                    <div className="stat-value">{userStats.rank || 'Unranked'}</div>
                                    <div className="stat-label">Community Rank</div>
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
                                <div className="stat-item">
                                    <div className="stat-value">{userStats.votesReceived}</div>
                                    <div className="stat-label">Votes Received</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* User's Issues */}
                <div className="card user-issues">
                    <div className="card-header">
                        <h3>Your Issues ({userIssues.length})</h3>
                        <Link to="/issues/new" className="btn btn-primary">
                            Report New Issue
                        </Link>
                    </div>
                    
                    <div className="card-body">
                        {userIssues.length === 0 ? (
                            <div className="empty-state">
                                <p>You haven't reported any issues yet.</p>
                                <Link to="/issues/new" className="btn btn-primary">
                                    Report Your First Issue
                                </Link>
                            </div>
                        ) : (
                            <div className="issues-list">
                                {userIssues.map((issue) => (
                                    <div key={issue._id} className="issue-item">
                                        <div className="issue-content">
                                            <h4>
                                                <Link to={`/issues/${issue._id}`}>
                                                    {issue.title}
                                                </Link>
                                            </h4>
                                            <p className="issue-description">
                                                {issue.description.length > 100 
                                                    ? `${issue.description.substring(0, 100)}...`
                                                    : issue.description
                                                }
                                            </p>
                                            <div className="issue-meta">
                                                <span className={`badge ${getPriorityColor(issue.priority)}`}>
                                                    {issue.priority}
                                                </span>
                                                <span className={`badge ${getStatusColor(issue.status)}`}>
                                                    {issue.status}
                                                </span>
                                                <span className="badge badge-outline">
                                                    {issue.category}
                                                </span>
                                                <span className="issue-date">
                                                    {formatDate(issue.createdAt)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="issue-stats">
                                            <span className="stat">
                                                👍 {issue.upvotes || 0}
                                            </span>
                                            <span className="stat">
                                                👎 {issue.downvotes || 0}
                                            </span>
                                            <span className="stat">
                                                💬 {issue.comments?.length || 0}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
