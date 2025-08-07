/**
 * Reports API Service
 * Handles all report-related HTTP requests for the Facebook Link Share Platform
 */

import axios from 'axios';

// Create axios instance for reports API
const reportsAPI = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000, // 30 seconds for report generation
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
reportsAPI.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
reportsAPI.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login on unauthorized
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Report Management

/**
 * Get all reports with filtering and pagination
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getReports = (params = {}) => {
  return reportsAPI.get('/reports', { params });
};

/**
 * Get report by ID
 * @param {string} reportId - Report ID
 * @returns {Promise} API response
 */
export const getReportById = (reportId) => {
  return reportsAPI.get(`/reports/${reportId}`);
};

/**
 * Create a new report
 * @param {Object} reportData - Report data
 * @returns {Promise} API response
 */
export const createReport = (reportData) => {
  return reportsAPI.post('/reports', reportData);
};

/**
 * Update an existing report
 * @param {string} reportId - Report ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateReport = (reportId, updateData) => {
  return reportsAPI.put(`/reports/${reportId}`, updateData);
};

/**
 * Delete a report
 * @param {string} reportId - Report ID
 * @returns {Promise} API response
 */
export const deleteReport = (reportId) => {
  return reportsAPI.delete(`/reports/${reportId}`);
};

/**
 * Duplicate a report
 * @param {string} reportId - Report ID to duplicate
 * @param {Object} modifications - Modifications to apply
 * @returns {Promise} API response
 */
export const duplicateReport = (reportId, modifications = {}) => {
  return reportsAPI.post(`/reports/${reportId}/duplicate`, modifications);
};

/**
 * Get report preview
 * @param {string} reportId - Report ID
 * @param {Object} params - Preview parameters
 * @returns {Promise} API response
 */
export const getReportPreview = (reportId, params = {}) => {
  return reportsAPI.get(`/reports/${reportId}/preview`, { params });
};

// Report Generation

/**
 * Generate a report
 * @param {string} reportId - Report ID
 * @param {Object} params - Generation parameters
 * @returns {Promise} API response
 */
export const generateReport = (reportId, params = {}) => {
  return reportsAPI.post(`/reports/${reportId}/generate`, params);
};

/**
 * Get report generation status
 * @param {string} generationId - Generation ID
 * @returns {Promise} API response
 */
export const getGenerationStatus = (generationId) => {
  return reportsAPI.get(`/reports/generation/${generationId}/status`);
};

/**
 * Cancel report generation
 * @param {string} generationId - Generation ID
 * @returns {Promise} API response
 */
export const cancelGeneration = (generationId) => {
  return reportsAPI.post(`/reports/generation/${generationId}/cancel`);
};

/**
 * Get generated report result
 * @param {string} generationId - Generation ID
 * @returns {Promise} API response
 */
export const getGenerationResult = (generationId) => {
  return reportsAPI.get(`/reports/generation/${generationId}/result`);
};

// Report Export

/**
 * Export report in specified format
 * @param {string} reportId - Report ID
 * @param {string} format - Export format (pdf, excel, csv, json)
 * @param {Object} params - Export parameters
 * @returns {Promise} API response
 */
export const exportReport = (reportId, format, params = {}) => {
  return reportsAPI.post(`/reports/${reportId}/export/${format}`, params, {
    responseType: 'blob'
  });
};

/**
 * Get export status
 * @param {string} exportId - Export ID
 * @returns {Promise} API response
 */
export const getExportStatus = (exportId) => {
  return reportsAPI.get(`/reports/export/${exportId}/status`);
};

/**
 * Download exported report
 * @param {string} exportId - Export ID
 * @returns {Promise} API response
 */
export const downloadExport = (exportId) => {
  return reportsAPI.get(`/reports/export/${exportId}/download`, {
    responseType: 'blob'
  });
};

/**
 * Bulk export reports
 * @param {Array} reportIds - Array of report IDs
 * @param {string} format - Export format
 * @param {Object} params - Export parameters
 * @returns {Promise} API response
 */
export const bulkExportReports = (reportIds, format, params = {}) => {
  return reportsAPI.post('/reports/bulk-export', {
    reportIds,
    format,
    ...params
  });
};

