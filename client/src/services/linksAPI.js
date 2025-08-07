/**
 * Links API Service
 * Handles all link-related HTTP requests for the Facebook Link Share Platform
 */

import axios from 'axios';
import { getAuthToken } from './authAPI';

// Create axios instance for links API
const api = axios.create({
  baseURL: `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/links`,
  timeout: 30000, // 30 seconds timeout for file uploads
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
 * Get links with pagination and filtering
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.limit - Items per page
 * @param {string} params.status - Filter by status (pending, verified, rejected)
 * @param {string} params.category - Filter by category
 * @param {string} params.sortBy - Sort field
 * @param {string} params.sortOrder - Sort order (asc, desc)
 * @param {string} params.search - Search term
 * @param {string} params.dateFrom - Filter from date
 * @param {string} params.dateTo - Filter to date
 * @returns {Promise} API response
 */
export const getLinks = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/?${queryParams.toString()}`);
};

/**
 * Get a specific link by ID
 * @param {string} linkId - Link ID
 * @returns {Promise} API response
 */
export const getLinkById = async (linkId) => {
  return api.get(`/${linkId}`);
};

/**
 * Submit a new link
 * @param {Object} linkData - Link data
 * @param {string} linkData.url - Link URL
 * @param {string} linkData.title - Link title
 * @param {string} linkData.description - Link description
 * @param {string} linkData.category - Link category
 * @param {Array} linkData.tags - Link tags
 * @param {File} linkData.thumbnail - Thumbnail image file
 * @param {Object} linkData.metadata - Additional metadata
 * @returns {Promise} API response
 */
export const submitLink = async (linkData) => {
  const formData = new FormData();
  
  // Add basic fields
  formData.append('url', linkData.url);
  formData.append('title', linkData.title);
  formData.append('description', linkData.description);
  formData.append('category', linkData.category);
  
  // Add tags as JSON string
  if (linkData.tags && linkData.tags.length > 0) {
    formData.append('tags', JSON.stringify(linkData.tags));
  }
  
  // Add thumbnail file if provided
  if (linkData.thumbnail && linkData.thumbnail instanceof File) {
    formData.append('thumbnail', linkData.thumbnail);
  }
  
  // Add metadata as JSON string
  if (linkData.metadata) {
    formData.append('metadata', JSON.stringify(linkData.metadata));
  }
  
  // Add any additional fields
  Object.entries(linkData).forEach(([key, value]) => {
    if (!['url', 'title', 'description', 'category', 'tags', 'thumbnail', 'metadata'].includes(key)) {
      formData.append(key, value);
    }
  });
  
  return api.post('/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

/**
 * Update an existing link
 * @param {string} linkId - Link ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateLink = async (linkId, updateData) => {
  const formData = new FormData();
  
  Object.entries(updateData).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (key === 'tags' || key === 'metadata') {
        formData.append(key, JSON.stringify(value));
      } else if (value instanceof File) {
        formData.append(key, value);
      } else {
        formData.append(key, value);
      }
    }
  });
  
  return api.put(`/${linkId}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

/**
 * Delete a link
 * @param {string} linkId - Link ID
 * @returns {Promise} API response
 */
export const deleteLink = async (linkId) => {
  return api.delete(`/${linkId}`);
};

/**
 * Verify a link (admin/moderator only)
 * @param {string} linkId - Link ID
 * @param {Object} verificationData - Verification data
 * @param {string} verificationData.reason - Verification reason
 * @param {Object} verificationData.metadata - Additional metadata
 * @returns {Promise} API response
 */
export const verifyLink = async (linkId, verificationData) => {
  return api.post(`/${linkId}/verify`, verificationData);
};

/**
 * Reject a link (admin/moderator only)
 * @param {string} linkId - Link ID
 * @param {Object} rejectionData - Rejection data
 * @param {string} rejectionData.reason - Rejection reason
 * @param {string} rejectionData.feedback - Feedback for user
 * @returns {Promise} API response
 */
export const rejectLink = async (linkId, rejectionData) => {
  return api.post(`/${linkId}/reject`, rejectionData);
};

/**
 * Get pending links for review (admin/moderator only)
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getPendingLinks = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/pending?${queryParams.toString()}`);
};

/**
 * Get link statistics
 * @param {Object} params - Query parameters
 * @param {string} params.period - Time period (day, week, month, year)
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @returns {Promise} API response
 */
export const getLinkStatistics = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/statistics?${queryParams.toString()}`);
};

/**
 * Get link categories
 * @returns {Promise} API response
 */
export const getCategories = async () => {
  return api.get('/categories');
};

/**
 * Bulk verify links (admin only)
 * @param {Array} linkIds - Array of link IDs
 * @param {Object} verificationData - Verification data
 * @returns {Promise} API response
 */
export const bulkVerifyLinks = async (linkIds, verificationData) => {
  return api.post('/bulk-verify', {
    linkIds,
    ...verificationData
  });
};

/**
 * Search links
 * @param {Object} params - Search parameters
 * @param {string} params.query - Search query
 * @param {string} params.category - Filter by category
 * @param {string} params.status - Filter by status
 * @param {number} params.page - Page number
 * @param {number} params.limit - Items per page
 * @returns {Promise} API response
 */
export const searchLinks = async (params) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/search?${queryParams.toString()}`);
};

