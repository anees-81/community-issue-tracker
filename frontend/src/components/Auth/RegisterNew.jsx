import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
    const { register, loading, error, clearError } = useAuth();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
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

    const validateForm = () => {
        if (!formData.username.trim()) {
            setLocalError('Username is required');
            return false;
        }
        
        if (formData.username.length < 3) {
            setLocalError('Username must be at least 3 characters long');
            return false;
        }
        
        if (!formData.email.trim()) {
            setLocalError('Email is required');
            return false;
        }
        
        if (!formData.password) {
            setLocalError('Password is required');
            return false;
        }
        
        if (formData.password.length < 6) {
            setLocalError('Password must be at least 6 characters long');
            return false;
        }
        
        if (formData.password !== formData.confirmPassword) {
            setLocalError('Passwords do not match');
            return false;
        }
        
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError('');

        if (!validateForm()) {
            return;
        }

        try {
            const { confirmPassword, ...registerData } = formData;
            await register(registerData);
            // Simple redirect without any React Router dependencies
            window.location = '/';
        } catch (err) {
            setLocalError(err.message || 'Registration failed. Please try again.');
        }
    };

    const displayError = error || localError;

    return (
        <div className="container" style={{ maxWidth: '400px', marginTop: '2rem' }}>
            <div className="card">
                <div className="card-header">
                    <h2 style={{ margin: 0, textAlign: 'center' }}>Register</h2>
                </div>
                
                <div className="card-body">
                    {displayError && (
                        <div className="alert alert-error">
                            {displayError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="username" className="form-label">
                                Username
                            </label>
                            <input
                                type="text"
                                id="username"
                                name="username"
                                className="form-input"
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="Choose a username"
                                required
                            />
                        </div>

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
                                placeholder="Create a password"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword" className="form-label">
                                Confirm Password
                            </label>
                            <input
                                type="password"
                                id="confirmPassword"
                                name="confirmPassword"
                                className="form-input"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm your password"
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
                                    Creating Account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </form>
                </div>

                <div className="card-footer" style={{ textAlign: 'center' }}>
                    <p style={{ margin: 0, color: '#6b7280' }}>
                        Already have an account?{' '}
                        <a href="/login" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                            Login here
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
