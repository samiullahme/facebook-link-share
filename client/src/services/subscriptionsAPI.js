/**
 * Subscriptions API Service
 * Handles all subscription-related HTTP requests for the Facebook Link Share Platform
 */

import axios from 'axios';
import { getAuthToken } from './authAPI';

// Create axios instance for subscriptions API
const api = axios.create({
  baseURL: `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/subscriptions`,
  timeout: 30000, // Longer timeout for payment processing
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
 * Get current user's subscription
 * @returns {Promise} API response
 */
export const getCurrentSubscription = async () => {
  return api.get('/current');
};

/**
 * Get available subscription plans
 * @param {Object} params - Query parameters
 * @param {boolean} params.includeFeatures - Include plan features
 * @param {string} params.currency - Currency code
 * @param {string} params.country - Country code for pricing
 * @returns {Promise} API response
 */
export const getSubscriptionPlans = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/plans?${queryParams.toString()}`);
};

/**
 * Subscribe to a plan
 * @param {string} planId - Plan ID
 * @param {string} paymentMethodId - Payment method ID
 * @param {Object} billingInfo - Billing information
 * @param {Object} options - Additional options
 * @param {string} options.couponCode - Coupon code
 * @param {number} options.trialDays - Trial period in days
 * @returns {Promise} API response
 */
export const subscribeToPlan = async (planId, paymentMethodId, billingInfo, options = {}) => {
  return api.post('/subscribe', {
    planId,
    paymentMethodId,
    billingInfo,
    ...options
  });
};

/**
 * Upgrade subscription to a higher plan
 * @param {string} planId - New plan ID
 * @param {string} paymentMethodId - Payment method ID (optional)
 * @param {Object} options - Additional options
 * @param {boolean} options.prorated - Whether to prorate the upgrade
 * @param {string} options.effectiveDate - When the upgrade takes effect
 * @returns {Promise} API response
 */
export const upgradeSubscription = async (planId, paymentMethodId, options = {}) => {
  return api.post('/upgrade', {
    planId,
    paymentMethodId,
    ...options
  });
};

/**
 * Downgrade subscription to a lower plan
 * @param {string} planId - New plan ID
 * @param {string} effectiveDate - When the downgrade takes effect (optional)
 * @param {Object} options - Additional options
 * @returns {Promise} API response
 */
export const downgradeSubscription = async (planId, effectiveDate, options = {}) => {
  return api.post('/downgrade', {
    planId,
    effectiveDate,
    ...options
  });
};

/**
 * Cancel subscription
 * @param {string} reason - Cancellation reason
 * @param {string} feedback - User feedback (optional)
 * @param {string} effectiveDate - When cancellation takes effect (optional)
 * @param {Object} options - Additional options
 * @param {boolean} options.immediate - Cancel immediately
 * @returns {Promise} API response
 */
export const cancelSubscription = async (reason, feedback, effectiveDate, options = {}) => {
  return api.post('/cancel', {
    reason,
    feedback,
    effectiveDate,
    ...options
  });
};

/**
 * Reactivate a cancelled subscription
 * @param {Object} options - Reactivation options
 * @param {string} options.paymentMethodId - Payment method ID
 * @returns {Promise} API response
 */
export const reactivateSubscription = async (options = {}) => {
  return api.post('/reactivate', options);
};

/**
 * Get subscription history
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.limit - Items per page
 * @param {string} params.status - Filter by status
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @returns {Promise} API response
 */
export const getSubscriptionHistory = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/history?${queryParams.toString()}`);
};

/**
 * Get payment methods
 * @returns {Promise} API response
 */
export const getPaymentMethods = async () => {
  return api.get('/payment-methods');
};

/**
 * Add a new payment method
 * @param {Object} paymentMethodData - Payment method data
 * @param {string} paymentMethodData.type - Payment method type (card, bank, etc.)
 * @param {Object} paymentMethodData.details - Payment method details
 * @param {boolean} paymentMethodData.setAsDefault - Set as default payment method
 * @returns {Promise} API response
 */
export const addPaymentMethod = async (paymentMethodData) => {
  return api.post('/payment-methods', paymentMethodData);
};

/**
 * Update a payment method
 * @param {string} paymentMethodId - Payment method ID
 * @param {Object} updateData - Update data
 * @returns {Promise} API response
 */
export const updatePaymentMethod = async (paymentMethodId, updateData) => {
  return api.put(`/payment-methods/${paymentMethodId}`, updateData);
};

/**
 * Delete a payment method
 * @param {string} paymentMethodId - Payment method ID
 * @returns {Promise} API response
 */
export const deletePaymentMethod = async (paymentMethodId) => {
  return api.delete(`/payment-methods/${paymentMethodId}`);
};

