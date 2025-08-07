import axios from 'axios';
import { store } from '../store/store';
import { clearAuth, refreshToken as refreshTokenAction } from '../store/slices/authSlice';

// Create axios instance
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const authAPI = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
authAPI.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.auth.token;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add request timestamp for debugging
    config.metadata = { startTime: new Date() };
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh and errors
authAPI.interceptors.response.use(
  (response) => {
    // Calculate request duration for monitoring
    const endTime = new Date();
    const duration = endTime - response.config.metadata.startTime;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`API Request: ${response.config.method?.toUpperCase()} ${response.config.url} - ${duration}ms`);
    }
    
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const state = store.getState();
      const refreshToken = state.auth.refreshToken;
      
      if (refreshToken) {
        try {
          // Attempt to refresh token
          await store.dispatch(refreshTokenAction());
          
          // Retry original request with new token
          const newState = store.getState();
          const newToken = newState.auth.token;
          
          if (newToken) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return authAPI(originalRequest);
          }
        } catch (refreshError) {
          // Refresh failed, clear auth state and redirect to login
          store.dispatch(clearAuth());
          
          if (window.location.pathname !== '/login') {
            window.location.href = '/login?expired=true';
          }
          
          return Promise.reject(refreshError);
        }
      } else {
        // No refresh token, clear auth state
        store.dispatch(clearAuth());
        
        if (window.location.pathname !== '/login') {
          window.location.href = '/login?expired=true';
        }
      }
    }
    
    // Handle network errors
    if (!error.response) {
      error.message = 'Network error. Please check your internet connection.';
    }
    
    // Handle rate limiting
    if (error.response?.status === 429) {
      error.message = 'Too many requests. Please wait a moment and try again.';
    }
    
    // Handle server errors
    if (error.response?.status >= 500) {
      error.message = 'Server error. Please try again later.';
    }
    
    return Promise.reject(error);
  }
);

// Auth API methods
const authService = {
  // Authentication
  register: (userData) => {
    return authAPI.post('/auth/register', userData);
  },
  
  login: (credentials) => {
    return authAPI.post('/auth/login', credentials);
  },
  
  logout: () => {
    return authAPI.post('/auth/logout');
  },
  
  refreshToken: (refreshToken) => {
    return authAPI.post('/auth/refresh', { refreshToken });
  },
  
  // Profile management
  getProfile: () => {
    return authAPI.get('/auth/profile');
  },
  
  updateProfile: (profileData) => {
    return authAPI.put('/users/profile', profileData);
  },
  
  changePassword: (passwordData) => {
    return authAPI.put('/users/change-password', passwordData);
  },
  
  // Password reset
  forgotPassword: (email) => {
    return authAPI.post('/auth/forgot-password', { email });
  },
  
  resetPassword: (token, password) => {
    return authAPI.post('/auth/reset-password', { token, password });
  },
  
  // Email verification
  verifyEmail: (token) => {
    return authAPI.post('/auth/verify-email', { token });
  },
  
  resendVerificationEmail: () => {
    return authAPI.post('/auth/resend-verification');
  },
  
  // User statistics
  getUserStats: () => {
    return authAPI.get('/users/stats');
  },
  
  // Account management
  deleteAccount: () => {
    return authAPI.delete('/users/account');
  },
  
  // Upload profile picture
  uploadProfilePicture: (formData) => {
    return authAPI.post('/users/profile/picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  // Get user dashboard data
  getDashboardData: () => {
    return authAPI.get('/users/dashboard');
  },
  
  // Get user notifications
  getNotifications: (params = {}) => {
    return authAPI.get('/users/notifications', { params });
  },
  
  // Mark notification as read
  markNotificationRead: (notificationId) => {
    return authAPI.put(`/users/notifications/${notificationId}/read`);
  },
  
  // Mark all notifications as read
  markAllNotificationsRead: () => {
    return authAPI.put('/users/notifications/read-all');
  },
  
  // Update user preferences
  updatePreferences: (preferences) => {
    return authAPI.put('/users/preferences', preferences);
  },
  
  // Get user activity log
  getActivityLog: (params = {}) => {
    return authAPI.get('/users/activity', { params });
  },
  
  // Two-factor authentication (if implemented)
  enableTwoFactor: () => {
    return authAPI.post('/auth/2fa/enable');
  },
  
  disableTwoFactor: (code) => {
    return authAPI.post('/auth/2fa/disable', { code });
  },
  
  verifyTwoFactor: (code) => {
    return authAPI.post('/auth/2fa/verify', { code });
  },
  
  // Session management
  getSessions: () => {
    return authAPI.get('/auth/sessions');
  },
  
  revokeSession: (sessionId) => {
    return authAPI.delete(`/auth/sessions/${sessionId}`);
  },
  
  revokeAllSessions: () => {
    return authAPI.delete('/auth/sessions/all');
  },
};

// Helper functions
export const setAuthToken = (token) => {
  if (token) {
    authAPI.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete authAPI.defaults.headers.common['Authorization'];
  }
};

export const clearAuthToken = () => {
  delete authAPI.defaults.headers.common['Authorization'];
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const state = store.getState();
  return state.auth.isAuthenticated && state.auth.token;
};

// Get current user
export const getCurrentUser = () => {
  const state = store.getState();
  return state.auth.user;
};

// Get current auth token
export const getAuthToken = () => {
  const state = store.getState();
  return state.auth.token;
};

// Check if token is expired
export const isTokenExpired = () => {
  const state = store.getState();
  const { sessionExpiry } = state.auth;
  
  if (!sessionExpiry) return false;
  
  return new Date() >= new Date(sessionExpiry);
};

// Get time until token expires
export const getTokenExpiryTime = () => {
  const state = store.getState();
  const { sessionExpiry } = state.auth;
  
  if (!sessionExpiry) return null;
  
  const expiryTime = new Date(sessionExpiry);
  const currentTime = new Date();
  
  return Math.max(0, expiryTime - currentTime);
};

// Auto-refresh token before expiry
export const setupTokenRefresh = () => {
  const refreshInterval = 5 * 60 * 1000; // 5 minutes
  
  setInterval(() => {
    const timeUntilExpiry = getTokenExpiryTime();
    const refreshThreshold = 10 * 60 * 1000; // 10 minutes
    
    if (timeUntilExpiry && timeUntilExpiry < refreshThreshold && isAuthenticated()) {
      store.dispatch(refreshTokenAction());
    }
  }, refreshInterval);
};

export default authService;