// Report Templates

/**
 * Get all report templates
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getReportTemplates = (params = {}) => {
  return reportsAPI.get('/reports/templates', { params });
};

/**
 * Get report template by ID
 * @param {string} templateId - Template ID
 * @returns {Promise} API response
 */
export const getReportTemplateById = (templateId) => {
  return reportsAPI.get(`/reports/templates/${templateId}`);
};

/**
 * Create a new report template
 * @param {Object} templateData - Template data
 * @returns {Promise} API response
 */
export const createReportTemplate = (templateData) => {
  return reportsAPI.post('/reports/templates', templateData);
};

/**
 * Update a report template
 * @param {string} templateId - Template ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateReportTemplate = (templateId, updateData) => {
  return reportsAPI.put(`/reports/templates/${templateId}`, updateData);
};

/**
 * Delete a report template
 * @param {string} templateId - Template ID
 * @returns {Promise} API response
 */
export const deleteReportTemplate = (templateId) => {
  return reportsAPI.delete(`/reports/templates/${templateId}`);
};

/**
 * Create report from template
 * @param {string} templateId - Template ID
 * @param {Object} reportData - Report data
 * @returns {Promise} API response
 */
export const createReportFromTemplate = (templateId, reportData) => {
  return reportsAPI.post(`/reports/templates/${templateId}/create-report`, reportData);
};

// Scheduled Reports

/**
 * Get all scheduled reports
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getScheduledReports = (params = {}) => {
  return reportsAPI.get('/reports/scheduled', { params });
};

/**
 * Get scheduled report by ID
 * @param {string} scheduleId - Schedule ID
 * @returns {Promise} API response
 */
export const getScheduledReportById = (scheduleId) => {
  return reportsAPI.get(`/reports/scheduled/${scheduleId}`);
};

/**
 * Schedule a report
 * @param {string} reportId - Report ID
 * @param {Object} scheduleData - Schedule configuration
 * @returns {Promise} API response
 */
export const scheduleReport = (reportId, scheduleData) => {
  return reportsAPI.post(`/reports/${reportId}/schedule`, scheduleData);
};

/**
 * Update scheduled report
 * @param {string} scheduleId - Schedule ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateScheduledReport = (scheduleId, updateData) => {
  return reportsAPI.put(`/reports/scheduled/${scheduleId}`, updateData);
};

/**
 * Cancel scheduled report
 * @param {string} scheduleId - Schedule ID
 * @returns {Promise} API response
 */
export const cancelScheduledReport = (scheduleId) => {
  return reportsAPI.delete(`/reports/scheduled/${scheduleId}`);
};

/**
 * Pause scheduled report
 * @param {string} scheduleId - Schedule ID
 * @returns {Promise} API response
 */
export const pauseScheduledReport = (scheduleId) => {
  return reportsAPI.post(`/reports/scheduled/${scheduleId}/pause`);
};

/**
 * Resume scheduled report
 * @param {string} scheduleId - Schedule ID
 * @returns {Promise} API response
 */
export const resumeScheduledReport = (scheduleId) => {
  return reportsAPI.post(`/reports/scheduled/${scheduleId}/resume`);
};

/**
 * Get scheduled report history
 * @param {string} scheduleId - Schedule ID
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getScheduledReportHistory = (scheduleId, params = {}) => {
  return reportsAPI.get(`/reports/scheduled/${scheduleId}/history`, { params });
};

// Report Analytics

/**
 * Get report usage analytics
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getReportAnalytics = (params = {}) => {
  return reportsAPI.get('/reports/analytics', { params });
};

/**
 * Get report performance metrics
 * @param {string} reportId - Report ID
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getReportPerformance = (reportId, params = {}) => {
  return reportsAPI.get(`/reports/${reportId}/performance`, { params });
};

/**
 * Get popular reports
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getPopularReports = (params = {}) => {
  return reportsAPI.get('/reports/popular', { params });
};

/**
 * Track report view
 * @param {string} reportId - Report ID
 * @param {Object} metadata - View metadata
 * @returns {Promise} API response
 */
