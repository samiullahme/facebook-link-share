/**
 * Shares API Service
 * Handles all share-related HTTP requests for the Facebook Link Share Platform
 */

import axios from 'axios';
import { getAuthToken } from './authAPI';

// Create axios instance for shares API
const api = axios.create({
  baseURL: `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/shares`,
  timeout: 15000,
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
 * Get shares with pagination and filtering
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.limit - Items per page
 * @param {string} params.status - Filter by status (pending, verified, rejected)
 * @param {string} params.platform - Filter by platform
 * @param {string} params.sortBy - Sort field
 * @param {string} params.sortOrder - Sort order (asc, desc)
 * @param {string} params.search - Search term
 * @param {string} params.dateFrom - Filter from date
 * @param {string} params.dateTo - Filter to date
 * @param {string} params.linkId - Filter by link ID
 * @returns {Promise} API response
 */
export const getShares = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/?${queryParams.toString()}`);
};

/**
 * Get a specific share by ID
 * @param {string} shareId - Share ID
 * @returns {Promise} API response
 */
export const getShareById = async (shareId) => {
  return api.get(`/${shareId}`);
};

/**
 * Create a new share
 * @param {Object} shareData - Share data
 * @param {string} shareData.linkId - Link ID to share
 * @param {string} shareData.platform - Platform to share on
 * @param {string} shareData.customMessage - Custom message for the share
 * @param {Object} shareData.utmParams - UTM parameters
 * @param {Object} shareData.metadata - Additional metadata
 * @param {string} shareData.scheduledAt - Schedule share for later (ISO string)
 * @returns {Promise} API response
 */
export const createShare = async (shareData) => {
  return api.post('/', shareData);
};

/**
 * Update an existing share
 * @param {string} shareId - Share ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateShare = async (shareId, updateData) => {
  return api.put(`/${shareId}`, updateData);
};

/**
 * Delete a share
 * @param {string} shareId - Share ID
 * @returns {Promise} API response
 */
export const deleteShare = async (shareId) => {
  return api.delete(`/${shareId}`);
};

/**
 * Verify a share (admin/moderator only)
 * @param {string} shareId - Share ID
 * @param {Object} verificationData - Verification data
 * @param {string} verificationData.reason - Verification reason
 * @param {Object} verificationData.metadata - Additional metadata
 * @returns {Promise} API response
 */
export const verifyShare = async (shareId, verificationData) => {
  return api.post(`/${shareId}/verify`, verificationData);
};

/**
 * Reject a share (admin/moderator only)
 * @param {string} shareId - Share ID
 * @param {Object} rejectionData - Rejection data
 * @param {string} rejectionData.reason - Rejection reason
 * @param {string} rejectionData.feedback - Feedback for user
 * @returns {Promise} API response
 */
export const rejectShare = async (shareId, rejectionData) => {
  return api.post(`/${shareId}/reject`, rejectionData);
};

/**
 * Get pending shares for review (admin/moderator only)
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getPendingShares = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/pending?${queryParams.toString()}`);
};

/**
 * Get share statistics
 * @param {Object} params - Query parameters
 * @param {string} params.period - Time period (day, week, month, year)
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @param {string} params.platform - Filter by platform
 * @returns {Promise} API response
 */
export const getShareStatistics = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/statistics?${queryParams.toString()}`);
};

/**
 * Track a click on a shared link
 * @param {string} shareId - Share ID
 * @param {Object} clickData - Click tracking data
 * @param {string} clickData.userAgent - User agent string
 * @param {string} clickData.ipAddress - IP address
 * @param {string} clickData.referrer - Referrer URL
 * @param {Object} clickData.location - Geographic location data
 * @param {Object} clickData.device - Device information
 * @returns {Promise} API response
 */
export const trackClick = async (shareId, clickData = {}) => {
  // Automatically gather some tracking data
  const trackingData = {
    userAgent: navigator.userAgent,
    referrer: document.referrer,
    timestamp: new Date().toISOString(),
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight
    },
    screen: {
      width: window.screen.width,
      height: window.screen.height,
      pixelRatio: window.devicePixelRatio || 1
    },
    ...clickData
  };
  
  return api.post(`/${shareId}/click`, trackingData);
};

/**
 * Bulk verify shares (admin only)
 * @param {Array} shareIds - Array of share IDs
 * @param {Object} verificationData - Verification data
 * @returns {Promise} API response
 */
export const bulkVerifyShares = async (shareIds, verificationData) => {
  return api.post('/bulk-verify', {
    shareIds,
    ...verificationData
  });
};

/**
 * Get share analytics
 * @param {string} shareId - Share ID
 * @param {Object} params - Query parameters
 * @param {string} params.period - Time period
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @returns {Promise} API response
 */
export const getShareAnalytics = async (shareId, params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/${shareId}/analytics?${queryParams.toString()}`);
};

/**
 * Generate a share link for a specific platform
 * @param {string} linkId - Link ID to share
 * @param {string} platform - Platform to share on
 * @param {Object} customParams - Custom parameters
 * @param {string} customParams.message - Custom message
 * @param {Object} customParams.utmParams - UTM parameters
 * @param {string} customParams.scheduledAt - Schedule for later
 * @returns {Promise} API response
 */
export const generateShareLink = async (linkId, platform, customParams = {}) => {
  return api.post('/generate', {
    linkId,
    platform,
    ...customParams
  });
};

