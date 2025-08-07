/**
 * Analytics API Service
 * Handles all analytics-related HTTP requests for the Facebook Link Share Platform
 */

import axios from 'axios';
import { getAuthToken } from './authAPI';

// Create axios instance for analytics API
const api = axios.create({
  baseURL: `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/analytics`,
  timeout: 30000, // Longer timeout for analytics processing
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/**
 * Get dashboard analytics overview
 * @param {Object} params - Query parameters
 * @param {string} params.period - Time period (today, week, month, year, custom)
 * @param {string} params.dateFrom - Start date for custom period
 * @param {string} params.dateTo - End date for custom period
 * @param {string} params.timezone - Timezone for data
 * @param {boolean} params.includeComparison - Include comparison data
 * @returns {Promise} API response
 */
export const getDashboardAnalytics = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/dashboard?${queryParams.toString()}`);
};

/**
 * Get link analytics
 * @param {string} linkId - Link ID
 * @param {Object} params - Query parameters
 * @param {string} params.period - Time period
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @param {string} params.groupBy - Group by (hour, day, week, month)
 * @param {Array} params.metrics - Specific metrics to include
 * @param {boolean} params.includeDevices - Include device breakdown
 * @param {boolean} params.includeLocations - Include location data
 * @param {boolean} params.includeReferrers - Include referrer data
 * @returns {Promise} API response
 */
export const getLinkAnalytics = async (linkId, params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        value.forEach(item => queryParams.append(key, item));
      } else {
        queryParams.append(key, value);
      }
    }
  });
  
  return api.get(`/links/${linkId}?${queryParams.toString()}`);
};

/**
 * Get share analytics
 * @param {string} shareId - Share ID
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getShareAnalytics = async (shareId, params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        value.forEach(item => queryParams.append(key, item));
      } else {
        queryParams.append(key, value);
      }
    }
  });
  
  return api.get(`/shares/${shareId}?${queryParams.toString()}`);
};

/**
 * Get user analytics
 * @param {Object} params - Query parameters
 * @param {string} params.userId - Specific user ID (optional)
 * @param {string} params.period - Time period
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @param {string} params.segment - User segment
 * @param {boolean} params.includeBehavior - Include behavior data
 * @param {boolean} params.includeAcquisition - Include acquisition data
 * @param {boolean} params.includeRetention - Include retention data
 * @returns {Promise} API response
 */
export const getUserAnalytics = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/users?${queryParams.toString()}`);
};

/**
 * Get platform-specific analytics
 * @param {string} platform - Platform name (facebook, twitter, linkedin, etc.)
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getPlatformAnalytics = async (platform, params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/platforms/${platform}?${queryParams.toString()}`);
};

/**
 * Get real-time analytics
 * @param {Object} params - Query parameters
 * @param {number} params.limit - Limit for recent events
 * @returns {Promise} API response
 */
export const getRealTimeAnalytics = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/realtime?${queryParams.toString()}`);
};

/**
 * Get analytics reports
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.limit - Items per page
 * @param {string} params.type - Report type
 * @param {string} params.status - Report status
 * @returns {Promise} API response
 */
export const getAnalyticsReports = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/reports?${queryParams.toString()}`);
};

/**
 * Get a specific analytics report
 * @param {string} reportId - Report ID
 * @returns {Promise} API response
 */
export const getAnalyticsReportById = async (reportId) => {
  return api.get(`/reports/${reportId}`);
};

/**
 * Create a new analytics report
 * @param {Object} reportData - Report configuration
 * @param {string} reportData.name - Report name
 * @param {string} reportData.description - Report description
 * @param {string} reportData.type - Report type
 * @param {Object} reportData.config - Report configuration
 * @param {Array} reportData.metrics - Metrics to include
 * @param {Object} reportData.filters - Report filters
 * @param {Object} reportData.schedule - Schedule configuration (optional)
 * @returns {Promise} API response
 */
export const createAnalyticsReport = async (reportData) => {
  return api.post('/reports', reportData);
};

/**
 * Update an analytics report
 * @param {string} reportId - Report ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateAnalyticsReport = async (reportId, updateData) => {
  return api.put(`/reports/${reportId}`, updateData);
};

/**
 * Delete an analytics report
 * @param {string} reportId - Report ID
 * @returns {Promise} API response
 */
export const deleteAnalyticsReport = async (reportId) => {
  return api.delete(`/reports/${reportId}`);
};

/**
 * Generate analytics report
 * @param {string} reportId - Report ID
 * @param {Object} params - Generation parameters
 * @returns {Promise} API response
 */
export const generateAnalyticsReport = async (reportId, params = {}) => {
  return api.post(`/reports/${reportId}/generate`, params);
};

/**
 * Export analytics data
 * @param {Object} params - Export parameters
 * @param {string} params.type - Export type (dashboard, links, shares, users)
 * @param {string} params.format - Export format (csv, json, xlsx)
 * @param {string} params.period - Time period
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @param {Array} params.metrics - Metrics to export
 * @param {Object} params.filters - Export filters
 * @returns {Promise} API response
 */
export const exportAnalyticsData = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        value.forEach(item => queryParams.append(key, item));
      } else {
        queryParams.append(key, value);
      }
    }
  });
  
  return api.get(`/export?${queryParams.toString()}`, {
    responseType: 'blob'
  });
};

/**
 * Track custom event
 * @param {Object} eventData - Event data
 * @param {string} eventData.event - Event name
 * @param {string} eventData.category - Event category
 * @param {string} eventData.action - Event action
 * @param {string} eventData.label - Event label (optional)
 * @param {number} eventData.value - Event value (optional)
 * @param {Object} eventData.properties - Custom properties
 * @param {string} eventData.userId - User ID (optional)
 * @param {string} eventData.sessionId - Session ID (optional)
 * @returns {Promise} API response
 */
