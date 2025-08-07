/**
 * Notifications API Service
 * Handles all notification-related HTTP requests for the Facebook Link Share Platform
 */

import axios from 'axios';

// Create axios instance for notifications API
const notificationsAPI = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
notificationsAPI.interceptors.request.use(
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
notificationsAPI.interceptors.response.use(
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

// Notification Management

/**
 * Get all notifications with filtering and pagination
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getNotifications = (params = {}) => {
  return notificationsAPI.get('/notifications', { params });
};

/**
 * Get notification by ID
 * @param {string} notificationId - Notification ID
 * @returns {Promise} API response
 */
export const getNotificationById = (notificationId) => {
  return notificationsAPI.get(`/notifications/${notificationId}`);
};

/**
 * Get unread notifications count
 * @returns {Promise} API response
 */
export const getUnreadCount = () => {
  return notificationsAPI.get('/notifications/unread-count');
};

/**
 * Mark notification as read
 * @param {string} notificationId - Notification ID
 * @returns {Promise} API response
 */
export const markAsRead = (notificationId) => {
  return notificationsAPI.put(`/notifications/${notificationId}/read`);
};

/**
 * Mark notification as unread
 * @param {string} notificationId - Notification ID
 * @returns {Promise} API response
 */
export const markAsUnread = (notificationId) => {
  return notificationsAPI.put(`/notifications/${notificationId}/unread`);
};

/**
 * Mark all notifications as read
 * @param {Object} params - Filter parameters
 * @returns {Promise} API response
 */
export const markAllAsRead = (params = {}) => {
  return notificationsAPI.put('/notifications/mark-all-read', params);
};

/**
 * Delete notification
 * @param {string} notificationId - Notification ID
 * @returns {Promise} API response
 */
export const deleteNotification = (notificationId) => {
  return notificationsAPI.delete(`/notifications/${notificationId}`);
};

/**
 * Delete multiple notifications
 * @param {Array} notificationIds - Array of notification IDs
 * @returns {Promise} API response
 */
export const deleteMultipleNotifications = (notificationIds) => {
  return notificationsAPI.delete('/notifications/bulk-delete', {
    data: { notificationIds }
  });
};

/**
 * Archive notification
 * @param {string} notificationId - Notification ID
 * @returns {Promise} API response
 */
export const archiveNotification = (notificationId) => {
  return notificationsAPI.put(`/notifications/${notificationId}/archive`);
};

/**
 * Unarchive notification
 * @param {string} notificationId - Notification ID
 * @returns {Promise} API response
 */
export const unarchiveNotification = (notificationId) => {
  return notificationsAPI.put(`/notifications/${notificationId}/unarchive`);
};

/**
 * Snooze notification
 * @param {string} notificationId - Notification ID
 * @param {Object} snoozeData - Snooze configuration
 * @returns {Promise} API response
 */
export const snoozeNotification = (notificationId, snoozeData) => {
  return notificationsAPI.put(`/notifications/${notificationId}/snooze`, snoozeData);
};

/**
 * Unsnooze notification
 * @param {string} notificationId - Notification ID
 * @returns {Promise} API response
 */
export const unsnoozeNotification = (notificationId) => {
  return notificationsAPI.put(`/notifications/${notificationId}/unsnooze`);
};

// Notification Preferences

/**
 * Get notification preferences
 * @returns {Promise} API response
 */
export const getNotificationPreferences = () => {
  return notificationsAPI.get('/notifications/preferences');
};

/**
 * Update notification preferences
 * @param {Object} preferences - Notification preferences
 * @returns {Promise} API response
 */
export const updateNotificationPreferences = (preferences) => {
  return notificationsAPI.put('/notifications/preferences', preferences);
};

/**
 * Reset notification preferences to default
 * @returns {Promise} API response
 */
export const resetNotificationPreferences = () => {
  return notificationsAPI.post('/notifications/preferences/reset');
};

/**
 * Update email notification preferences
 * @param {Object} emailPrefs - Email preferences
 * @returns {Promise} API response
 */
export const updateEmailPreferences = (emailPrefs) => {
  return notificationsAPI.put('/notifications/preferences/email', emailPrefs);
};

/**
 * Update push notification preferences
 * @param {Object} pushPrefs - Push preferences
 * @returns {Promise} API response
 */
export const updatePushPreferences = (pushPrefs) => {
  return notificationsAPI.put('/notifications/preferences/push', pushPrefs);
};

/**
 * Update SMS notification preferences
 * @param {Object} smsPrefs - SMS preferences
 * @returns {Promise} API response
 */
export const updateSmsPreferences = (smsPrefs) => {
  return notificationsAPI.put('/notifications/preferences/sms', smsPrefs);
};

/**
 * Verify phone number for SMS notifications
 * @param {string} phoneNumber - Phone number to verify
 * @returns {Promise} API response
 */
export const verifyPhoneNumber = (phoneNumber) => {
  return notificationsAPI.post('/notifications/verify-phone', { phoneNumber });
};

/**
 * Confirm phone number verification
 * @param {string} phoneNumber - Phone number
 * @param {string} verificationCode - Verification code
 * @returns {Promise} API response
 */
export const confirmPhoneVerification = (phoneNumber, verificationCode) => {
  return notificationsAPI.post('/notifications/confirm-phone', {
    phoneNumber,
    verificationCode
  });
};

// Push Notifications

/**
 * Subscribe to push notifications
 * @param {Object} subscription - Push subscription object
 * @returns {Promise} API response
 */
export const subscribeToPushNotifications = (subscription) => {
  return notificationsAPI.post('/notifications/push/subscribe', { subscription });
};

/**
 * Unsubscribe from push notifications
 * @returns {Promise} API response
 */
export const unsubscribeFromPushNotifications = () => {
  return notificationsAPI.post('/notifications/push/unsubscribe');
};

/**
 * Get push notification subscription status
 * @returns {Promise} API response
 */
export const getPushSubscriptionStatus = () => {
  return notificationsAPI.get('/notifications/push/status');
};

/**
 * Update push notification subscription
 * @param {Object} subscription - Updated subscription object
 * @returns {Promise} API response
 */
export const updatePushSubscription = (subscription) => {
  return notificationsAPI.put('/notifications/push/subscription', { subscription });
};

/**
 * Get VAPID public key for push notifications
 * @returns {Promise} API response
 */
export const getVapidPublicKey = () => {
  return notificationsAPI.get('/notifications/push/vapid-key');
};

// Notification Sending

/**
 * Send notification to user(s)
 * @param {Object} notificationData - Notification data
 * @returns {Promise} API response
 */
export const sendNotification = (notificationData) => {
  return notificationsAPI.post('/notifications/send', notificationData);
};

/**
 * Send bulk notifications
 * @param {Array} notifications - Array of notification data
 * @returns {Promise} API response
 */
export const sendBulkNotifications = (notifications) => {
  return notificationsAPI.post('/notifications/send-bulk', { notifications });
};

/**
 * Schedule notification
 * @param {Object} notificationData - Notification data with schedule
 * @returns {Promise} API response
 */
export const scheduleNotification = (notificationData) => {
  return notificationsAPI.post('/notifications/schedule', notificationData);
};

/**
 * Cancel scheduled notification
 * @param {string} scheduleId - Schedule ID
 * @returns {Promise} API response
 */
export const cancelScheduledNotification = (scheduleId) => {
  return notificationsAPI.delete(`/notifications/scheduled/${scheduleId}`);
};

/**
 * Get scheduled notifications
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getScheduledNotifications = (params = {}) => {
  return notificationsAPI.get('/notifications/scheduled', { params });
};

/**
 * Update scheduled notification
 * @param {string} scheduleId - Schedule ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateScheduledNotification = (scheduleId, updateData) => {
  return notificationsAPI.put(`/notifications/scheduled/${scheduleId}`, updateData);
};

// Notification Testing

/**
 * Send test notification
 * @param {string} type - Notification type
 * @param {string} channel - Notification channel (email, push, sms, in-app)
 * @returns {Promise} API response
 */
export const testNotification = (type, channel) => {
  return notificationsAPI.post('/notifications/test', { type, channel });
};

/**
 * Test email notification
 * @param {string} email - Email address
 * @param {Object} templateData - Template data
 * @returns {Promise} API response
 */
export const testEmailNotification = (email, templateData = {}) => {
  return notificationsAPI.post('/notifications/test/email', { email, templateData });
};

/**
 * Test push notification
 * @param {Object} pushData - Push notification data
 * @returns {Promise} API response
 */
export const testPushNotification = (pushData) => {
  return notificationsAPI.post('/notifications/test/push', pushData);
};

/**
 * Test SMS notification
 * @param {string} phoneNumber - Phone number
 * @param {string} message - SMS message
 * @returns {Promise} API response
 */
export const testSmsNotification = (phoneNumber, message) => {
  return notificationsAPI.post('/notifications/test/sms', { phoneNumber, message });
};

// Notification Templates

/**
 * Get notification templates
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getNotificationTemplates = (params = {}) => {
  return notificationsAPI.get('/notifications/templates', { params });
};

/**
 * Get notification template by ID
 * @param {string} templateId - Template ID
 * @returns {Promise} API response
 */
export const getNotificationTemplateById = (templateId) => {
  return notificationsAPI.get(`/notifications/templates/${templateId}`);
};

/**
 * Create notification template
 * @param {Object} templateData - Template data
 * @returns {Promise} API response
 */
export const createNotificationTemplate = (templateData) => {
  return notificationsAPI.post('/notifications/templates', templateData);
};

/**
 * Update notification template
 * @param {string} templateId - Template ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateNotificationTemplate = (templateId, updateData) => {
  return notificationsAPI.put(`/notifications/templates/${templateId}`, updateData);
};

/**
 * Delete notification template
 * @param {string} templateId - Template ID
 * @returns {Promise} API response
 */
export const deleteNotificationTemplate = (templateId) => {
  return notificationsAPI.delete(`/notifications/templates/${templateId}`);
};

/**
 * Preview notification template
 * @param {string} templateId - Template ID
 * @param {Object} data - Template data for preview
 * @returns {Promise} API response
 */
export const previewNotificationTemplate = (templateId, data = {}) => {
  return notificationsAPI.post(`/notifications/templates/${templateId}/preview`, data);
};

// Notification Analytics

/**
 * Get notification statistics
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getNotificationStatistics = (params = {}) => {
  return notificationsAPI.get('/notifications/statistics', { params });
};

/**
 * Get notification delivery status
 * @param {string} notificationId - Notification ID
 * @returns {Promise} API response
 */
export const getNotificationDeliveryStatus = (notificationId) => {
  return notificationsAPI.get(`/notifications/${notificationId}/delivery-status`);
};

/**
 * Get notification engagement metrics
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getNotificationEngagement = (params = {}) => {
  return notificationsAPI.get('/notifications/engagement', { params });
};

/**
 * Track notification interaction
 * @param {string} notificationId - Notification ID
 * @param {string} action - Interaction action (click, dismiss, etc.)
 * @param {Object} metadata - Additional metadata
 * @returns {Promise} API response
 */
export const trackNotificationInteraction = (notificationId, action, metadata = {}) => {
  return notificationsAPI.post(`/notifications/${notificationId}/track`, {
    action,
    metadata,
    timestamp: new Date().toISOString()
  });
};

/**
 * Get notification performance report
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getNotificationPerformanceReport = (params = {}) => {
  return notificationsAPI.get('/notifications/performance-report', { params });
};

// Notification Channels

/**
 * Get available notification channels
 * @returns {Promise} API response
 */
export const getNotificationChannels = () => {
  return notificationsAPI.get('/notifications/channels');
};

/**
 * Test notification channel
 * @param {string} channel - Channel name
 * @param {Object} config - Channel configuration
 * @returns {Promise} API response
 */
export const testNotificationChannel = (channel, config) => {
  return notificationsAPI.post(`/notifications/channels/${channel}/test`, config);
};

/**
 * Update notification channel configuration
 * @param {string} channel - Channel name
 * @param {Object} config - Channel configuration
 * @returns {Promise} API response
 */
export const updateNotificationChannelConfig = (channel, config) => {
  return notificationsAPI.put(`/notifications/channels/${channel}/config`, config);
};

// Notification Rules

/**
 * Get notification rules
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getNotificationRules = (params = {}) => {
  return notificationsAPI.get('/notifications/rules', { params });
};

/**
 * Create notification rule
 * @param {Object} ruleData - Rule data
 * @returns {Promise} API response
 */
export const createNotificationRule = (ruleData) => {
  return notificationsAPI.post('/notifications/rules', ruleData);
};

/**
 * Update notification rule
 * @param {string} ruleId - Rule ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updateNotificationRule = (ruleId, updateData) => {
  return notificationsAPI.put(`/notifications/rules/${ruleId}`, updateData);
};

/**
 * Delete notification rule
 * @param {string} ruleId - Rule ID
 * @returns {Promise} API response
 */
export const deleteNotificationRule = (ruleId) => {
  return notificationsAPI.delete(`/notifications/rules/${ruleId}`);
};

/**
 * Enable notification rule
 * @param {string} ruleId - Rule ID
 * @returns {Promise} API response
 */
export const enableNotificationRule = (ruleId) => {
  return notificationsAPI.put(`/notifications/rules/${ruleId}/enable`);
};

/**
 * Disable notification rule
 * @param {string} ruleId - Rule ID
 * @returns {Promise} API response
 */
export const disableNotificationRule = (ruleId) => {
  return notificationsAPI.put(`/notifications/rules/${ruleId}/disable`);
};

// Notification History

/**
 * Get notification history
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getNotificationHistory = (params = {}) => {
  return notificationsAPI.get('/notifications/history', { params });
};

/**
 * Get notification delivery history
 * @param {string} notificationId - Notification ID
 * @returns {Promise} API response
 */
export const getNotificationDeliveryHistory = (notificationId) => {
  return notificationsAPI.get(`/notifications/${notificationId}/delivery-history`);
};

/**
 * Export notification history
 * @param {Object} params - Export parameters
 * @returns {Promise} API response
 */
export const exportNotificationHistory = (params = {}) => {
  return notificationsAPI.post('/notifications/history/export', params, {
    responseType: 'blob'
  });
};

// Real-time Notifications

/**
 * Get real-time notification updates
 * @returns {Promise} API response
 */
export const getRealTimeUpdates = () => {
  return notificationsAPI.get('/notifications/real-time/updates');
};

/**
 * Subscribe to real-time notifications
 * @param {Object} subscriptionData - Subscription data
 * @returns {Promise} API response
 */
export const subscribeToRealTimeNotifications = (subscriptionData) => {
  return notificationsAPI.post('/notifications/real-time/subscribe', subscriptionData);
};

/**
 * Unsubscribe from real-time notifications
 * @returns {Promise} API response
 */
export const unsubscribeFromRealTimeNotifications = () => {
  return notificationsAPI.post('/notifications/real-time/unsubscribe');
};

// Notification Digest

/**
 * Get notification digest
 * @param {Object} params - Digest parameters
 * @returns {Promise} API response
 */
export const getNotificationDigest = (params = {}) => {
  return notificationsAPI.get('/notifications/digest', { params });
};

/**
 * Subscribe to notification digest
 * @param {Object} digestConfig - Digest configuration
 * @returns {Promise} API response
 */
export const subscribeToNotificationDigest = (digestConfig) => {
  return notificationsAPI.post('/notifications/digest/subscribe', digestConfig);
};

/**
 * Update notification digest preferences
 * @param {Object} digestPrefs - Digest preferences
 * @returns {Promise} API response
 */
export const updateNotificationDigestPreferences = (digestPrefs) => {
  return notificationsAPI.put('/notifications/digest/preferences', digestPrefs);
};

/**
 * Unsubscribe from notification digest
 * @returns {Promise} API response
 */
export const unsubscribeFromNotificationDigest = () => {
  return notificationsAPI.post('/notifications/digest/unsubscribe');
};

export default notificationsAPI;