/**
 * Set default payment method
 * @param {string} paymentMethodId - Payment method ID
 * @returns {Promise} API response
 */
export const setDefaultPaymentMethod = async (paymentMethodId) => {
  return api.post(`/payment-methods/${paymentMethodId}/set-default`);
};

/**
 * Get invoices
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.limit - Items per page
 * @param {string} params.status - Filter by status
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @returns {Promise} API response
 */
export const getInvoices = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/invoices?${queryParams.toString()}`);
};

/**
 * Get a specific invoice
 * @param {string} invoiceId - Invoice ID
 * @returns {Promise} API response
 */
export const getInvoiceById = async (invoiceId) => {
  return api.get(`/invoices/${invoiceId}`);
};

/**
 * Download invoice PDF
 * @param {string} invoiceId - Invoice ID
 * @returns {Promise} API response
 */
export const downloadInvoice = async (invoiceId) => {
  return api.get(`/invoices/${invoiceId}/download`, {
    responseType: 'blob'
  });
};

/**
 * Get usage statistics
 * @param {Object} params - Query parameters
 * @param {string} params.period - Time period (current, last_month, last_year)
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @param {boolean} params.detailed - Include detailed breakdown
 * @returns {Promise} API response
 */
export const getUsageStatistics = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/usage?${queryParams.toString()}`);
};

/**
 * Get billing information
 * @returns {Promise} API response
 */
export const getBillingInfo = async () => {
  return api.get('/billing-info');
};

/**
 * Update billing information
 * @param {Object} billingData - Billing data
 * @param {string} billingData.name - Billing name
 * @param {string} billingData.email - Billing email
 * @param {Object} billingData.address - Billing address
 * @param {string} billingData.taxId - Tax ID (optional)
 * @returns {Promise} API response
 */
export const updateBillingInfo = async (billingData) => {
  return api.put('/billing-info', billingData);
};

/**
 * Get subscription features
 * @param {string} planId - Plan ID (optional, defaults to current plan)
 * @returns {Promise} API response
 */
export const getSubscriptionFeatures = async (planId) => {
  const params = planId ? `?planId=${planId}` : '';
  return api.get(`/features${params}`);
};

/**
 * Apply coupon code
 * @param {string} couponCode - Coupon code
 * @param {string} planId - Plan ID (optional)
 * @returns {Promise} API response
 */
export const applyCoupon = async (couponCode, planId) => {
  return api.post('/apply-coupon', {
    couponCode,
    planId
  });
};

/**
 * Remove applied coupon
 * @returns {Promise} API response
 */
export const removeCoupon = async () => {
  return api.delete('/coupon');
};

/**
 * Get subscription preview
 * @param {string} planId - Plan ID
 * @param {string} couponCode - Coupon code (optional)
 * @param {Object} options - Additional options
 * @returns {Promise} API response
 */
export const getSubscriptionPreview = async (planId, couponCode, options = {}) => {
  return api.post('/preview', {
    planId,
    couponCode,
    ...options
  });
};

/**
 * Get upgrade preview
 * @param {string} planId - New plan ID
 * @param {Object} options - Additional options
 * @returns {Promise} API response
 */
export const getUpgradePreview = async (planId, options = {}) => {
  return api.post('/upgrade-preview', {
    planId,
    ...options
  });
};

/**
 * Get downgrade preview
 * @param {string} planId - New plan ID
 * @param {string} effectiveDate - When downgrade takes effect
 * @returns {Promise} API response
 */
export const getDowngradePreview = async (planId, effectiveDate) => {
  return api.post('/downgrade-preview', {
    planId,
    effectiveDate
  });
};

/**
 * Retry failed payment
 * @param {string} invoiceId - Invoice ID
 * @param {string} paymentMethodId - Payment method ID (optional)
 * @returns {Promise} API response
 */
export const retryPayment = async (invoiceId, paymentMethodId) => {
  return api.post(`/invoices/${invoiceId}/retry`, {
    paymentMethodId
  });
};

/**
 * Update subscription preferences
 * @param {Object} preferences - Subscription preferences
 * @param {boolean} preferences.autoRenew - Auto-renewal setting
 * @param {boolean} preferences.emailNotifications - Email notifications
 * @param {boolean} preferences.usageAlerts - Usage alerts
 * @param {number} preferences.usageAlertThreshold - Usage alert threshold (percentage)
 * @returns {Promise} API response
 */
export const updateSubscriptionPreferences = async (preferences) => {
  return api.put('/preferences', preferences);
};

/**
 * Get subscription preferences
 * @returns {Promise} API response
 */
export const getSubscriptionPreferences = async () => {
  return api.get('/preferences');
};

