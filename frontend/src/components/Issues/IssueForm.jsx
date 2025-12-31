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
        category: 'Other',
        priority: 'Medium',
        location: '',
        imageUrl: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Redirect if not authenticated
    if (!isAuthenticated) {
        navigate('/login');
        return null;
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear error when user starts typing
        if (error) setError('');
    };

    const validateForm = () => {
        if (!formData.title.trim()) {
            setError('Title is required');
            return false;
        }
        
        if (formData.title.length < 5) {
            setError('Title must be at least 5 characters long');
            return false;
        }
        
        if (!formData.description.trim()) {
            setError('Description is required');
            return false;
        }
        
        if (formData.description.length < 20) {
            setError('Description must be at least 20 characters long');
            return false;
        }
        
        if (!formData.location.trim()) {
            setError('Location is required');
            return false;
        }
        
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        try {
            setLoading(true);
            setError('');
            
            const response = await issuesAPI.create(formData);
            
            // Navigate to the new issue
            navigate(`/issues/${response.data._id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create issue. Please try again.');
            console.error('Error creating issue:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        navigate('/');
    };

    return (
        <div className="container" style={{ maxWidth: '600px', marginTop: '2rem' }}>
            <div className="card">
                <div className="card-header">
                    <h2 style={{ margin: 0 }}>Report New Issue</h2>
                </div>
                
                <div className="card-body">
                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="title" className="form-label">
                                Issue Title *
                            </label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                className="form-input"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Enter a clear, descriptive title"
                                required
                            />
                            <small className="form-help">
                                Be specific and descriptive (minimum 5 characters)
                            </small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="description" className="form-label">
                                Description *
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                className="form-textarea"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Provide detailed information about the issue..."
                                rows="6"
                                required
                            />
                            <small className="form-help">
                                Include as much detail as possible (minimum 20 characters)
                            </small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="location" className="form-label">
                                Location *
                            </label>
                            <input
                                type="text"
                                id="location"
                                name="location"
                                className="form-input"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="Enter the location of the issue"
                                required
                            />
                            <small className="form-help">
                                Specify the exact location where the issue is occurring
                            </small>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="category" className="form-label">
                                    Category *
                                </label>
                                <select
                                    id="category"
                                    name="category"
                                    className="form-input"
                                    value={formData.category}
                                    onChange={handleChange}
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
                                <label htmlFor="priority" className="form-label">
                                    Priority *
                                </label>
                                <select
                                    id="priority"
                                    name="priority"
                                    className="form-input"
                                    value={formData.priority}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                    <option value="Critical">Critical</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="imageUrl" className="form-label">
                                Image URL (optional)
                            </label>
                            <input
                                type="url"
                                id="imageUrl"
                                name="imageUrl"
                                className="form-input"
                                value={formData.imageUrl}
                                onChange={handleChange}
                                placeholder="https://example.com/image.jpg"
                            />
                            <small className="form-help">
                                Add a photo to help illustrate the issue
                            </small>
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
                                    'Create Issue'
                                )}
                            </button>
                            
                            <button 
                                type="button" 
                                onClick={handleCancel}
                                className="btn btn-outline"
                                disabled={loading}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="card" style={{ marginTop: '1.5rem' }}>
                <div className="card-body">
                    <h3 style={{ marginTop: 0 }}>Tips for Reporting Issues</h3>
                    <ul style={{ marginBottom: 0 }}>
                        <li>Be specific and clear in your title</li>
                        <li>Provide detailed description with location if applicable</li>
                        <li>Choose the most appropriate category</li>
                        <li>Set priority based on urgency and impact</li>
                        <li>Include photos when possible to illustrate the issue</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default IssueForm;
