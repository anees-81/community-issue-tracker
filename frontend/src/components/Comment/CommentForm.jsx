import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { commentsAPI } from '../../services/api';

const CommentForm = ({ issueId }) => {
    const { user } = useAuth();
    const [comment, setComment] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!comment) {
            setError('Comment cannot be empty');
            return;
        }
        try {
            await commentsAPI.create(issueId, comment.trim());
            setComment('');
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add comment');
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add your comment..."
                required
            />
            {error && <p className="error">{error}</p>}
            <button type="submit">Submit</button>
        </form>
    );
};

export default CommentForm;