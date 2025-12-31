import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { issuesAPI, votesAPI, commentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import VoteButtons from '../Voting/VoteButtons';
import CommentSection from '../Comments/CommentSection';

const IssueDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    
    const [issue, setIssue] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        title: '',
        description: '',
        category: '',
        priority: '',
        status: ''
    });

    useEffect(() => {
        fetchIssue();
    }, [id]);

    const fetchIssue = async () => {
        try {
            setLoading(true);
            const response = await issuesAPI.getById(id);
            setIssue(response.data);
            setEditForm({
                title: response.data.title,
                description: response.data.description,
                category: response.data.category,
                priority: response.data.priority,
                status: response.data.status
            });
            setError('');
        } catch (err) {
            setError('Failed to load issue');
            console.error('Error fetching issue:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditForm({
            title: issue.title,
            description: issue.description,
            category: issue.category,
            priority: issue.priority,
            status: issue.status
        });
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
            const response = await issuesAPI.update(id, editForm);
            setIssue(response.data);
            setIsEditing(false);
        } catch (err) {
            setError('Failed to update issue');
            console.error('Error updating issue:', err);
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this issue? This action cannot be undone.')) {
            try {
                await issuesAPI.delete(id);
                navigate('/');
            } catch (err) {
                setError('Failed to delete issue');
                console.error('Error deleting issue:', err);
            }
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

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const canEditIssue = () => {
        return isAuthenticated && user && (
            user._id === issue?.user?._id || 
            user._id === issue?.user || 
            user.role === 'admin'
        );
    };

    if (loading) {
        return (
            <div className="container">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading issue...</p>
                </div>
            </div>
        );
    }

    if (error && !issue) {
        return (
            <div className="container">
                <div className="alert alert-error">
                    {error}
                </div>
                <Link to="/" className="btn btn-outline">
                    Back to Issues
                </Link>
            </div>
        );
    }

    if (!issue) {
        return (
            <div className="container">
                <div className="empty-state">
                    <h3>Issue Not Found</h3>
                    <p>The issue you're looking for doesn't exist.</p>
                    <Link to="/" className="btn btn-primary">
                        Back to Issues
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="issue-detail">
                {/* Navigation */}
                <div className="issue-nav">
                    <Link to="/" className="btn btn-outline">
                        ← Back to Issues
                    </Link>
                </div>

                {error && (
                    <div className="alert alert-error">
                        {error}
                    </div>
                )}

                {/* Issue Header */}
                <div className="card">
                    <div className="card-body">
                        {isEditing ? (
                            <form onSubmit={handleEditSubmit}>
                                <div className="form-group">
                                    <label className="form-label">Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={editForm.title}
                                        onChange={handleEditChange}
                                        className="form-input"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        name="description"
                                        value={editForm.description}
                                        onChange={handleEditChange}
                                        className="form-textarea"
                                        rows="6"
                                        required
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Category</label>
                                        <select
                                            name="category"
                                            value={editForm.category}
                                            onChange={handleEditChange}
                                            className="form-input"
                                            required
                                        >
                                            <option value="Infrastructure">Infrastructure</option>
                                            <option value="Safety">Safety</option>
                                            <option value="Environment">Environment</option>
                                            <option value="Transportation">Transportation</option>
                                            <option value="Community Services">Community Services</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Priority</label>
                                        <select
                                            name="priority"
                                            value={editForm.priority}
                                            onChange={handleEditChange}
                                            className="form-input"
                                            required
                                        >
                                            <option value="Low">Low</option>
                                            <option value="Medium">Medium</option>
                                            <option value="High">High</option>
                                            <option value="Critical">Critical</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Status</label>
                                        <select
                                            name="status"
                                            value={editForm.status}
                                            onChange={handleEditChange}
                                            className="form-input"
                                            required
                                        >
                                            <option value="Open">Open</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Resolved">Resolved</option>
                                            <option value="Closed">Closed</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-actions">
                                    <button type="submit" className="btn btn-primary">
                                        Save Changes
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={handleCancelEdit}
                                        className="btn btn-outline"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <div className="issue-header">
                                    <div className="issue-title-section">
                                        <h1>{issue.title}</h1>
                                        <div className="issue-badges">
                                            <span className={`badge ${getPriorityColor(issue.priority)}`}>
                                                {issue.priority} priority
                                            </span>
                                            <span className={`badge ${getStatusColor(issue.status)}`}>
                                                {issue.status}
                                            </span>
                                            <span className="badge badge-outline">
                                                {issue.category}
                                            </span>
                                        </div>
                                    </div>

                                    {canEditIssue() && (
                                        <div className="issue-actions">
                                            <button 
                                                onClick={handleEdit}
                                                className="btn btn-outline"
                                            >
                                                Edit
                                            </button>
                                            <button 
                                                onClick={handleDelete}
                                                className="btn btn-error"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="issue-meta">
                                    <p>
                                        Reported by <strong>{issue.user?.username || 'Unknown'}</strong> on{' '}
                                        <time>{formatDate(issue.createdAt)}</time>
                                    </p>
                                    {issue.updatedAt !== issue.createdAt && (
                                        <p>
                                            Last updated on <time>{formatDate(issue.updatedAt)}</time>
                                        </p>
                                    )}
                                </div>

                                <div className="issue-description">
                                    <p>{issue.description}</p>
                                </div>

                                {issue.imageUrl && (
                                    <div className="issue-image">
                                        <img 
                                            src={issue.imageUrl} 
                                            alt="Issue" 
                                            style={{ maxWidth: '100%', height: 'auto', borderRadius: '8px' }}
                                        />
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {/* Voting Section */}
                {!isEditing && (
                    <div className="voting-section">
                        <VoteButtons 
                            issueId={issue._id}
                            initialUpvotes={issue.upvotes || 0}
                            initialDownvotes={issue.downvotes || 0}
                        />
                    </div>
                )}

                {/* Comments Section */}
                {!isEditing && (
                    <CommentSection issueId={issue._id} />
                )}
            </div>
        </div>
    );
};

export default IssueDetail;
