import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
    const { login, loading, error, clearError } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [localError, setLocalError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear errors when user starts typing
        if (error) clearError();
        if (localError) setLocalError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError('');

        // Basic validation
        if (!formData.email || !formData.password) {
            setLocalError('Please fill in all fields');
            return;
        }

        try {
            await login(formData);
            // Navigate to home page after successful login - multiple fallbacks
            setTimeout(() => {
                if (typeof window !== 'undefined') {
                    window.location.href = '/';
                    window.location.replace('/');
                }
            }, 100);
        } catch (err) {
            setLocalError(err.message || 'Login failed. Please try again.');
        }
    };

    const displayError = error || localError;

    return (
        <div className="container" style={{ maxWidth: '400px', marginTop: '2rem' }}>
            <div className="card">
                <div className="card-header">
                    <h2 style={{ margin: 0, textAlign: 'center' }}>Login</h2>
                </div>
                
                <div className="card-body">
                    {displayError && (
                        <div className="alert alert-error">
                            {displayError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email" className="form-label">
                                Email Address
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                className="form-input"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password" className="form-label">
                                Password
                            </label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                className="form-input"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                required
                            />
                        </div>

                        <button 
                            type="submit" 
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner"></span>
                                    Logging in...
                                </>
                            ) : (
                                'Login'
                            )}
                        </button>
                    </form>
                </div>

                <div className="card-footer" style={{ textAlign: 'center' }}>
                    <p style={{ margin: 0, color: '#6b7280' }}>
                        Don't have an account?{' '}
                        <Link to="/register" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                            Register here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;