import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { issuesAPI } from '../../services/api';
import VoteButtons from '../Voting/VoteButtons';
import CommentSection from '../Comments/CommentSection';

const IssueDetail = () => {
    const { id } = useParams();
    const [issue, setIssue] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchIssueDetails = async () => {
            try {
                const response = await issuesAPI.getById(id);
                const data = response.data;
                setIssue(data);
            } catch (error) {
                console.error("Error fetching issue details:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchIssueDetails();
    }, [id]);

    if (loading) {
        return <div>Loading...</div>;
    }

    if (!issue) {
        return <div>Issue not found.</div>;
    }

    return (
        <div className="issue-detail">
            <h2>{issue.title}</h2>
            <p>{issue.description}</p>
            <p>Category: {issue.category}</p>
            <p>Priority: {issue.priority}</p>
            <p>Location: {issue.location}</p>
            <VoteButtons 
                issueId={issue._id} 
                initialUpvotes={issue.upvoteCount || 0}
                initialDownvotes={issue.downvoteCount || 0}
            />
            <CommentSection issueId={issue._id} />
        </div>
    );
};

export default IssueDetail;