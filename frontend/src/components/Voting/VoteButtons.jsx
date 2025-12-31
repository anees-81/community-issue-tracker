import React, { useState, useEffect } from 'react';
import { votesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const VoteButtons = ({ issueId, initialUpvotes = 0, initialDownvotes = 0 }) => {
    const { isAuthenticated, user } = useAuth();
    const [votes, setVotes] = useState({
        upvotes: initialUpvotes,
        downvotes: initialDownvotes
    });
    const [userVote, setUserVote] = useState(null); // 'upvote', 'downvote', or null
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (issueId) {
            fetchVoteStats();
            if (isAuthenticated) {
                fetchUserVote();
            } else {
                setUserVote(null);
            }
        }
    }, [isAuthenticated, issueId, user]);

    const fetchUserVote = async () => {
        try {
            const response = await votesAPI.getUserVote(issueId);
            setUserVote(response.data.vote || null);
        } catch (err) {
            // User hasn't voted yet, which is fine
            setUserVote(null);
        }
    };

    const fetchVoteStats = async () => {
        try {
            const response = await votesAPI.getStats(issueId);
            setVotes({
                upvotes: response.data.upvoteCount || 0,
                downvotes: response.data.downvoteCount || 0
            });
        } catch (err) {
            // If stats fail, keep initial values
            console.error('Error fetching vote stats:', err);
        }
    };

    const handleVote = async (voteType) => {
        if (!isAuthenticated) {
            setError('Please log in to vote');
            return;
        }

        try {
            setLoading(true);
            setError('');

            const response = await votesAPI.toggle(issueId, voteType);
            const { vote, upvoteCount, downvoteCount } = response.data;

            // Update vote counts
            setVotes({ upvotes: upvoteCount || 0, downvotes: downvoteCount || 0 });
            
            // Update user's current vote
            setUserVote(vote ? vote.voteType : null);

        } catch (err) {
            setError(err.response?.data?.message || 'Failed to vote');
            console.error('Error voting:', err);
        } finally {
            setLoading(false);
        }
    };

    const getVoteScore = () => {
        return votes.upvotes - votes.downvotes;
    };

    return (
        <div className="vote-buttons">
            {error && (
                <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                    {error}
                </div>
            )}
            
            <div className="vote-container">
                <button
                    className={`vote-btn upvote ${userVote === 'upvote' ? 'active' : ''}`}
                    onClick={() => handleVote('upvote')}
                    disabled={loading || !isAuthenticated}
                    title={isAuthenticated ? 'Upvote this issue' : 'Login to vote'}
                >
                    <svg 
                        width="20" 
                        height="20" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="currentColor" 
                        strokeWidth="2"
                    >
                        <path d="M7 14l5-5 5 5" />
                    </svg>
                    <span className="vote-count">{votes.upvotes}</span>
                </button>

                <div className="vote-score">
                    <span className={`score ${getVoteScore() > 0 ? 'positive' : getVoteScore() < 0 ? 'negative' : ''}`}>
                        {getVoteScore() > 0 ? '+' : ''}{getVoteScore()}
                    </span>
                </div>

                <button
                    className={`vote-btn downvote ${userVote === 'downvote' ? 'active' : ''}`}
                    onClick={() => handleVote('downvote')}
                    disabled={loading || !isAuthenticated}
                    title={isAuthenticated ? 'Downvote this issue' : 'Login to vote'}
                >
                    <svg 
                        width="20" 
                        height="20" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="currentColor" 
                        strokeWidth="2"
                    >
                        <path d="M17 10l-5 5-5-5" />
                    </svg>
                    <span className="vote-count">{votes.downvotes}</span>
                </button>
            </div>

            {!isAuthenticated && (
                <p className="vote-login-prompt">
                    <a href="/login" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                        Log in
                    </a> to vote on this issue
                </p>
            )}

            {loading && (
                <div className="vote-loading">
                    <span className="spinner" style={{ width: '16px', height: '16px' }}></span>
                </div>
            )}
        </div>
    );
};

export default VoteButtons;
