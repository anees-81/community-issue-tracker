import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { voteOnIssue } from '../../services/api';

const VoteButton = ({ issueId, currentVote }) => {
    const { user } = useAuth();
    const [vote, setVote] = useState(currentVote);

    const handleVote = async (voteType) => {
        if (!user) {
            alert('You must be logged in to vote.');
            return;
        }

        try {
            const response = await voteOnIssue(issueId, voteType);
            if (response.success) {
                setVote(voteType);
            } else {
                alert('Error voting on issue.');
            }
        } catch (error) {
            console.error('Vote error:', error);
            alert('An error occurred while voting.');
        }
    };

    return (
        <div>
            <button onClick={() => handleVote('upvote')} disabled={vote === 'upvote'}>
                Upvote
            </button>
            <button onClick={() => handleVote('downvote')} disabled={vote === 'downvote'}>
                Downvote
            </button>
        </div>
    );
};

export default VoteButton;