export const trackEvent = async (eventData) => {
  // Add automatic tracking data
  const trackingData = {
    timestamp: new Date().toISOString(),
    url: window.location.href,
    userAgent: navigator.userAgent,
    referrer: document.referrer,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight
    },
    screen: {
      width: window.screen.width,
      height: window.screen.height,
      pixelRatio: window.devicePixelRatio || 1
    },
    ...eventData
  };
  
  return api.post('/events', trackingData);
};

/**
 * Track page view
 * @param {Object} pageData - Page view data
 * @param {string} pageData.page - Page path
 * @param {string} pageData.title - Page title
 * @param {string} pageData.referrer - Referrer URL
 * @param {Object} pageData.properties - Custom properties
 * @returns {Promise} API response
 */
export const trackPageView = async (pageData = {}) => {
  const trackingData = {
    event: 'page_view',
    category: 'navigation',
    action: 'view',
    page: window.location.pathname,
    title: document.title,
    referrer: document.referrer,
    timestamp: new Date().toISOString(),
    ...pageData
  };
  
  return trackEvent(trackingData);
};

/**
 * Get conversion funnel analytics
 * @param {Object} params - Funnel parameters
 * @param {Array} params.steps - Funnel steps
 * @param {string} params.period - Time period
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @param {Object} params.filters - Additional filters
 * @returns {Promise} API response
 */
export const getConversionFunnel = async (params = {}) => {
  return api.post('/funnel', params);
};

/**
 * Get cohort analysis
 * @param {Object} params - Cohort parameters
 * @param {string} params.type - Cohort type (retention, revenue)
 * @param {string} params.period - Cohort period (daily, weekly, monthly)
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @returns {Promise} API response
 */
export const getCohortAnalysis = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/cohorts?${queryParams.toString()}`);
};

/**
 * Get A/B test analytics
 * @param {string} testId - A/B test ID
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getABTestAnalytics = async (testId, params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/ab-tests/${testId}?${queryParams.toString()}`);
};

/**
 * Get attribution analytics
 * @param {Object} params - Attribution parameters
 * @param {string} params.model - Attribution model (first-click, last-click, linear)
 * @param {string} params.period - Time period
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @returns {Promise} API response
 */
export const getAttributionAnalytics = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/attribution?${queryParams.toString()}`);
};

/**
 * Get heatmap data
 * @param {Object} params - Heatmap parameters
 * @param {string} params.page - Page URL or path
 * @param {string} params.type - Heatmap type (click, scroll, move)
 * @param {string} params.device - Device type filter
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @returns {Promise} API response
 */
export const getHeatmapData = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/heatmap?${queryParams.toString()}`);
};

/**
 * Get custom metrics
 * @param {Object} params - Custom metrics parameters
 * @param {Array} params.metrics - Custom metric definitions
 * @param {string} params.period - Time period
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @param {Object} params.filters - Filters to apply
 * @returns {Promise} API response
 */
export const getCustomMetrics = async (params = {}) => {
  return api.post('/custom-metrics', params);
};

/**
 * Get analytics insights
 * @param {Object} params - Insights parameters
 * @param {string} params.type - Insight type (anomalies, trends, recommendations)
 * @param {string} params.period - Time period
 * @param {Array} params.metrics - Metrics to analyze
 * @returns {Promise} API response
 */
export const getAnalyticsInsights = async (params = {}) => {
  return api.post('/insights', params);
};

/**
 * Get performance benchmarks
 * @param {Object} params - Benchmark parameters
 * @param {string} params.industry - Industry category
 * @param {string} params.region - Geographic region
 * @param {string} params.period - Time period
 * @returns {Promise} API response
 */
export const getPerformanceBenchmarks = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/benchmarks?${queryParams.toString()}`);
};

/**
 * Set up analytics goals
 * @param {Object} goalData - Goal configuration
 * @param {string} goalData.name - Goal name
 * @param {string} goalData.type - Goal type
 * @param {Object} goalData.conditions - Goal conditions
 * @param {number} goalData.value - Goal value (optional)
 * @returns {Promise} API response
 */
export const createAnalyticsGoal = async (goalData) => {
  return api.post('/goals', goalData);
};

/**
 * Get analytics goals
 * @returns {Promise} API response
 */
export const getAnalyticsGoals = async () => {
  return api.get('/goals');
};

/**
 * Update analytics goal
 * @param {string} goalId - Goal ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateAnalyticsGoal = async (goalId, updateData) => {
  return api.put(`/goals/${goalId}`, updateData);
};

/**
 * Delete analytics goal
 * @param {string} goalId - Goal ID
 * @returns {Promise} API response
 */
export const deleteAnalyticsGoal = async (goalId) => {
  return api.delete(`/goals/${goalId}`);
};

/**
 * Get goal completion analytics
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getGoalCompletions = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/goal-completions?${queryParams.toString()}`);
};

export default {
  getDashboardAnalytics,
  getLinkAnalytics,
  getShareAnalytics,
  getUserAnalytics,
  getPlatformAnalytics,
  getRealTimeAnalytics,
  getAnalyticsReports,
  getAnalyticsReportById,
  createAnalyticsReport,
  updateAnalyticsReport,
  deleteAnalyticsReport,
  generateAnalyticsReport,
  exportAnalyticsData,
  trackEvent,
  trackPageView,
  getConversionFunnel,
  getCohortAnalysis,
  getABTestAnalytics,
  getAttributionAnalytics,
  getHeatmapData,
  getCustomMetrics,
  getAnalyticsInsights,
  getPerformanceBenchmarks,
  createAnalyticsGoal,
  getAnalyticsGoals,
  updateAnalyticsGoal,
  deleteAnalyticsGoal,
  getGoalCompletions
};