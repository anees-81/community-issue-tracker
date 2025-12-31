import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { issuesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const IssueList = () => {
    const { isAuthenticated } = useAuth();
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState({
        category: '',
        priority: '',
        status: '',
        sortBy: 'createdAt',
        sortOrder: 'desc'
    });

    useEffect(() => {
        fetchIssues();
    }, [filters]);

    const fetchIssues = async () => {
        try {
            setLoading(true);
            const response = await issuesAPI.getAll(filters);
            setIssues(response.data || []);
            setError('');
        } catch (err) {
            setError('Failed to load issues');
            console.error('Error fetching issues:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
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
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="container">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading issues...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="page-header">
                <h1>Community Issues</h1>
                {isAuthenticated && (
                    <Link to="/issues/new" className="btn btn-primary">
                        Report New Issue
                    </Link>
                )}
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {/* Filters */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div className="card-body">
                    <div className="filters-grid">
                        <div className="form-group">
                            <label className="form-label">Category</label>
                            <select
                                name="category"
                                value={filters.category}
                                onChange={handleFilterChange}
                                className="form-input"
                            >
                                <option value="">All Categories</option>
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
                                value={filters.priority}
                                onChange={handleFilterChange}
                                className="form-input"
                            >
                                <option value="">All Priorities</option>
                                <option value="high">High</option>
                                <option value="medium">Medium</option>
                                <option value="low">Low</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Status</label>
                            <select
                                name="status"
                                value={filters.status}
                                onChange={handleFilterChange}
                                className="form-input"
                            >
                                <option value="">All Statuses</option>
                                <option value="open">Open</option>
                                <option value="in-progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Sort By</label>
                            <select
                                name="sortBy"
                                value={filters.sortBy}
                                onChange={handleFilterChange}
                                className="form-input"
                            >
                                <option value="createdAt">Date Created</option>
                                <option value="upvotes">Most Upvoted</option>
                                <option value="priority">Priority</option>
                                <option value="title">Title</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Issues List */}
            {issues.length === 0 ? (
                <div className="empty-state">
                    <h3>No Issues Found</h3>
                    <p>No issues match your current filters.</p>
                    {isAuthenticated && (
                        <Link to="/issues/new" className="btn btn-primary">
                            Report the First Issue
                        </Link>
                    )}
                </div>
            ) : (
                <div className="issues-grid">
                    {issues.map((issue) => (
                        <div key={issue._id} className="card issue-card">
                            <div className="card-body">
                                <div className="issue-header">
                                    <h3 className="issue-title">
                                        <Link to={`/issues/${issue._id}`}>
                                            {issue.title}
                                        </Link>
                                    </h3>
                                    <div className="issue-badges">
                                        <span className={`badge ${getPriorityColor(issue.priority)}`}>
                                            {issue.priority}
                                        </span>
                                        <span className={`badge ${getStatusColor(issue.status)}`}>
                                            {issue.status}
                                        </span>
                                    </div>
                                </div>

                                <p className="issue-description">
                                    {issue.description.length > 150 
                                        ? `${issue.description.substring(0, 150)}...`
                                        : issue.description
                                    }
                                </p>

                                <div className="issue-meta">
                                    <div className="issue-stats">
                                        <span className="stat">
                                            <strong>{issue.upvotes || 0}</strong> upvotes
                                        </span>
                                        <span className="stat">
                                            <strong>{issue.downvotes || 0}</strong> downvotes
                                        </span>
                                        <span className="stat">
                                            <strong>{issue.comments?.length || 0}</strong> comments
                                        </span>
                                    </div>
                                    
                                    <div className="issue-info">
                                        <span className="issue-category badge badge-outline">
                                            {issue.category}
                                        </span>
                                        <span className="issue-date">
                                            {formatDate(issue.createdAt)}
                                        </span>
                                    </div>
                                </div>

                                <div className="issue-author">
                                    <small>
                                        Reported by <strong>{issue.user?.username || 'Unknown'}</strong>
                                    </small>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default IssueList;
