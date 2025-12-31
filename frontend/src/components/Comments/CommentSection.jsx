import React, { useState, useEffect } from 'react';
import { commentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const CommentSection = ({ issueId }) => {
    const { isAuthenticated, user } = useAuth();
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [newComment, setNewComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [editingComment, setEditingComment] = useState(null);
    const [editContent, setEditContent] = useState('');

    useEffect(() => {
        if (issueId) {
            fetchComments();
        }
    }, [issueId]);

    const fetchComments = async () => {
        try {
            setLoading(true);
            const response = await commentsAPI.getByIssue(issueId);
            setComments(response.data || []);
            setError('');
        } catch (err) {
            setError('Failed to load comments');
            console.error('Error fetching comments:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitComment = async (e) => {
        e.preventDefault();
        
        if (!newComment.trim()) {
            return;
        }

        if (!isAuthenticated) {
            setError('Please log in to comment');
            return;
        }

        try {
            setSubmitting(true);
            setError('');
            
            const response = await commentsAPI.create(issueId, newComment.trim());
            
            setComments(prev => [...prev, response.data]);
            setNewComment('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add comment');
            console.error('Error adding comment:', err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditComment = (comment) => {
        setEditingComment(comment._id);
        setEditContent(comment.content);
    };

    const handleCancelEdit = () => {
        setEditingComment(null);
        setEditContent('');
    };

    const handleUpdateComment = async (commentId) => {
        if (!editContent.trim()) {
            return;
        }

        try {
            const response = await commentsAPI.update(commentId, editContent.trim());
            
            setComments(prev => 
                prev.map(comment => 
                    comment._id === commentId ? response.data : comment
                )
            );
            
            setEditingComment(null);
            setEditContent('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update comment');
            console.error('Error updating comment:', err);
        }
    };

    const handleDeleteComment = async (commentId) => {
        if (!window.confirm('Are you sure you want to delete this comment?')) {
            return;
        }

        try {
            await commentsAPI.delete(commentId);
            setComments(prev => prev.filter(comment => comment._id !== commentId));
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete comment');
            console.error('Error deleting comment:', err);
        }
    };

    const canEditComment = (comment) => {
        return isAuthenticated && user && (
            user._id === comment.user?._id || 
            user._id === comment.user || 
            user.role === 'admin'
        );
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="comment-section">
            <h3>Comments ({comments.length})</h3>

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {/* Add Comment Form */}
            {isAuthenticated ? (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <div className="card-body">
                        <form onSubmit={handleSubmitComment}>
                            <div className="form-group">
                                <textarea
                                    className="form-textarea"
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Add your comment..."
                                    rows="3"
                                    required
                                />
                            </div>
                            <div className="form-actions">
                                <button 
                                    type="submit" 
                                    className="btn btn-primary"
                                    disabled={submitting || !newComment.trim()}
                                >
                                    {submitting ? (
                                        <>
                                            <span className="spinner"></span>
                                            Adding...
                                        </>
                                    ) : (
                                        'Add Comment'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            ) : (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <div className="card-body" style={{ textAlign: 'center' }}>
                        <p style={{ margin: 0 }}>
                            <a href="/login" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                                Log in
                            </a> to add a comment
                        </p>
                    </div>
                </div>
            )}

            {/* Comments List */}
            {loading ? (
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading comments...</p>
                </div>
            ) : comments.length === 0 ? (
                <div className="empty-state">
                    <p>No comments yet. Be the first to comment!</p>
                </div>
            ) : (
                <div className="comments-list">
                    {comments.map((comment) => (
                        <div key={comment._id} className="comment-card">
                            <div className="comment-header">
                                <div className="comment-author">
                                    <strong>{comment.user?.username || 'Unknown User'}</strong>
                                    <span className="comment-date">
                                        {formatDate(comment.createdAt)}
                                    </span>
                                    {comment.isEdited && (
                                        <span className="comment-edited">
                                            (edited)
                                        </span>
                                    )}
                                </div>
                                
                                {canEditComment(comment) && (
                                    <div className="comment-actions">
                                        <button
                                            onClick={() => handleEditComment(comment)}
                                            className="btn-link"
                                            style={{ marginRight: '0.5rem' }}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDeleteComment(comment._id)}
                                            className="btn-link text-error"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="comment-content">
                                {editingComment === comment._id ? (
                                    <div className="comment-edit-form">
                                        <textarea
                                            className="form-textarea"
                                            value={editContent}
                                            onChange={(e) => setEditContent(e.target.value)}
                                            rows="3"
                                        />
                                        <div className="form-actions">
                                            <button
                                                onClick={() => handleUpdateComment(comment._id)}
                                                className="btn btn-primary btn-sm"
                                                disabled={!editContent.trim()}
                                            >
                                                Save
                                            </button>
                                            <button
                                                onClick={handleCancelEdit}
                                                className="btn btn-outline btn-sm"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <p>{comment.content}</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CommentSection;
