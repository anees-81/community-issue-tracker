import React from 'react';
import { useEffect, useState } from 'react';
import { commentsAPI } from '../../services/api';

const CommentList = ({ issueId }) => {
    const [comments, setComments] = useState([]);

    useEffect(() => {
        const getComments = async () => {
            try {
                const response = await commentsAPI.getByIssue(issueId);
                setComments(response.data || []);
            } catch (error) {
                console.error('Error fetching comments:', error);
                setComments([]);
            }
        };

        getComments();
    }, [issueId]);

    return (
        <div className="comment-list">
            {comments.length > 0 ? (
                comments.map(comment => (
                    <div key={comment._id} className="comment">
                        <p><strong>{comment.user.username}</strong>: {comment.content}</p>
                    </div>
                ))
            ) : (
                <p>No comments yet.</p>
            )}
        </div>
    );
};

export default CommentList;