/**
 * Notifications Redux Slice
 * Manages notification-related state for the Facebook Link Share Platform
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as notificationsAPI from '../services/notificationsAPI';

// Initial state
const initialState = {
  // Notifications data
  notifications: [],
  unreadCount: 0,
  
  // Notification types
  types: [
    { id: 'link_approved', name: 'Link Approved', icon: 'check_circle', color: 'success' },
    { id: 'link_rejected', name: 'Link Rejected', icon: 'cancel', color: 'error' },
    { id: 'share_milestone', name: 'Share Milestone', icon: 'trending_up', color: 'info' },
    { id: 'subscription_expiring', name: 'Subscription Expiring', icon: 'warning', color: 'warning' },
    { id: 'payment_failed', name: 'Payment Failed', icon: 'payment', color: 'error' },
    { id: 'report_ready', name: 'Report Ready', icon: 'assessment', color: 'info' },
    { id: 'system_maintenance', name: 'System Maintenance', icon: 'build', color: 'warning' },
    { id: 'security_alert', name: 'Security Alert', icon: 'security', color: 'error' },
    { id: 'feature_update', name: 'Feature Update', icon: 'new_releases', color: 'info' },
    { id: 'account_activity', name: 'Account Activity', icon: 'person', color: 'info' },
    { id: 'collaboration', name: 'Collaboration', icon: 'group', color: 'info' },
    { id: 'analytics_insight', name: 'Analytics Insight', icon: 'insights', color: 'info' }
  ],
  
  // Notification categories
  categories: [
    { id: 'all', name: 'All Notifications', icon: 'notifications' },
    { id: 'links', name: 'Links', icon: 'link' },
    { id: 'shares', name: 'Shares', icon: 'share' },
    { id: 'billing', name: 'Billing', icon: 'payment' },
    { id: 'reports', name: 'Reports', icon: 'assessment' },
    { id: 'system', name: 'System', icon: 'settings' },
    { id: 'security', name: 'Security', icon: 'security' },
    { id: 'social', name: 'Social', icon: 'group' }
  ],
  
  // Notification preferences
  preferences: {
    email: {
      enabled: true,
      types: {
        link_approved: true,
        link_rejected: true,
        share_milestone: true,
        subscription_expiring: true,
        payment_failed: true,
        report_ready: true,
        system_maintenance: true,
        security_alert: true,
        feature_update: false,
        account_activity: false,
        collaboration: true,
        analytics_insight: false
      },
      frequency: 'immediate', // immediate, daily, weekly
      quietHours: {
        enabled: false,
        start: '22:00',
        end: '08:00',
        timezone: 'UTC'
      }
    },
    push: {
      enabled: true,
      types: {
        link_approved: true,
        link_rejected: true,
        share_milestone: false,
        subscription_expiring: true,
        payment_failed: true,
        report_ready: false,
        system_maintenance: true,
        security_alert: true,
        feature_update: false,
        account_activity: false,
        collaboration: true,
        analytics_insight: false
      },
      sound: true,
      vibration: true
    },
    inApp: {
      enabled: true,
      types: {
        link_approved: true,
        link_rejected: true,
        share_milestone: true,
        subscription_expiring: true,
        payment_failed: true,
        report_ready: true,
        system_maintenance: true,
        security_alert: true,
        feature_update: true,
        account_activity: true,
        collaboration: true,
        analytics_insight: true
      },
      autoMarkAsRead: false,
      showPreview: true
    },
    sms: {
      enabled: false,
      types: {
        link_approved: false,
        link_rejected: false,
        share_milestone: false,
        subscription_expiring: true,
        payment_failed: true,
        report_ready: false,
        system_maintenance: false,
        security_alert: true,
        feature_update: false,
        account_activity: false,
        collaboration: false,
        analytics_insight: false
      },
      phoneNumber: ''
    }
  },
  
  // Filters
  filters: {
    category: 'all',
    type: 'all',
    status: 'all', // all, read, unread
    priority: 'all', // all, high, medium, low
    dateFrom: null,
    dateTo: null,
    search: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  },
  
  // Pagination
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 20
  },
  
  // Loading states
  loading: {
    notifications: false,
    preferences: false,
    markAsRead: false,
    markAllAsRead: false,
    delete: false,
    send: false,
    test: false
  },
  
  // Error states
  error: {
    notifications: null,
    preferences: null,
    markAsRead: null,
    markAllAsRead: null,
    delete: null,
    send: null,
    test: null
  },
  
  // UI state
  selectedNotifications: [],
  showNotificationPanel: false,
  showPreferencesModal: false,
  showComposeModal: false,
  
  // Real-time updates
  realTime: {
    connected: false,
    lastUpdate: null,
    pendingUpdates: []
  },
  
  // Notification templates
  templates: [],
  
  // Notification history
  history: {
    sent: [],
    failed: [],
    delivered: []
  },
  
  // Push notification support
  pushSupport: {
    supported: false,
    permission: 'default', // default, granted, denied
    subscription: null,
    vapidKey: null
  },
  
  // Notification statistics
  statistics: {
    totalSent: 0,
    totalRead: 0,
    totalUnread: 0,
    readRate: 0,
    averageReadTime: 0,
    byType: {},
    byCategory: {},
    byDay: [],
    byHour: []
  }
};

// Async thunks

// Get notifications
export const getNotifications = createAsyncThunk(
  'notifications/getNotifications',
  async (params, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.getNotifications(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notifications');
    }
  }
);

// Get unread count
export const getUnreadCount = createAsyncThunk(
  'notifications/getUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.getUnreadCount();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch unread count');
    }
  }
);

// Mark notification as read
export const markAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (notificationId, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.markAsRead(notificationId);
      return { notificationId, ...response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark notification as read');
    }
  }
);

// Mark all notifications as read
export const markAllAsRead = createAsyncThunk(
  'notifications/markAllAsRead',
  async (params, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.markAllAsRead(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark all notifications as read');
    }
  }
);

// Delete notification
export const deleteNotification = createAsyncThunk(
  'notifications/deleteNotification',
  async (notificationId, { rejectWithValue }) => {
    try {
      await notificationsAPI.deleteNotification(notificationId);
      return notificationId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete notification');
    }
  }
);

// Delete multiple notifications
export const deleteMultipleNotifications = createAsyncThunk(
  'notifications/deleteMultipleNotifications',
  async (notificationIds, { rejectWithValue }) => {
    try {
      await notificationsAPI.deleteMultipleNotifications(notificationIds);
      return notificationIds;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete notifications');
    }
  }
);

// Get notification preferences
export const getNotificationPreferences = createAsyncThunk(
  'notifications/getNotificationPreferences',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.getNotificationPreferences();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notification preferences');
    }
  }
);

// Update notification preferences
export const updateNotificationPreferences = createAsyncThunk(
  'notifications/updateNotificationPreferences',
  async (preferences, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.updateNotificationPreferences(preferences);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update notification preferences');
    }
  }
);

// Send notification
export const sendNotification = createAsyncThunk(
  'notifications/sendNotification',
  async (notificationData, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.sendNotification(notificationData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send notification');
    }
  }
);

// Test notification
export const testNotification = createAsyncThunk(
  'notifications/testNotification',
  async ({ type, channel }, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.testNotification(type, channel);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send test notification');
    }
  }
);

// Get notification templates
export const getNotificationTemplates = createAsyncThunk(
  'notifications/getNotificationTemplates',
  async (params, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.getNotificationTemplates(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notification templates');
    }
  }
);

// Get notification statistics
export const getNotificationStatistics = createAsyncThunk(
  'notifications/getNotificationStatistics',
  async (params, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.getNotificationStatistics(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notification statistics');
    }
  }
);

// Subscribe to push notifications
export const subscribeToPushNotifications = createAsyncThunk(
  'notifications/subscribeToPushNotifications',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.subscribeToPushNotifications();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to subscribe to push notifications');
    }
  }
);

// Unsubscribe from push notifications
export const unsubscribeFromPushNotifications = createAsyncThunk(
  'notifications/unsubscribeFromPushNotifications',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.unsubscribeFromPushNotifications();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to unsubscribe from push notifications');
    }
  }
);

// Create notifications slice
const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    // Clear errors
    clearError: (state, action) => {
      const { errorType } = action.payload;
      if (errorType) {
        state.error[errorType] = null;
      } else {
        Object.keys(state.error).forEach(key => {
          state.error[key] = null;
        });
      }
    },
    
    // Clear all notifications state
    clearNotificationsState: (state) => {
      return { ...initialState };
    },
    
    // Update filters
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    
    // Reset filters
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    
    // Update pagination
    updatePagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    
    // Set selected notifications
    setSelectedNotifications: (state, action) => {
      state.selectedNotifications = action.payload;
    },
    
    // Toggle notification selection
    toggleNotificationSelection: (state, action) => {
      const notificationId = action.payload;
      const index = state.selectedNotifications.indexOf(notificationId);
      if (index > -1) {
        state.selectedNotifications.splice(index, 1);
      } else {
        state.selectedNotifications.push(notificationId);
      }
    },
    
    // Clear selected notifications
    clearSelectedNotifications: (state) => {
      state.selectedNotifications = [];
    },
    
    // Toggle notification panel
    toggleNotificationPanel: (state, action) => {
      state.showNotificationPanel = action.payload ?? !state.showNotificationPanel;
    },
    
    // Toggle preferences modal
    togglePreferencesModal: (state, action) => {
      state.showPreferencesModal = action.payload ?? !state.showPreferencesModal;
    },
    
    // Toggle compose modal
    toggleComposeModal: (state, action) => {
      state.showComposeModal = action.payload ?? !state.showComposeModal;
    },
    
    // Add new notification (real-time)
    addNotification: (state, action) => {
      const notification = action.payload;
      state.notifications.unshift(notification);
      if (!notification.read) {
        state.unreadCount += 1;
      }
      state.realTime.lastUpdate = new Date().toISOString();
    },
    
    // Update notification (real-time)
    updateNotification: (state, action) => {
      const { notificationId, updates } = action.payload;
      const index = state.notifications.findIndex(n => n.id === notificationId);
      if (index !== -1) {
        const wasUnread = !state.notifications[index].read;
        state.notifications[index] = { ...state.notifications[index], ...updates };
        
        // Update unread count if read status changed
        if (wasUnread && updates.read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        } else if (!wasUnread && updates.read === false) {
          state.unreadCount += 1;
        }
      }
      state.realTime.lastUpdate = new Date().toISOString();
    },
    
    // Remove notification (real-time)
    removeNotification: (state, action) => {
      const notificationId = action.payload;
      const index = state.notifications.findIndex(n => n.id === notificationId);
      if (index !== -1) {
        const notification = state.notifications[index];
        if (!notification.read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.notifications.splice(index, 1);
        state.selectedNotifications = state.selectedNotifications.filter(id => id !== notificationId);
      }
      state.realTime.lastUpdate = new Date().toISOString();
    },
    
    // Update unread count
    updateUnreadCount: (state, action) => {
      state.unreadCount = action.payload;
    },
    
    // Set real-time connection status
    setRealTimeConnection: (state, action) => {
      state.realTime.connected = action.payload;
      if (action.payload) {
        state.realTime.lastUpdate = new Date().toISOString();
      }
    },
    
    // Add pending real-time update
    addPendingUpdate: (state, action) => {
      state.realTime.pendingUpdates.push(action.payload);
    },
    
    // Process pending updates
    processPendingUpdates: (state) => {
      state.realTime.pendingUpdates.forEach(update => {
        switch (update.type) {
          case 'add':
            state.notifications.unshift(update.notification);
            if (!update.notification.read) {
              state.unreadCount += 1;
            }
            break;
          case 'update':
            const index = state.notifications.findIndex(n => n.id === update.notificationId);
            if (index !== -1) {
              const wasUnread = !state.notifications[index].read;
              state.notifications[index] = { ...state.notifications[index], ...update.updates };
              if (wasUnread && update.updates.read) {
                state.unreadCount = Math.max(0, state.unreadCount - 1);
              }
            }
            break;
          case 'remove':
            const removeIndex = state.notifications.findIndex(n => n.id === update.notificationId);
            if (removeIndex !== -1) {
              const notification = state.notifications[removeIndex];
              if (!notification.read) {
                state.unreadCount = Math.max(0, state.unreadCount - 1);
              }
              state.notifications.splice(removeIndex, 1);
            }
            break;
        }
      });
      state.realTime.pendingUpdates = [];
      state.realTime.lastUpdate = new Date().toISOString();
    },
    
    // Clear pending updates
    clearPendingUpdates: (state) => {
      state.realTime.pendingUpdates = [];
    },
    
    // Update push notification support
    updatePushSupport: (state, action) => {
      state.pushSupport = { ...state.pushSupport, ...action.payload };
    },
    
    // Set loading state
    setLoading: (state, action) => {
      const { type, loading } = action.payload;
      state.loading[type] = loading;
    }
  },
  
  extraReducers: (builder) => {
    // Get notifications
    builder
      .addCase(getNotifications.pending, (state) => {
        state.loading.notifications = true;
        state.error.notifications = null;
      })
      .addCase(getNotifications.fulfilled, (state, action) => {
        state.loading.notifications = false;
        state.notifications = action.payload.notifications;
        state.pagination = action.payload.pagination;
        state.unreadCount = action.payload.unreadCount || 0;
      })
      .addCase(getNotifications.rejected, (state, action) => {
        state.loading.notifications = false;
        state.error.notifications = action.payload;
      })
      
      // Get unread count
      .addCase(getUnreadCount.pending, (state) => {
        // Don't show loading for unread count
      })
      .addCase(getUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.count;
      })
      .addCase(getUnreadCount.rejected, (state, action) => {
        // Silently fail for unread count
      })
      
      // Mark as read
      .addCase(markAsRead.pending, (state) => {
        state.loading.markAsRead = true;
        state.error.markAsRead = null;
      })
      .addCase(markAsRead.fulfilled, (state, action) => {
        state.loading.markAsRead = false;
        const { notificationId } = action.payload;
        const index = state.notifications.findIndex(n => n.id === notificationId);
        if (index !== -1 && !state.notifications[index].read) {
          state.notifications[index].read = true;
          state.notifications[index].readAt = new Date().toISOString();
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markAsRead.rejected, (state, action) => {
        state.loading.markAsRead = false;
        state.error.markAsRead = action.payload;
      })
      
      // Mark all as read
      .addCase(markAllAsRead.pending, (state) => {
        state.loading.markAllAsRead = true;
        state.error.markAllAsRead = null;
      })
      .addCase(markAllAsRead.fulfilled, (state, action) => {
        state.loading.markAllAsRead = false;
        const now = new Date().toISOString();
        state.notifications.forEach(notification => {
          if (!notification.read) {
            notification.read = true;
            notification.readAt = now;
          }
        });
        state.unreadCount = 0;
      })
      .addCase(markAllAsRead.rejected, (state, action) => {
        state.loading.markAllAsRead = false;
        state.error.markAllAsRead = action.payload;
      })
      
      // Delete notification
      .addCase(deleteNotification.pending, (state) => {
        state.loading.delete = true;
        state.error.delete = null;
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.loading.delete = false;
        const notificationId = action.payload;
        const index = state.notifications.findIndex(n => n.id === notificationId);
        if (index !== -1) {
          const notification = state.notifications[index];
          if (!notification.read) {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
          state.notifications.splice(index, 1);
          state.selectedNotifications = state.selectedNotifications.filter(id => id !== notificationId);
        }
      })
      .addCase(deleteNotification.rejected, (state, action) => {
        state.loading.delete = false;
        state.error.delete = action.payload;
      })
      
      // Delete multiple notifications
      .addCase(deleteMultipleNotifications.pending, (state) => {
        state.loading.delete = true;
        state.error.delete = null;
      })
      .addCase(deleteMultipleNotifications.fulfilled, (state, action) => {
        state.loading.delete = false;
        const notificationIds = action.payload;
        let unreadDeleted = 0;
        
        state.notifications = state.notifications.filter(notification => {
          if (notificationIds.includes(notification.id)) {
            if (!notification.read) {
              unreadDeleted++;
            }
            return false;
          }
          return true;
        });
        
        state.unreadCount = Math.max(0, state.unreadCount - unreadDeleted);
        state.selectedNotifications = [];
      })
      .addCase(deleteMultipleNotifications.rejected, (state, action) => {
        state.loading.delete = false;
        state.error.delete = action.payload;
      })
      
      // Get notification preferences
      .addCase(getNotificationPreferences.pending, (state) => {
        state.loading.preferences = true;
        state.error.preferences = null;
      })
      .addCase(getNotificationPreferences.fulfilled, (state, action) => {
        state.loading.preferences = false;
        state.preferences = { ...state.preferences, ...action.payload.preferences };
      })
      .addCase(getNotificationPreferences.rejected, (state, action) => {
        state.loading.preferences = false;
        state.error.preferences = action.payload;
      })
      
      // Update notification preferences
      .addCase(updateNotificationPreferences.pending, (state) => {
        state.loading.preferences = true;
        state.error.preferences = null;
      })
      .addCase(updateNotificationPreferences.fulfilled, (state, action) => {
        state.loading.preferences = false;
        state.preferences = { ...state.preferences, ...action.payload.preferences };
        state.showPreferencesModal = false;
      })
      .addCase(updateNotificationPreferences.rejected, (state, action) => {
        state.loading.preferences = false;
        state.error.preferences = action.payload;
      })
      
      // Send notification
      .addCase(sendNotification.pending, (state) => {
        state.loading.send = true;
        state.error.send = null;
      })
      .addCase(sendNotification.fulfilled, (state, action) => {
        state.loading.send = false;
        state.showComposeModal = false;
      })
      .addCase(sendNotification.rejected, (state, action) => {
        state.loading.send = false;
        state.error.send = action.payload;
      })
      
      // Test notification
      .addCase(testNotification.pending, (state) => {
        state.loading.test = true;
        state.error.test = null;
      })
      .addCase(testNotification.fulfilled, (state, action) => {
        state.loading.test = false;
      })
      .addCase(testNotification.rejected, (state, action) => {
        state.loading.test = false;
        state.error.test = action.payload;
      })
      
      // Get notification templates
      .addCase(getNotificationTemplates.pending, (state) => {
        // Don't show loading for templates
      })
      .addCase(getNotificationTemplates.fulfilled, (state, action) => {
        state.templates = action.payload.templates;
      })
      .addCase(getNotificationTemplates.rejected, (state, action) => {
        // Silently fail for templates
      })
      
      // Get notification statistics
      .addCase(getNotificationStatistics.pending, (state) => {
        // Don't show loading for statistics
      })
      .addCase(getNotificationStatistics.fulfilled, (state, action) => {
        state.statistics = { ...state.statistics, ...action.payload.statistics };
      })
      .addCase(getNotificationStatistics.rejected, (state, action) => {
        // Silently fail for statistics
      })
      
      // Subscribe to push notifications
      .addCase(subscribeToPushNotifications.pending, (state) => {
        state.loading.preferences = true;
      })
      .addCase(subscribeToPushNotifications.fulfilled, (state, action) => {
        state.loading.preferences = false;
        state.pushSupport.permission = 'granted';
        state.pushSupport.subscription = action.payload.subscription;
        state.preferences.push.enabled = true;
      })
      .addCase(subscribeToPushNotifications.rejected, (state, action) => {
        state.loading.preferences = false;
        state.pushSupport.permission = 'denied';
        state.error.preferences = action.payload;
      })
      
      // Unsubscribe from push notifications
      .addCase(unsubscribeFromPushNotifications.pending, (state) => {
        state.loading.preferences = true;
      })
      .addCase(unsubscribeFromPushNotifications.fulfilled, (state, action) => {
        state.loading.preferences = false;
        state.pushSupport.subscription = null;
        state.preferences.push.enabled = false;
      })
      .addCase(unsubscribeFromPushNotifications.rejected, (state, action) => {
        state.loading.preferences = false;
        state.error.preferences = action.payload;
      });
  }
});

// Export actions
export const {
  clearError,
  clearNotificationsState,
  updateFilters,
  resetFilters,
  updatePagination,
  setSelectedNotifications,
  toggleNotificationSelection,
  clearSelectedNotifications,
  toggleNotificationPanel,
  togglePreferencesModal,
  toggleComposeModal,
  addNotification,
  updateNotification,
  removeNotification,
  updateUnreadCount,
  setRealTimeConnection,
  addPendingUpdate,
  processPendingUpdates,
  clearPendingUpdates,
  updatePushSupport,
  setLoading
} = notificationsSlice.actions;

// Selectors
export const selectNotifications = (state) => state.notifications.notifications;
export const selectUnreadCount = (state) => state.notifications.unreadCount;
export const selectNotificationTypes = (state) => state.notifications.types;
export const selectNotificationCategories = (state) => state.notifications.categories;
export const selectNotificationPreferences = (state) => state.notifications.preferences;
export const selectNotificationsLoading = (state) => state.notifications.loading;
export const selectNotificationsError = (state) => state.notifications.error;
export const selectSelectedNotifications = (state) => state.notifications.selectedNotifications;
export const selectNotificationsFilters = (state) => state.notifications.filters;
export const selectNotificationsPagination = (state) => state.notifications.pagination;
export const selectNotificationTemplates = (state) => state.notifications.templates;
export const selectNotificationStatistics = (state) => state.notifications.statistics;
export const selectRealTimeStatus = (state) => state.notifications.realTime;
export const selectPushSupport = (state) => state.notifications.pushSupport;
export const selectNotificationModals = (state) => ({
  showNotificationPanel: state.notifications.showNotificationPanel,
  showPreferencesModal: state.notifications.showPreferencesModal,
  showComposeModal: state.notifications.showComposeModal
});

// Complex selectors
export const selectFilteredNotifications = (state) => {
  const { notifications, filters } = state.notifications;
  let filtered = [...notifications];
  
  if (filters.category !== 'all') {
    filtered = filtered.filter(notification => notification.category === filters.category);
  }
  
  if (filters.type !== 'all') {
    filtered = filtered.filter(notification => notification.type === filters.type);
  }
  
  if (filters.status !== 'all') {
    if (filters.status === 'read') {
      filtered = filtered.filter(notification => notification.read);
    } else if (filters.status === 'unread') {
      filtered = filtered.filter(notification => !notification.read);
    }
  }
  
  if (filters.priority !== 'all') {
    filtered = filtered.filter(notification => notification.priority === filters.priority);
  }
  
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(notification => 
      notification.title.toLowerCase().includes(searchLower) ||
      notification.message.toLowerCase().includes(searchLower)
    );
  }
  
  // Sort
  filtered.sort((a, b) => {
    const aValue = a[filters.sortBy];
    const bValue = b[filters.sortBy];
    
    if (filters.sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });
  
  return filtered;
};

export const selectUnreadNotifications = (state) => {
  return state.notifications.notifications.filter(notification => !notification.read);
};

export const selectRecentNotifications = (state) => {
  return state.notifications.notifications
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);
};

export const selectNotificationsByType = (state) => {
  const notifications = state.notifications.notifications;
  const types = state.notifications.types;
  
  return types.map(type => ({
    ...type,
    notifications: notifications.filter(notification => notification.type === type.id),
    count: notifications.filter(notification => notification.type === type.id).length,
    unreadCount: notifications.filter(notification => notification.type === type.id && !notification.read).length
  }));
};

export const selectHasUnreadNotifications = (state) => {
  return state.notifications.unreadCount > 0;
};

export const selectNotificationPermissions = (state) => {
  const { preferences, pushSupport } = state.notifications;
  return {
    email: preferences.email.enabled,
    push: preferences.push.enabled && pushSupport.permission === 'granted',
    inApp: preferences.inApp.enabled,
    sms: preferences.sms.enabled && preferences.sms.phoneNumber
  };
};

export default notificationsSlice.reducer;