export const trackReportView = (reportId, metadata = {}) => {
  return reportsAPI.post(`/reports/${reportId}/track-view`, metadata);
};

/**
 * Track report download
 * @param {string} reportId - Report ID
 * @param {Object} metadata - Download metadata
 * @returns {Promise} API response
 */
export const trackReportDownload = (reportId, metadata = {}) => {
  return reportsAPI.post(`/reports/${reportId}/track-download`, metadata);
};

// Report Sharing

/**
 * Share report with users
 * @param {string} reportId - Report ID
 * @param {Object} shareData - Share configuration
 * @returns {Promise} API response
 */
export const shareReport = (reportId, shareData) => {
  return reportsAPI.post(`/reports/${reportId}/share`, shareData);
};

/**
 * Get report shares
 * @param {string} reportId - Report ID
 * @returns {Promise} API response
 */
export const getReportShares = (reportId) => {
  return reportsAPI.get(`/reports/${reportId}/shares`);
};

/**
 * Update report share permissions
 * @param {string} reportId - Report ID
 * @param {string} shareId - Share ID
 * @param {Object} permissions - New permissions
 * @returns {Promise} API response
 */
export const updateReportSharePermissions = (reportId, shareId, permissions) => {
  return reportsAPI.put(`/reports/${reportId}/shares/${shareId}`, permissions);
};

/**
 * Revoke report share
 * @param {string} reportId - Report ID
 * @param {string} shareId - Share ID
 * @returns {Promise} API response
 */
export const revokeReportShare = (reportId, shareId) => {
  return reportsAPI.delete(`/reports/${reportId}/shares/${shareId}`);
};

/**
 * Generate public report link
 * @param {string} reportId - Report ID
 * @param {Object} options - Link options
 * @returns {Promise} API response
 */
export const generatePublicReportLink = (reportId, options = {}) => {
  return reportsAPI.post(`/reports/${reportId}/public-link`, options);
};

// Report Comments

/**
 * Get report comments
 * @param {string} reportId - Report ID
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getReportComments = (reportId, params = {}) => {
  return reportsAPI.get(`/reports/${reportId}/comments`, { params });
};

/**
 * Add report comment
 * @param {string} reportId - Report ID
 * @param {Object} commentData - Comment data
 * @returns {Promise} API response
 */
export const addReportComment = (reportId, commentData) => {
  return reportsAPI.post(`/reports/${reportId}/comments`, commentData);
};

/**
 * Update report comment
 * @param {string} reportId - Report ID
 * @param {string} commentId - Comment ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateReportComment = (reportId, commentId, updateData) => {
  return reportsAPI.put(`/reports/${reportId}/comments/${commentId}`, updateData);
};

/**
 * Delete report comment
 * @param {string} reportId - Report ID
 * @param {string} commentId - Comment ID
 * @returns {Promise} API response
 */
export const deleteReportComment = (reportId, commentId) => {
  return reportsAPI.delete(`/reports/${reportId}/comments/${commentId}`);
};

// Report Favorites

/**
 * Get user's favorite reports
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getFavoriteReports = (params = {}) => {
  return reportsAPI.get('/reports/favorites', { params });
};

/**
 * Add report to favorites
 * @param {string} reportId - Report ID
 * @returns {Promise} API response
 */
export const addReportToFavorites = (reportId) => {
  return reportsAPI.post(`/reports/${reportId}/favorite`);
};

/**
 * Remove report from favorites
 * @param {string} reportId - Report ID
 * @returns {Promise} API response
 */
export const removeReportFromFavorites = (reportId) => {
  return reportsAPI.delete(`/reports/${reportId}/favorite`);
};

// Report Validation

/**
 * Validate report configuration
 * @param {Object} reportConfig - Report configuration
 * @returns {Promise} API response
 */
export const validateReportConfig = (reportConfig) => {
  return reportsAPI.post('/reports/validate', reportConfig);
};

/**
 * Test report query
 * @param {Object} queryConfig - Query configuration
 * @returns {Promise} API response
 */
export const testReportQuery = (queryConfig) => {
  return reportsAPI.post('/reports/test-query', queryConfig);
};

