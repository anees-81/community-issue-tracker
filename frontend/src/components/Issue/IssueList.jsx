import React, { useEffect, useState } from 'react';
import { issuesAPI } from '../../services/api';
import IssueItem from './IssueItem';

const IssueList = () => {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchIssues = async () => {
            try {
                const response = await issuesAPI.getAll();
                setIssues(response.data || []);
            } catch (err) {
                setError('Failed to fetch issues');
            } finally {
                setLoading(false);
            }
        };

        fetchIssues();
    }, []);

    if (loading) return <div>Loading...</div>;
    if (error) return <div>{error}</div>;

    return (
        <div>
            <h2>Reported Issues</h2>
            <ul>
                {issues.map(issue => (
                    <IssueItem key={issue._id} issue={issue} />
                ))}
            </ul>
        </div>
    );
};

export default IssueList;