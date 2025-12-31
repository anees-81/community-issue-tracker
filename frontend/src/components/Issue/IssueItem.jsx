import React from 'react';
import { Link } from 'react-router-dom';

const IssueItem = ({ issue }) => {
    const getPriorityColor = (priority) => {
        switch (priority?.toLowerCase()) {
            case 'high': return 'badge-error';
            case 'medium': return 'badge-warning';
            case 'low': return 'badge-success';
            default: return 'badge-secondary';
        }
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'open': return 'badge-primary';
            case 'in progress': return 'badge-warning';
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

    return (
        <div className="card issue-item">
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
                        <span className="badge badge-outline">
                            {issue.category}
                        </span>
                    </div>
                </div>

                <p className="issue-description">
                    {issue.description?.length > 150 
                        ? `${issue.description.substring(0, 150)}...`
                        : issue.description
                    }
                </p>

                <div className="issue-meta">
                    <div className="issue-info">
                        <span className="issue-location">📍 {issue.location}</span>
                        <span className="issue-author">
                            By {issue.user?.username || 'Unknown'}
                        </span>
                        <span className="issue-date">
                            {formatDate(issue.createdAt)}
                        </span>
                    </div>
                    
                    <div className="issue-stats">
                        <span className="stat">
                            👍 {issue.upvoteCount || 0}
                        </span>
                        <span className="stat">
                            👎 {issue.downvoteCount || 0}
                        </span>
                        <span className="stat">
                            💬 {issue.comments?.length || 0}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IssueItem;