/**
 * Get available metrics
 * @param {string} dataSource - Data source
 * @returns {Promise} API response
 */
export const getAvailableMetrics = (dataSource) => {
  return reportsAPI.get(`/reports/metrics/${dataSource}`);
};

/**
 * Get available dimensions
 * @param {string} dataSource - Data source
 * @returns {Promise} API response
 */
export const getAvailableDimensions = (dataSource) => {
  return reportsAPI.get(`/reports/dimensions/${dataSource}`);
};

// Report Data Sources

/**
 * Get available data sources
 * @returns {Promise} API response
 */
export const getDataSources = () => {
  return reportsAPI.get('/reports/data-sources');
};

/**
 * Test data source connection
 * @param {string} dataSourceId - Data source ID
 * @returns {Promise} API response
 */
export const testDataSourceConnection = (dataSourceId) => {
  return reportsAPI.post(`/reports/data-sources/${dataSourceId}/test`);
};

/**
 * Get data source schema
 * @param {string} dataSourceId - Data source ID
 * @returns {Promise} API response
 */
export const getDataSourceSchema = (dataSourceId) => {
  return reportsAPI.get(`/reports/data-sources/${dataSourceId}/schema`);
};

// Report Automation

/**
 * Get report automation rules
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getAutomationRules = (params = {}) => {
  return reportsAPI.get('/reports/automation', { params });
};

/**
 * Create automation rule
 * @param {Object} ruleData - Rule configuration
 * @returns {Promise} API response
 */
export const createAutomationRule = (ruleData) => {
  return reportsAPI.post('/reports/automation', ruleData);
};

/**
 * Update automation rule
 * @param {string} ruleId - Rule ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateAutomationRule = (ruleId, updateData) => {
  return reportsAPI.put(`/reports/automation/${ruleId}`, updateData);
};

/**
 * Delete automation rule
 * @param {string} ruleId - Rule ID
 * @returns {Promise} API response
 */
export const deleteAutomationRule = (ruleId) => {
  return reportsAPI.delete(`/reports/automation/${ruleId}`);
};

/**
 * Trigger automation rule
 * @param {string} ruleId - Rule ID
 * @returns {Promise} API response
 */
export const triggerAutomationRule = (ruleId) => {
  return reportsAPI.post(`/reports/automation/${ruleId}/trigger`);
};

// Report Notifications

/**
 * Get report notifications
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getReportNotifications = (params = {}) => {
  return reportsAPI.get('/reports/notifications', { params });
};

/**
 * Create report notification
 * @param {Object} notificationData - Notification configuration
 * @returns {Promise} API response
 */
export const createReportNotification = (notificationData) => {
  return reportsAPI.post('/reports/notifications', notificationData);
};

/**
 * Update report notification
 * @param {string} notificationId - Notification ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateReportNotification = (notificationId, updateData) => {
  return reportsAPI.put(`/reports/notifications/${notificationId}`, updateData);
};

/**
 * Delete report notification
 * @param {string} notificationId - Notification ID
 * @returns {Promise} API response
 */
export const deleteReportNotification = (notificationId) => {
  return reportsAPI.delete(`/reports/notifications/${notificationId}`);
};

// Report Backup & Restore

/**
 * Backup reports
 * @param {Array} reportIds - Report IDs to backup
 * @returns {Promise} API response
 */
export const backupReports = (reportIds) => {
  return reportsAPI.post('/reports/backup', { reportIds });
};

/**
 * Restore reports from backup
 * @param {string} backupId - Backup ID
 * @returns {Promise} API response
 */
export const restoreReports = (backupId) => {
  return reportsAPI.post(`/reports/restore/${backupId}`);
};

/**
 * Get backup history
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getBackupHistory = (params = {}) => {
  return reportsAPI.get('/reports/backups', { params });
};

/**
 * Delete backup
 * @param {string} backupId - Backup ID
 * @returns {Promise} API response
 */
export const deleteBackup = (backupId) => {
  return reportsAPI.delete(`/reports/backups/${backupId}`);
};

export default reportsAPI;