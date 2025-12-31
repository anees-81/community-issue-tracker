import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// Set up axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests if available
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle response errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Authentication API
export const authAPI = {
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },
    
    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },
    
    getMe: async () => {
        const response = await api.get('/auth/me');
        return response.data;
    }
};

// Issues API
export const issuesAPI = {
    getAll: async (params = {}) => {
        const response = await api.get('/issues', { params });
        return response.data;
    },
    
    getById: async (issueId) => {
        const response = await api.get(`/issues/${issueId}`);
        return response.data;
    },
    
    create: async (issueData) => {
        const response = await api.post('/issues', issueData);
        return response.data;
    },
    
    update: async (issueId, issueData) => {
        const response = await api.put(`/issues/${issueId}`, issueData);
        return response.data;
    },
    
    delete: async (issueId) => {
        const response = await api.delete(`/issues/${issueId}`);
        return response.data;
    },
    
    getUserIssues: async () => {
        const response = await api.get('/issues/user/me');
        return response.data;
    }
};

// Votes API
export const votesAPI = {
    toggle: async (issueId, voteType) => {
        const response = await api.post(`/votes/${issueId}`, { voteType });
        return response.data;
    },
    
    getUserVote: async (issueId) => {
        const response = await api.get(`/votes/${issueId}/user`);
        return response.data;
    },
    
    getStats: async (issueId) => {
        const response = await api.get(`/votes/${issueId}/stats`);
        return response.data;
    }
};

// Comments API
export const commentsAPI = {
    getByIssue: async (issueId, params = {}) => {
        const response = await api.get(`/comments/${issueId}`, { params });
        return response.data;
    },
    
    create: async (issueId, content) => {
        const response = await api.post(`/comments/${issueId}`, { content });
        return response.data;
    },
    
    update: async (commentId, content) => {
        const response = await api.put(`/comments/${commentId}`, { content });
        return response.data;
    },
    
    delete: async (commentId) => {
        const response = await api.delete(`/comments/${commentId}`);
        return response.data;
    }
};

// Leaderboard API
export const leaderboardAPI = {
    getLeaderboard: async (params = {}) => {
        const response = await api.get('/leaderboard', { params });
        return response.data;
    },
    
    get: async (limit = 10) => {
        const response = await api.get('/leaderboard', { params: { limit } });
        return response.data;
    },
    
    getUserStats: async (userId) => {
        const response = await api.get(`/leaderboard/user/${userId}`);
        return response.data;
    },
    
    getMyStats: async () => {
        const response = await api.get('/leaderboard/me');
        return response.data;
    }
};

// Legacy exports for backward compatibility
export const registerUser = authAPI.register;
export const loginUser = authAPI.login;
export const reportIssue = issuesAPI.create;
export const getIssues = issuesAPI.getAll;
export const getIssueById = issuesAPI.getById;
export const voteOnIssue = votesAPI.toggle;
export const addComment = commentsAPI.create;
export const getCommentsByIssueId = commentsAPI.getByIssue;

export default api;