/**
 * Pause subscription
 * @param {Object} pauseData - Pause data
 * @param {string} pauseData.reason - Pause reason
 * @param {string} pauseData.resumeDate - When to resume (optional)
 * @param {number} pauseData.pauseDuration - Pause duration in days (optional)
 * @returns {Promise} API response
 */
export const pauseSubscription = async (pauseData) => {
  return api.post('/pause', pauseData);
};

/**
 * Resume paused subscription
 * @returns {Promise} API response
 */
export const resumeSubscription = async () => {
  return api.post('/resume');
};

/**
 * Get subscription analytics
 * @param {Object} params - Query parameters
 * @param {string} params.period - Time period
 * @param {string} params.metric - Specific metric to analyze
 * @returns {Promise} API response
 */
export const getSubscriptionAnalytics = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/analytics?${queryParams.toString()}`);
};

/**
 * Get subscription recommendations
 * @returns {Promise} API response
 */
export const getSubscriptionRecommendations = async () => {
  return api.get('/recommendations');
};

/**
 * Create payment intent for subscription
 * @param {string} planId - Plan ID
 * @param {Object} options - Payment options
 * @returns {Promise} API response
 */
export const createPaymentIntent = async (planId, options = {}) => {
  return api.post('/payment-intent', {
    planId,
    ...options
  });
};

/**
 * Confirm payment intent
 * @param {string} paymentIntentId - Payment intent ID
 * @param {string} paymentMethodId - Payment method ID
 * @returns {Promise} API response
 */
export const confirmPaymentIntent = async (paymentIntentId, paymentMethodId) => {
  return api.post('/payment-intent/confirm', {
    paymentIntentId,
    paymentMethodId
  });
};

/**
 * Get subscription limits
 * @returns {Promise} API response
 */
export const getSubscriptionLimits = async () => {
  return api.get('/limits');
};

/**
 * Request limit increase
 * @param {Object} requestData - Limit increase request
 * @param {string} requestData.limitType - Type of limit to increase
 * @param {number} requestData.requestedValue - Requested new limit value
 * @param {string} requestData.reason - Reason for increase
 * @returns {Promise} API response
 */
export const requestLimitIncrease = async (requestData) => {
  return api.post('/limit-increase', requestData);
};

/**
 * Get subscription notifications
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getSubscriptionNotifications = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  
  return api.get(`/notifications?${queryParams.toString()}`);
};

/**
 * Mark notification as read
 * @param {string} notificationId - Notification ID
 * @returns {Promise} API response
 */
export const markNotificationAsRead = async (notificationId) => {
  return api.put(`/notifications/${notificationId}/read`);
};

/**
 * Get subscription tax information
 * @param {string} country - Country code
 * @param {string} state - State/province code (optional)
 * @returns {Promise} API response
 */
export const getSubscriptionTaxInfo = async (country, state) => {
  const params = new URLSearchParams({ country });
  if (state) params.append('state', state);
  
  return api.get(`/tax-info?${params.toString()}`);
};

/**
 * Validate tax ID
 * @param {string} taxId - Tax ID to validate
 * @param {string} country - Country code
 * @returns {Promise} API response
 */
export const validateTaxId = async (taxId, country) => {
  return api.post('/validate-tax-id', {
    taxId,
    country
  });
};

/**
 * Export subscription data
 * @param {Object} params - Export parameters
 * @param {string} params.format - Export format (csv, json)
 * @param {string} params.dataType - Type of data to export
 * @param {string} params.dateFrom - Start date
 * @param {string} params.dateTo - End date
 * @returns {Promise} API response
 */
export const exportSubscriptionData = async (params = {}) => {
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

export default {
  getCurrentSubscription,
  getSubscriptionPlans,
  subscribeToPlan,
  upgradeSubscription,
  downgradeSubscription,
  cancelSubscription,
  reactivateSubscription,
  getSubscriptionHistory,
  getPaymentMethods,
  addPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
  setDefaultPaymentMethod,
  getInvoices,
  getInvoiceById,
  downloadInvoice,
  getUsageStatistics,
  getBillingInfo,
  updateBillingInfo,
  getSubscriptionFeatures,
  applyCoupon,
  removeCoupon,
  getSubscriptionPreview,
  getUpgradePreview,
  getDowngradePreview,
  retryPayment,
  updateSubscriptionPreferences,
  getSubscriptionPreferences,
  pauseSubscription,
  resumeSubscription,
  getSubscriptionAnalytics,
  getSubscriptionRecommendations,
  createPaymentIntent,
  confirmPaymentIntent,
  getSubscriptionLimits,
  requestLimitIncrease,
  getSubscriptionNotifications,
  markNotificationAsRead,
  getSubscriptionTaxInfo,
  validateTaxId,
  exportSubscriptionData
};