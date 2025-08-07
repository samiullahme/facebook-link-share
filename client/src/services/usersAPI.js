/**
 * Users API Service
 * Handles all user-related HTTP requests for the Facebook Link Share Platform
 */

import axios from 'axios';

// Create axios instance for users API
const usersAPI = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
usersAPI.interceptors.request.use(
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
usersAPI.interceptors.response.use(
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

// Profile Management

/**
 * Get current user profile
 * @returns {Promise} API response
 */
export const getCurrentUser = () => {
  return usersAPI.get('/users/me');
};

/**
 * Update user profile
 * @param {Object} profileData - Profile data to update
 * @returns {Promise} API response
 */
export const updateProfile = (profileData) => {
  return usersAPI.put('/users/me/profile', profileData);
};

/**
 * Upload user avatar
 * @param {File} avatarFile - Avatar image file
 * @returns {Promise} API response
 */
export const uploadAvatar = (avatarFile) => {
  const formData = new FormData();
  formData.append('avatar', avatarFile);
  
  return usersAPI.post('/users/me/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

/**
 * Delete user avatar
 * @returns {Promise} API response
 */
export const deleteAvatar = () => {
  return usersAPI.delete('/users/me/avatar');
};

/**
 * Update user preferences
 * @param {Object} preferences - User preferences
 * @returns {Promise} API response
 */
export const updatePreferences = (preferences) => {
  return usersAPI.put('/users/me/preferences', preferences);
};

/**
 * Get user preferences
 * @returns {Promise} API response
 */
export const getPreferences = () => {
  return usersAPI.get('/users/me/preferences');
};

/**
 * Update privacy settings
 * @param {Object} privacySettings - Privacy settings
 * @returns {Promise} API response
 */
export const updatePrivacySettings = (privacySettings) => {
  return usersAPI.put('/users/me/privacy', privacySettings);
};

/**
 * Get privacy settings
 * @returns {Promise} API response
 */
export const getPrivacySettings = () => {
  return usersAPI.get('/users/me/privacy');
};

// Password and Security

/**
 * Change user password
 * @param {Object} passwordData - Current and new password
 * @returns {Promise} API response
 */
export const changePassword = (passwordData) => {
  return usersAPI.put('/users/me/password', passwordData);
};

/**
 * Reset password request
 * @param {string} email - User email
 * @returns {Promise} API response
 */
export const requestPasswordReset = (email) => {
  return usersAPI.post('/users/password-reset/request', { email });
};

/**
 * Reset password with token
 * @param {Object} resetData - Reset token and new password
 * @returns {Promise} API response
 */
export const resetPassword = (resetData) => {
  return usersAPI.post('/users/password-reset/confirm', resetData);
};

/**
 * Enable two-factor authentication
 * @returns {Promise} API response
 */
export const enableTwoFactorAuth = () => {
  return usersAPI.post('/users/me/2fa/enable');
};

/**
 * Disable two-factor authentication
 * @param {string} verificationCode - 2FA verification code
 * @returns {Promise} API response
 */
export const disableTwoFactorAuth = (verificationCode) => {
  return usersAPI.post('/users/me/2fa/disable', { verificationCode });
};

/**
 * Verify two-factor authentication setup
 * @param {string} verificationCode - 2FA verification code
 * @returns {Promise} API response
 */
export const verifyTwoFactorAuth = (verificationCode) => {
  return usersAPI.post('/users/me/2fa/verify', { verificationCode });
};

/**
 * Generate backup codes for 2FA
 * @returns {Promise} API response
 */
export const generateBackupCodes = () => {
  return usersAPI.post('/users/me/2fa/backup-codes');
};

/**
 * Get security settings
 * @returns {Promise} API response
 */
export const getSecuritySettings = () => {
  return usersAPI.get('/users/me/security');
};

/**
 * Update security settings
 * @param {Object} securitySettings - Security settings
 * @returns {Promise} API response
 */
export const updateSecuritySettings = (securitySettings) => {
  return usersAPI.put('/users/me/security', securitySettings);
};

// Session Management

/**
 * Get active sessions
 * @returns {Promise} API response
 */
export const getActiveSessions = () => {
  return usersAPI.get('/users/me/sessions');
};

/**
 * Terminate a specific session
 * @param {string} sessionId - Session ID to terminate
 * @returns {Promise} API response
 */
export const terminateSession = (sessionId) => {
  return usersAPI.delete(`/users/me/sessions/${sessionId}`);
};

/**
 * Terminate all sessions except current
 * @returns {Promise} API response
 */
export const terminateAllSessions = () => {
  return usersAPI.delete('/users/me/sessions/all');
};

/**
 * Get login history
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getLoginHistory = (params = {}) => {
  return usersAPI.get('/users/me/login-history', { params });
};

/**
 * Get trusted devices
 * @returns {Promise} API response
 */
export const getTrustedDevices = () => {
  return usersAPI.get('/users/me/devices');
};

/**
 * Remove trusted device
 * @param {string} deviceId - Device ID to remove
 * @returns {Promise} API response
 */
export const removeTrustedDevice = (deviceId) => {
  return usersAPI.delete(`/users/me/devices/${deviceId}`);
};

// Account Management

/**
 * Deactivate user account
 * @param {string} reason - Reason for deactivation
 * @returns {Promise} API response
 */
export const deactivateAccount = (reason) => {
  return usersAPI.post('/users/me/deactivate', { reason });
};

/**
 * Reactivate user account
 * @returns {Promise} API response
 */
export const reactivateAccount = () => {
  return usersAPI.post('/users/me/reactivate');
};

/**
 * Delete user account
 * @param {Object} confirmationData - Confirmation data (password, reason)
 * @returns {Promise} API response
 */
export const deleteAccount = (confirmationData) => {
  return usersAPI.delete('/users/me', { data: confirmationData });
};

/**
 * Export user data
 * @returns {Promise} API response
 */
export const exportUserData = () => {
  return usersAPI.post('/users/me/export', {}, {
    responseType: 'blob'
  });
};

/**
 * Get account status
 * @returns {Promise} API response
 */
export const getAccountStatus = () => {
  return usersAPI.get('/users/me/status');
};

/**
 * Update account status
 * @param {string} status - New account status
 * @returns {Promise} API response
 */
export const updateAccountStatus = (status) => {
  return usersAPI.put('/users/me/status', { status });
};

// User Management (Admin)

/**
 * Get all users (admin only)
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getUsers = (params = {}) => {
  return usersAPI.get('/users', { params });
};

/**
 * Get user by ID (admin only)
 * @param {string} userId - User ID
 * @returns {Promise} API response
 */
export const getUserById = (userId) => {
  return usersAPI.get(`/users/${userId}`);
};

/**
 * Create new user (admin only)
 * @param {Object} userData - User data
 * @returns {Promise} API response
 */
export const createUser = (userData) => {
  return usersAPI.post('/users', userData);
};

/**
 * Update user (admin only)
 * @param {string} userId - User ID
 * @param {Object} userData - User data to update
 * @returns {Promise} API response
 */
export const updateUser = (userId, userData) => {
  return usersAPI.put(`/users/${userId}`, userData);
};

/**
 * Delete user (admin only)
 * @param {string} userId - User ID
 * @returns {Promise} API response
 */
export const deleteUser = (userId) => {
  return usersAPI.delete(`/users/${userId}`);
};

/**
 * Suspend user (admin only)
 * @param {string} userId - User ID
 * @param {Object} suspensionData - Suspension details
 * @returns {Promise} API response
 */
export const suspendUser = (userId, suspensionData) => {
  return usersAPI.post(`/users/${userId}/suspend`, suspensionData);
};

/**
 * Unsuspend user (admin only)
 * @param {string} userId - User ID
 * @returns {Promise} API response
 */
export const unsuspendUser = (userId) => {
  return usersAPI.post(`/users/${userId}/unsuspend`);
};

/**
 * Get user statistics (admin only)
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getUserStatistics = (params = {}) => {
  return usersAPI.get('/users/statistics', { params });
};

// Team Management

/**
 * Get team members
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getTeamMembers = (params = {}) => {
  return usersAPI.get('/users/team/members', { params });
};

/**
 * Invite team member
 * @param {Object} invitationData - Invitation data
 * @returns {Promise} API response
 */
export const inviteTeamMember = (invitationData) => {
  return usersAPI.post('/users/team/invite', invitationData);
};

/**
 * Accept team invitation
 * @param {string} invitationToken - Invitation token
 * @returns {Promise} API response
 */
export const acceptTeamInvitation = (invitationToken) => {
  return usersAPI.post('/users/team/accept-invitation', { token: invitationToken });
};

/**
 * Decline team invitation
 * @param {string} invitationToken - Invitation token
 * @returns {Promise} API response
 */
export const declineTeamInvitation = (invitationToken) => {
  return usersAPI.post('/users/team/decline-invitation', { token: invitationToken });
};

/**
 * Remove team member
 * @param {string} memberId - Member ID
 * @returns {Promise} API response
 */
export const removeTeamMember = (memberId) => {
  return usersAPI.delete(`/users/team/members/${memberId}`);
};

/**
 * Update team member role
 * @param {string} memberId - Member ID
 * @param {string} role - New role
 * @returns {Promise} API response
 */
export const updateTeamMemberRole = (memberId, role) => {
  return usersAPI.put(`/users/team/members/${memberId}/role`, { role });
};

/**
 * Get team invitations
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getTeamInvitations = (params = {}) => {
  return usersAPI.get('/users/team/invitations', { params });
};

/**
 * Cancel team invitation
 * @param {string} invitationId - Invitation ID
 * @returns {Promise} API response
 */
export const cancelTeamInvitation = (invitationId) => {
  return usersAPI.delete(`/users/team/invitations/${invitationId}`);
};

/**
 * Resend team invitation
 * @param {string} invitationId - Invitation ID
 * @returns {Promise} API response
 */
export const resendTeamInvitation = (invitationId) => {
  return usersAPI.post(`/users/team/invitations/${invitationId}/resend`);
};

// Roles and Permissions

/**
 * Get available roles
 * @returns {Promise} API response
 */
export const getRoles = () => {
  return usersAPI.get('/users/roles');
};

/**
 * Get user permissions
 * @param {string} userId - User ID (optional, defaults to current user)
 * @returns {Promise} API response
 */
export const getUserPermissions = (userId = 'me') => {
  return usersAPI.get(`/users/${userId}/permissions`);
};

/**
 * Update user role
 * @param {string} userId - User ID
 * @param {string} role - New role
 * @returns {Promise} API response
 */
export const updateUserRole = (userId, role) => {
  return usersAPI.put(`/users/${userId}/role`, { role });
};

/**
 * Grant permission to user
 * @param {string} userId - User ID
 * @param {string} permission - Permission to grant
 * @returns {Promise} API response
 */
export const grantPermission = (userId, permission) => {
  return usersAPI.post(`/users/${userId}/permissions`, { permission });
};

/**
 * Revoke permission from user
 * @param {string} userId - User ID
 * @param {string} permission - Permission to revoke
 * @returns {Promise} API response
 */
export const revokePermission = (userId, permission) => {
  return usersAPI.delete(`/users/${userId}/permissions/${permission}`);
};

// Activity and Usage

/**
 * Get user activity log
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getActivityLog = (params = {}) => {
  return usersAPI.get('/users/me/activity', { params });
};

/**
 * Get user usage statistics
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getUsageStatistics = (params = {}) => {
  return usersAPI.get('/users/me/usage', { params });
};

/**
 * Track user activity
 * @param {Object} activityData - Activity data
 * @returns {Promise} API response
 */
export const trackActivity = (activityData) => {
  return usersAPI.post('/users/me/activity/track', activityData);
};

/**
 * Get user dashboard data
 * @returns {Promise} API response
 */
export const getDashboardData = () => {
  return usersAPI.get('/users/me/dashboard');
};

/**
 * Get user analytics
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getUserAnalytics = (params = {}) => {
  return usersAPI.get('/users/me/analytics', { params });
};

// Social Accounts

/**
 * Get connected social accounts
 * @returns {Promise} API response
 */
export const getSocialAccounts = () => {
  return usersAPI.get('/users/me/social-accounts');
};

/**
 * Connect social account
 * @param {string} provider - Social provider (facebook, twitter, etc.)
 * @param {Object} accountData - Account data
 * @returns {Promise} API response
 */
export const connectSocialAccount = (provider, accountData) => {
  return usersAPI.post(`/users/me/social-accounts/${provider}`, accountData);
};

/**
 * Disconnect social account
 * @param {string} provider - Social provider
 * @returns {Promise} API response
 */
export const disconnectSocialAccount = (provider) => {
  return usersAPI.delete(`/users/me/social-accounts/${provider}`);
};

/**
 * Update social account settings
 * @param {string} provider - Social provider
 * @param {Object} settings - Account settings
 * @returns {Promise} API response
 */
export const updateSocialAccountSettings = (provider, settings) => {
  return usersAPI.put(`/users/me/social-accounts/${provider}/settings`, settings);
};

// Billing and Subscription

/**
 * Get billing information
 * @returns {Promise} API response
 */
export const getBillingInfo = () => {
  return usersAPI.get('/users/me/billing');
};

/**
 * Update billing information
 * @param {Object} billingData - Billing data
 * @returns {Promise} API response
 */
export const updateBillingInfo = (billingData) => {
  return usersAPI.put('/users/me/billing', billingData);
};

/**
 * Get payment methods
 * @returns {Promise} API response
 */
export const getPaymentMethods = () => {
  return usersAPI.get('/users/me/payment-methods');
};

/**
 * Add payment method
 * @param {Object} paymentMethodData - Payment method data
 * @returns {Promise} API response
 */
export const addPaymentMethod = (paymentMethodData) => {
  return usersAPI.post('/users/me/payment-methods', paymentMethodData);
};

/**
 * Remove payment method
 * @param {string} paymentMethodId - Payment method ID
 * @returns {Promise} API response
 */
export const removePaymentMethod = (paymentMethodId) => {
  return usersAPI.delete(`/users/me/payment-methods/${paymentMethodId}`);
};

/**
 * Set default payment method
 * @param {string} paymentMethodId - Payment method ID
 * @returns {Promise} API response
 */
export const setDefaultPaymentMethod = (paymentMethodId) => {
  return usersAPI.put(`/users/me/payment-methods/${paymentMethodId}/default`);
};

// Notifications and Communication

/**
 * Get notification preferences
 * @returns {Promise} API response
 */
export const getNotificationPreferences = () => {
  return usersAPI.get('/users/me/notification-preferences');
};

/**
 * Update notification preferences
 * @param {Object} preferences - Notification preferences
 * @returns {Promise} API response
 */
export const updateNotificationPreferences = (preferences) => {
  return usersAPI.put('/users/me/notification-preferences', preferences);
};

/**
 * Get communication preferences
 * @returns {Promise} API response
 */
export const getCommunicationPreferences = () => {
  return usersAPI.get('/users/me/communication-preferences');
};

/**
 * Update communication preferences
 * @param {Object} preferences - Communication preferences
 * @returns {Promise} API response
 */
export const updateCommunicationPreferences = (preferences) => {
  return usersAPI.put('/users/me/communication-preferences', preferences);
};

// Search and Discovery

/**
 * Search users
 * @param {Object} searchParams - Search parameters
 * @returns {Promise} API response
 */
export const searchUsers = (searchParams) => {
  return usersAPI.get('/users/search', { params: searchParams });
};

/**
 * Get user suggestions
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getUserSuggestions = (params = {}) => {
  return usersAPI.get('/users/suggestions', { params });
};

/**
 * Get user profile by username
 * @param {string} username - Username
 * @returns {Promise} API response
 */
export const getUserByUsername = (username) => {
  return usersAPI.get(`/users/username/${username}`);
};

// Verification and Validation

/**
 * Verify email address
 * @param {string} verificationToken - Email verification token
 * @returns {Promise} API response
 */
export const verifyEmail = (verificationToken) => {
  return usersAPI.post('/users/verify-email', { token: verificationToken });
};

/**
 * Resend email verification
 * @returns {Promise} API response
 */
export const resendEmailVerification = () => {
  return usersAPI.post('/users/resend-email-verification');
};

/**
 * Verify phone number
 * @param {string} phoneNumber - Phone number
 * @returns {Promise} API response
 */
export const verifyPhoneNumber = (phoneNumber) => {
  return usersAPI.post('/users/verify-phone', { phoneNumber });
};

/**
 * Confirm phone verification
 * @param {string} verificationCode - Phone verification code
 * @returns {Promise} API response
 */
export const confirmPhoneVerification = (verificationCode) => {
  return usersAPI.post('/users/confirm-phone', { verificationCode });
};

/**
 * Check username availability
 * @param {string} username - Username to check
 * @returns {Promise} API response
 */
export const checkUsernameAvailability = (username) => {
  return usersAPI.get(`/users/check-username/${username}`);
};

/**
 * Check email availability
 * @param {string} email - Email to check
 * @returns {Promise} API response
 */
export const checkEmailAvailability = (email) => {
  return usersAPI.post('/users/check-email', { email });
};

export default usersAPI;