import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { issuesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const IssueForm = () => {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        priority: '',
        location: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!isAuthenticated) {
            setError('Please log in to create an issue');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await issuesAPI.create(formData);
            
            if (response.success) {
                // Reset form
                setFormData({
                    title: '',
                    description: '',
                    category: '',
                    priority: '',
                    location: ''
                });
                
                // Navigate to the created issue
                navigate(`/issues/${response.data._id}`);
            } else {
                setError(response.message || 'Failed to create issue');
            }
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message || 'Failed to create issue. Please try again.';
            setError(errorMessage);
            console.error('Error creating issue:', err);
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="container">
                <div className="empty-state">
                    <h3>Access Denied</h3>
                    <p>Please log in to report an issue.</p>
                    <a href="/login" className="btn btn-primary">Login</a>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="card">
                <div className="card-header">
                    <h2>Report a New Issue</h2>
                </div>
                
                <div className="card-body">
                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Title:</label>
                            <input
                                type="text"
                                name="title"
                                className="form-input"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Enter issue title"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description:</label>
                            <textarea
                                name="description"
                                className="form-textarea"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe the issue in detail"
                                rows="4"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Category:</label>
                            <select
                                name="category"
                                className="form-input"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Category</option>
                                <option value="Infrastructure">Infrastructure</option>
                                <option value="Safety">Safety</option>
                                <option value="Environment">Environment</option>
                                <option value="Transportation">Transportation</option>
                                <option value="Community Services">Community Services</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Priority:</label>
                            <select
                                name="priority"
                                className="form-input"
                                value={formData.priority}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Priority</option>
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Critical">Critical</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Location:</label>
                            <input
                                type="text"
                                name="location"
                                className="form-input"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="Enter location"
                                required
                            />
                        </div>

                        <div className="form-actions">
                            <button 
                                type="submit" 
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner"></span>
                                        Creating Issue...
                                    </>
                                ) : (
                                    'Submit Issue'
                                )}
                            </button>
                            <button 
                                type="button" 
                                className="btn btn-outline"
                                onClick={() => navigate('/')}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default IssueForm;