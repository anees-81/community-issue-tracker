const jwt = require('jsonwebtoken');
const User = require('../models/User');

// @desc    Protect routes - Authentication middleware
const protect = async (req, res, next) => {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user from token
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'User not found'
                });
            }

            if (!req.user.isActive) {
                return res.status(401).json({
                    success: false,
                    message: 'User account is deactivated'
                });
            }

            next();
        } catch (error) {
            console.error('Auth middleware error:', error);
            return res.status(401).json({
                success: false,
                message: 'Not authorized, token failed'
            });
        }
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized, no token'
        });
    }
};

// @desc    Optional authentication - doesn't fail if no token
const optionalAuth = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');
        } catch (error) {
            // Don't fail, just continue without user
            req.user = null;
        }
    }

    next();
};

// @desc    Admin access middleware
const admin = async (req, res, next) => {
    if (req.user && req.user.isAdmin) {
        next();
    } else {
        return res.status(403).json({
            success: false,
            message: 'Not authorized as admin'
        });
    }
};

// @desc    Rate limiting middleware (basic implementation)
const rateLimit = (windowMs = 15 * 60 * 1000, max = 100) => {
    const requests = new Map();

    return (req, res, next) => {
        const ip = req.ip || req.connection.remoteAddress;
        const now = Date.now();
        const windowStart = now - windowMs;

        // Clean old entries
        for (const [key, timestamps] of requests.entries()) {
            requests.set(key, timestamps.filter(time => time > windowStart));
            if (requests.get(key).length === 0) {
                requests.delete(key);
            }
        }

        // Check current IP
        const ipRequests = requests.get(ip) || [];
        
        if (ipRequests.length >= max) {
            return res.status(429).json({
                success: false,
                message: 'Too many requests, please try again later'
            });
        }

        // Add current request
        ipRequests.push(now);
        requests.set(ip, ipRequests);

        next();
    };
};

module.exports = { 
    protect, 
    optionalAuth, 
    admin, 
    rateLimit,
    // Legacy exports for backward compatibility
    authMiddleware: protect,
    isAdmin: admin
};