/**
 * Get available sharing platforms
 * @returns {Promise} API response
 */
export const getPlatforms = async () => {
  return api.get('/platforms');
};

/**
 * Get share performance metrics
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getSharePerformance = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/performance?${queryParams.toString()}`);
};

/**
 * Get top performing shares
 * @param {Object} params - Query parameters
 * @param {string} params.period - Time period
 * @param {string} params.platform - Filter by platform
 * @param {number} params.limit - Number of results
 * @returns {Promise} API response
 */
export const getTopShares = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/top?${queryParams.toString()}`);
};

/**
 * Get share conversion data
 * @param {string} shareId - Share ID
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getShareConversions = async (shareId, params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/${shareId}/conversions?${queryParams.toString()}`);
};

/**
 * Update share UTM parameters
 * @param {string} shareId - Share ID
 * @param {Object} utmParams - UTM parameters
 * @returns {Promise} API response
 */
export const updateShareUTM = async (shareId, utmParams) => {
  return api.put(`/${shareId}/utm`, { utmParams });
};

/**
 * Schedule a share for later
 * @param {string} shareId - Share ID
 * @param {string} scheduledAt - Schedule date/time (ISO string)
 * @returns {Promise} API response
 */
export const scheduleShare = async (shareId, scheduledAt) => {
  return api.post(`/${shareId}/schedule`, { scheduledAt });
};

/**
 * Cancel a scheduled share
 * @param {string} shareId - Share ID
 * @returns {Promise} API response
 */
export const cancelScheduledShare = async (shareId) => {
  return api.delete(`/${shareId}/schedule`);
};

/**
 * Get scheduled shares
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getScheduledShares = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/scheduled?${queryParams.toString()}`);
};

/**
 * Duplicate a share
 * @param {string} shareId - Share ID to duplicate
 * @param {Object} modifications - Modifications to apply
 * @returns {Promise} API response
 */
export const duplicateShare = async (shareId, modifications = {}) => {
  return api.post(`/${shareId}/duplicate`, modifications);
};

/**
 * Get share templates
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getShareTemplates = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/templates?${queryParams.toString()}`);
};

/**
 * Create a share template
 * @param {Object} templateData - Template data
 * @returns {Promise} API response
 */
export const createShareTemplate = async (templateData) => {
  return api.post('/templates', templateData);
};

/**
 * Update a share template
 * @param {string} templateId - Template ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateShareTemplate = async (templateId, updateData) => {
  return api.put(`/templates/${templateId}`, updateData);
};

/**
 * Delete a share template
 * @param {string} templateId - Template ID
 * @returns {Promise} API response
 */
export const deleteShareTemplate = async (templateId) => {
  return api.delete(`/templates/${templateId}`);
};

/**
 * Export shares data
 * @param {Object} params - Export parameters
 * @param {string} params.format - Export format (csv, json)
 * @param {string} params.status - Filter by status
 * @param {string} params.platform - Filter by platform
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @returns {Promise} API response
 */
export const exportShares = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/export?${queryParams.toString()}`, {
    responseType: 'blob'
  });
};

/**
 * Get share insights
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getShareInsights = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/insights?${queryParams.toString()}`);
};

/**
 * Get share recommendations
 * @param {string} linkId - Link ID
 * @returns {Promise} API response
 */
export const getShareRecommendations = async (linkId) => {
  return api.get(`/recommendations/${linkId}`);
};

/**
 * Optimize share for platform
 * @param {string} shareId - Share ID
 * @param {string} platform - Target platform
 * @returns {Promise} API response
 */
export const optimizeShareForPlatform = async (shareId, platform) => {
  return api.post(`/${shareId}/optimize`, { platform });
};

/**
 * Test share link
 * @param {string} shareId - Share ID
 * @returns {Promise} API response
 */
export const testShareLink = async (shareId) => {
  return api.post(`/${shareId}/test`);
};

/**
 * Get share QR code
 * @param {string} shareId - Share ID
 * @param {Object} options - QR code options
 * @returns {Promise} API response
 */
export const getShareQRCode = async (shareId, options = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(options).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/${shareId}/qr?${queryParams.toString()}`, {
    responseType: 'blob'
  });
};

/**
 * Get share social preview
 * @param {string} shareId - Share ID
 * @param {string} platform - Platform for preview
 * @returns {Promise} API response
 */
export const getShareSocialPreview = async (shareId, platform) => {
  return api.get(`/${shareId}/preview/${platform}`);
};

export default {
  getShares,
  getShareById,
  createShare,
  updateShare,
  deleteShare,
  verifyShare,
  rejectShare,
  getPendingShares,
  getShareStatistics,
  trackClick,
  bulkVerifyShares,
  getShareAnalytics,
  generateShareLink,
  getPlatforms,
  getSharePerformance,
  getTopShares,
  getShareConversions,
  updateShareUTM,
  scheduleShare,
  cancelScheduledShare,
  getScheduledShares,
  duplicateShare,
  getShareTemplates,
  createShareTemplate,
  updateShareTemplate,
  deleteShareTemplate,
  exportShares,
  getShareInsights,
  getShareRecommendations,
  optimizeShareForPlatform,
  testShareLink,
  getShareQRCode,
  getShareSocialPreview
};