/**
 * Get link analytics
 * @param {string} linkId - Link ID
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getLinkAnalytics = async (linkId, params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/${linkId}/analytics?${queryParams.toString()}`);
};

/**
 * Get link shares
 * @param {string} linkId - Link ID
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getLinkShares = async (linkId, params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/${linkId}/shares?${queryParams.toString()}`);
};

/**
 * Validate link URL
 * @param {string} url - URL to validate
 * @returns {Promise} API response
 */
export const validateUrl = async (url) => {
  return api.post('/validate-url', { url });
};

/**
 * Extract metadata from URL
 * @param {string} url - URL to extract metadata from
 * @returns {Promise} API response
 */
export const extractMetadata = async (url) => {
  return api.post('/extract-metadata', { url });
};

/**
 * Check if URL is already submitted
 * @param {string} url - URL to check
 * @returns {Promise} API response
 */
export const checkDuplicate = async (url) => {
  return api.post('/check-duplicate', { url });
};

/**
 * Get link preview
 * @param {string} url - URL to preview
 * @returns {Promise} API response
 */
export const getLinkPreview = async (url) => {
  return api.post('/preview', { url });
};

/**
 * Report a link
 * @param {string} linkId - Link ID
 * @param {Object} reportData - Report data
 * @param {string} reportData.reason - Report reason
 * @param {string} reportData.description - Report description
 * @returns {Promise} API response
 */
export const reportLink = async (linkId, reportData) => {
  return api.post(`/${linkId}/report`, reportData);
};

/**
 * Favorite/unfavorite a link
 * @param {string} linkId - Link ID
 * @returns {Promise} API response
 */
export const toggleFavorite = async (linkId) => {
  return api.post(`/${linkId}/favorite`);
};

/**
 * Get user's favorite links
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getFavoriteLinks = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/favorites?${queryParams.toString()}`);
};

/**
 * Get trending links
 * @param {Object} params - Query parameters
 * @param {string} params.period - Time period (day, week, month)
 * @param {string} params.category - Filter by category
 * @param {number} params.limit - Number of links to return
 * @returns {Promise} API response
 */
export const getTrendingLinks = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/trending?${queryParams.toString()}`);
};

/**
 * Get recommended links for user
 * @param {Object} params - Query parameters
 * @param {number} params.limit - Number of recommendations
 * @returns {Promise} API response
 */
export const getRecommendedLinks = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/recommended?${queryParams.toString()}`);
};

/**
 * Export links data
 * @param {Object} params - Export parameters
 * @param {string} params.format - Export format (csv, json)
 * @param {string} params.status - Filter by status
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @returns {Promise} API response
 */
export const exportLinks = async (params = {}) => {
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
 * Upload links in bulk
 * @param {File} file - CSV file containing links
 * @returns {Promise} API response
 */
export const bulkUploadLinks = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  return api.post('/bulk-upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

/**
 * Get bulk upload template
 * @returns {Promise} API response
 */
export const getBulkUploadTemplate = async () => {
  return api.get('/bulk-upload-template', {
    responseType: 'blob'
  });
};

/**
 * Get link quality score
 * @param {string} linkId - Link ID
 * @returns {Promise} API response
 */
export const getLinkQualityScore = async (linkId) => {
  return api.get(`/${linkId}/quality-score`);
};

/**
 * Update link quality score (admin only)
 * @param {string} linkId - Link ID
 * @param {Object} scoreData - Score data
 * @returns {Promise} API response
 */
export const updateLinkQualityScore = async (linkId, scoreData) => {
  return api.put(`/${linkId}/quality-score`, scoreData);
};

/**
 * Get link comments
 * @param {string} linkId - Link ID
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getLinkComments = async (linkId, params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/${linkId}/comments?${queryParams.toString()}`);
};

/**
 * Add comment to link
 * @param {string} linkId - Link ID
 * @param {Object} commentData - Comment data
 * @returns {Promise} API response
 */
export const addLinkComment = async (linkId, commentData) => {
  return api.post(`/${linkId}/comments`, commentData);
};

/**
 * Update link comment
 * @param {string} linkId - Link ID
 * @param {string} commentId - Comment ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateLinkComment = async (linkId, commentId, updateData) => {
  return api.put(`/${linkId}/comments/${commentId}`, updateData);
};

/**
 * Delete link comment
 * @param {string} linkId - Link ID
 * @param {string} commentId - Comment ID
 * @returns {Promise} API response
 */
export const deleteLinkComment = async (linkId, commentId) => {
  return api.delete(`/${linkId}/comments/${commentId}`);
};

export default {
  getLinks,
  getLinkById,
  submitLink,
  updateLink,
  deleteLink,
  verifyLink,
  rejectLink,
  getPendingLinks,
  getLinkStatistics,
  getCategories,
  bulkVerifyLinks,
  searchLinks,
  getLinkAnalytics,
  getLinkShares,
  validateUrl,
  extractMetadata,
  checkDuplicate,
  getLinkPreview,
  reportLink,
  toggleFavorite,
  getFavoriteLinks,
  getTrendingLinks,
  getRecommendedLinks,
  exportLinks,
  bulkUploadLinks,
  getBulkUploadTemplate,
  getLinkQualityScore,
  updateLinkQualityScore,
  getLinkComments,
  addLinkComment,
  updateLinkComment,
  deleteLinkComment
};