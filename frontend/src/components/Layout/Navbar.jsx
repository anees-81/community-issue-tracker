import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const location = useLocation();

    const isActive = (path) => {
        return location.pathname === path ? 'navbar-link active' : 'navbar-link';
    };

    const handleLogout = () => {
        logout();
    };

    return (
        <nav className="navbar">
            <div className="container">
                <div className="navbar-content">
                    <Link to="/" className="navbar-brand">
                        Community Issues
                    </Link>
                    
                    <div className="navbar-nav">
                        <Link to="/" className={isActive('/')}>
                            Issues
                        </Link>
                        
                        <Link to="/leaderboard" className={isActive('/leaderboard')}>
                            Leaderboard
                        </Link>
                        
                        {isAuthenticated ? (
                            <>
                                <Link to="/issues/new" className="btn btn-primary">
                                    Report Issue
                                </Link>
                                
                                <Link to="/profile" className={isActive('/profile')}>
                                    Profile
                                </Link>
                                
                                <div className="navbar-user">
                                    <span className="navbar-link">
                                        {user?.username} ({user?.points || 0} pts)
                                    </span>
                                    <button 
                                        onClick={handleLogout}
                                        className="btn btn-outline"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className={isActive('/login')}>
                                    Login
                                </Link>
                                
                                <Link to="/register" className="btn btn-primary">
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
