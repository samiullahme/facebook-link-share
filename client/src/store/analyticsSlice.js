/**
 * Analytics Redux Slice
 * Manages analytics-related state for the Facebook Link Share Platform
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as analyticsAPI from '../services/analyticsAPI';

// Initial state
const initialState = {
  // Dashboard analytics
  dashboard: {
    overview: {
      totalLinks: 0,
      totalShares: 0,
      totalClicks: 0,
      totalUsers: 0,
      conversionRate: 0,
      averageClicksPerShare: 0,
      topPerformingLinks: [],
      recentActivity: []
    },
    charts: {
      clicksOverTime: [],
      sharesOverTime: [],
      platformDistribution: [],
      deviceDistribution: [],
      geographicDistribution: [],
      conversionFunnel: []
    },
    metrics: {
      dailyActiveUsers: 0,
      monthlyActiveUsers: 0,
      retentionRate: 0,
      bounceRate: 0,
      averageSessionDuration: 0,
      pageViews: 0
    }
  },
  
  // Link analytics
  linkAnalytics: {
    data: [],
    currentLink: null,
    performance: {
      clicks: 0,
      shares: 0,
      conversionRate: 0,
      clickThroughRate: 0,
      engagement: 0,
      reach: 0
    },
    timeline: [],
    demographics: {
      ageGroups: [],
      genders: [],
      locations: [],
      interests: []
    },
    devices: {
      desktop: 0,
      mobile: 0,
      tablet: 0
    },
    platforms: [],
    referrers: [],
    heatmap: []
  },
  
  // Share analytics
  shareAnalytics: {
    data: [],
    currentShare: null,
    performance: {
      impressions: 0,
      clicks: 0,
      shares: 0,
      saves: 0,
      comments: 0,
      likes: 0,
      engagementRate: 0
    },
    timeline: [],
    platforms: [],
    audience: {
      reach: 0,
      frequency: 0,
      demographics: []
    }
  },
  
  // User analytics
  userAnalytics: {
    data: [],
    behavior: {
      sessionDuration: 0,
      pageViews: 0,
      bounceRate: 0,
      returnVisitorRate: 0
    },
    acquisition: {
      sources: [],
      campaigns: [],
      channels: []
    },
    retention: {
      cohorts: [],
      churnRate: 0,
      lifetimeValue: 0
    },
    engagement: {
      activeUsers: 0,
      sessionsPerUser: 0,
      actionsPerSession: 0
    }
  },
  
  // Platform analytics
  platformAnalytics: {
    facebook: {
      reach: 0,
      engagement: 0,
      clicks: 0,
      shares: 0,
      demographics: []
    },
    twitter: {
      impressions: 0,
      engagement: 0,
      clicks: 0,
      retweets: 0,
      demographics: []
    },
    linkedin: {
      impressions: 0,
      engagement: 0,
      clicks: 0,
      shares: 0,
      demographics: []
    },
    instagram: {
      reach: 0,
      engagement: 0,
      clicks: 0,
      saves: 0,
      demographics: []
    },
    other: []
  },
  
  // Real-time analytics
  realTime: {
    activeUsers: 0,
    currentSessions: 0,
    pageViews: 0,
    events: [],
    topPages: [],
    topReferrers: [],
    recentClicks: [],
    liveMap: []
  },
  
  // Custom reports
  reports: {
    saved: [],
    scheduled: [],
    templates: [],
    current: null
  },
  
  // Filters and settings
  filters: {
    dateRange: {
      start: null,
      end: null,
      preset: 'last_7_days'
    },
    platforms: [],
    categories: [],
    status: 'all',
    metrics: [],
    groupBy: 'day',
    timezone: 'UTC'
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
    dashboard: false,
    linkAnalytics: false,
    shareAnalytics: false,
    userAnalytics: false,
    platformAnalytics: false,
    realTime: false,
    reports: false,
    export: false
  },
  
  // Error states
  error: {
    dashboard: null,
    linkAnalytics: null,
    shareAnalytics: null,
    userAnalytics: null,
    platformAnalytics: null,
    realTime: null,
    reports: null,
    export: null
  },
  
  // UI state
  selectedMetrics: ['clicks', 'shares', 'conversions'],
  chartType: 'line',
  comparisonMode: false,
  comparisonPeriod: null,
  autoRefresh: false,
  refreshInterval: 30000 // 30 seconds
};

// Async thunks

// Get dashboard analytics
export const getDashboardAnalytics = createAsyncThunk(
  'analytics/getDashboardAnalytics',
  async (params, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getDashboardAnalytics(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard analytics');
    }
  }
);

// Get link analytics
export const getLinkAnalytics = createAsyncThunk(
  'analytics/getLinkAnalytics',
  async ({ linkId, params }, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getLinkAnalytics(linkId, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch link analytics');
    }
  }
);

// Get share analytics
export const getShareAnalytics = createAsyncThunk(
  'analytics/getShareAnalytics',
  async ({ shareId, params }, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getShareAnalytics(shareId, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch share analytics');
    }
  }
);

// Get user analytics
export const getUserAnalytics = createAsyncThunk(
  'analytics/getUserAnalytics',
  async (params, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getUserAnalytics(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user analytics');
    }
  }
);

// Get platform analytics
export const getPlatformAnalytics = createAsyncThunk(
  'analytics/getPlatformAnalytics',
  async ({ platform, params }, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getPlatformAnalytics(platform, params);
      return { platform, data: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch platform analytics');
    }
  }
);

// Get real-time analytics
export const getRealTimeAnalytics = createAsyncThunk(
  'analytics/getRealTimeAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getRealTimeAnalytics();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch real-time analytics');
    }
  }
);

// Get analytics reports
export const getAnalyticsReports = createAsyncThunk(
  'analytics/getAnalyticsReports',
  async (params, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getAnalyticsReports(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch analytics reports');
    }
  }
);

// Create analytics report
export const createAnalyticsReport = createAsyncThunk(
  'analytics/createAnalyticsReport',
  async (reportData, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.createAnalyticsReport(reportData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create analytics report');
    }
  }
);

// Update analytics report
export const updateAnalyticsReport = createAsyncThunk(
  'analytics/updateAnalyticsReport',
  async ({ reportId, updateData }, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.updateAnalyticsReport(reportId, updateData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update analytics report');
    }
  }
);

// Delete analytics report
export const deleteAnalyticsReport = createAsyncThunk(
  'analytics/deleteAnalyticsReport',
  async (reportId, { rejectWithValue }) => {
    try {
      await analyticsAPI.deleteAnalyticsReport(reportId);
      return reportId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete analytics report');
    }
  }
);

// Export analytics data
export const exportAnalyticsData = createAsyncThunk(
  'analytics/exportAnalyticsData',
  async (params, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.exportAnalyticsData(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to export analytics data');
    }
  }
);

// Track event
export const trackEvent = createAsyncThunk(
  'analytics/trackEvent',
  async (eventData, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.trackEvent(eventData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to track event');
    }
  }
);

// Create analytics slice
const analyticsSlice = createSlice({
  name: 'analytics',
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
    
    // Clear all analytics state
    clearAnalyticsState: (state) => {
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
    
    // Set selected metrics
    setSelectedMetrics: (state, action) => {
      state.selectedMetrics = action.payload;
    },
    
    // Set chart type
    setChartType: (state, action) => {
      state.chartType = action.payload;
    },
    
    // Toggle comparison mode
    toggleComparisonMode: (state, action) => {
      state.comparisonMode = action.payload ?? !state.comparisonMode;
      if (!state.comparisonMode) {
        state.comparisonPeriod = null;
      }
    },
    
    // Set comparison period
    setComparisonPeriod: (state, action) => {
      state.comparisonPeriod = action.payload;
    },
    
    // Toggle auto refresh
    toggleAutoRefresh: (state, action) => {
      state.autoRefresh = action.payload ?? !state.autoRefresh;
    },
    
    // Set refresh interval
    setRefreshInterval: (state, action) => {
      state.refreshInterval = action.payload;
    },
    
    // Set loading state
    setLoading: (state, action) => {
      const { type, loading } = action.payload;
      state.loading[type] = loading;
    },
    
    // Update real-time data
    updateRealTimeData: (state, action) => {
      state.realTime = { ...state.realTime, ...action.payload };
    },
    
    // Add real-time event
    addRealTimeEvent: (state, action) => {
      state.realTime.events.unshift(action.payload);
      // Keep only last 100 events
      if (state.realTime.events.length > 100) {
        state.realTime.events = state.realTime.events.slice(0, 100);
      }
    },
    
    // Update current link analytics
    setCurrentLinkAnalytics: (state, action) => {
      state.linkAnalytics.currentLink = action.payload;
    },
    
    // Update current share analytics
    setCurrentShareAnalytics: (state, action) => {
      state.shareAnalytics.currentShare = action.payload;
    },
    
    // Set current report
    setCurrentReport: (state, action) => {
      state.reports.current = action.payload;
    }
  },
  
  extraReducers: (builder) => {
    // Get dashboard analytics
    builder
      .addCase(getDashboardAnalytics.pending, (state) => {
        state.loading.dashboard = true;
        state.error.dashboard = null;
      })
      .addCase(getDashboardAnalytics.fulfilled, (state, action) => {
        state.loading.dashboard = false;
        state.dashboard = { ...state.dashboard, ...action.payload };
      })
      .addCase(getDashboardAnalytics.rejected, (state, action) => {
        state.loading.dashboard = false;
        state.error.dashboard = action.payload;
      })
      
      // Get link analytics
      .addCase(getLinkAnalytics.pending, (state) => {
        state.loading.linkAnalytics = true;
        state.error.linkAnalytics = null;
      })
      .addCase(getLinkAnalytics.fulfilled, (state, action) => {
        state.loading.linkAnalytics = false;
        state.linkAnalytics = { ...state.linkAnalytics, ...action.payload };
      })
      .addCase(getLinkAnalytics.rejected, (state, action) => {
        state.loading.linkAnalytics = false;
        state.error.linkAnalytics = action.payload;
      })
      
      // Get share analytics
      .addCase(getShareAnalytics.pending, (state) => {
        state.loading.shareAnalytics = true;
        state.error.shareAnalytics = null;
      })
      .addCase(getShareAnalytics.fulfilled, (state, action) => {
        state.loading.shareAnalytics = false;
        state.shareAnalytics = { ...state.shareAnalytics, ...action.payload };
      })
      .addCase(getShareAnalytics.rejected, (state, action) => {
        state.loading.shareAnalytics = false;
        state.error.shareAnalytics = action.payload;
      })
      
      // Get user analytics
      .addCase(getUserAnalytics.pending, (state) => {
        state.loading.userAnalytics = true;
        state.error.userAnalytics = null;
      })
      .addCase(getUserAnalytics.fulfilled, (state, action) => {
        state.loading.userAnalytics = false;
        state.userAnalytics = { ...state.userAnalytics, ...action.payload };
      })
      .addCase(getUserAnalytics.rejected, (state, action) => {
        state.loading.userAnalytics = false;
        state.error.userAnalytics = action.payload;
      })
      
      // Get platform analytics
      .addCase(getPlatformAnalytics.pending, (state) => {
        state.loading.platformAnalytics = true;
        state.error.platformAnalytics = null;
      })
      .addCase(getPlatformAnalytics.fulfilled, (state, action) => {
        state.loading.platformAnalytics = false;
        const { platform, data } = action.payload;
        state.platformAnalytics[platform] = { ...state.platformAnalytics[platform], ...data };
      })
      .addCase(getPlatformAnalytics.rejected, (state, action) => {
        state.loading.platformAnalytics = false;
        state.error.platformAnalytics = action.payload;
      })
      
      // Get real-time analytics
      .addCase(getRealTimeAnalytics.pending, (state) => {
        state.loading.realTime = true;
        state.error.realTime = null;
      })
      .addCase(getRealTimeAnalytics.fulfilled, (state, action) => {
        state.loading.realTime = false;
        state.realTime = { ...state.realTime, ...action.payload };
      })
      .addCase(getRealTimeAnalytics.rejected, (state, action) => {
        state.loading.realTime = false;
        state.error.realTime = action.payload;
      })
      
      // Get analytics reports
      .addCase(getAnalyticsReports.pending, (state) => {
        state.loading.reports = true;
        state.error.reports = null;
      })
      .addCase(getAnalyticsReports.fulfilled, (state, action) => {
        state.loading.reports = false;
        state.reports.saved = action.payload.reports;
        state.reports.templates = action.payload.templates || state.reports.templates;
        state.pagination = action.payload.pagination;
      })
      .addCase(getAnalyticsReports.rejected, (state, action) => {
        state.loading.reports = false;
        state.error.reports = action.payload;
      })
      
      // Create analytics report
      .addCase(createAnalyticsReport.pending, (state) => {
        state.loading.reports = true;
        state.error.reports = null;
      })
      .addCase(createAnalyticsReport.fulfilled, (state, action) => {
        state.loading.reports = false;
        state.reports.saved.unshift(action.payload.report);
      })
      .addCase(createAnalyticsReport.rejected, (state, action) => {
        state.loading.reports = false;
        state.error.reports = action.payload;
      })
      
      // Update analytics report
      .addCase(updateAnalyticsReport.pending, (state) => {
        state.loading.reports = true;
        state.error.reports = null;
      })
      .addCase(updateAnalyticsReport.fulfilled, (state, action) => {
        state.loading.reports = false;
        const index = state.reports.saved.findIndex(report => report.id === action.payload.report.id);
        if (index !== -1) {
          state.reports.saved[index] = action.payload.report;
        }
      })
      .addCase(updateAnalyticsReport.rejected, (state, action) => {
        state.loading.reports = false;
        state.error.reports = action.payload;
      })
      
      // Delete analytics report
      .addCase(deleteAnalyticsReport.pending, (state) => {
        state.loading.reports = true;
        state.error.reports = null;
      })
      .addCase(deleteAnalyticsReport.fulfilled, (state, action) => {
        state.loading.reports = false;
        state.reports.saved = state.reports.saved.filter(report => report.id !== action.payload);
      })
      .addCase(deleteAnalyticsReport.rejected, (state, action) => {
        state.loading.reports = false;
        state.error.reports = action.payload;
      })
      
      // Export analytics data
      .addCase(exportAnalyticsData.pending, (state) => {
        state.loading.export = true;
        state.error.export = null;
      })
      .addCase(exportAnalyticsData.fulfilled, (state) => {
        state.loading.export = false;
      })
      .addCase(exportAnalyticsData.rejected, (state, action) => {
        state.loading.export = false;
        state.error.export = action.payload;
      })
      
      // Track event
      .addCase(trackEvent.fulfilled, (state, action) => {
        // Optionally update real-time data when event is tracked
        if (action.payload.realTimeUpdate) {
          state.realTime = { ...state.realTime, ...action.payload.realTimeUpdate };
        }
      });
  }
});

// Export actions
export const {
  clearError,
  clearAnalyticsState,
  updateFilters,
  resetFilters,
  updatePagination,
  setSelectedMetrics,
  setChartType,
  toggleComparisonMode,
  setComparisonPeriod,
  toggleAutoRefresh,
  setRefreshInterval,
  setLoading,
  updateRealTimeData,
  addRealTimeEvent,
  setCurrentLinkAnalytics,
  setCurrentShareAnalytics,
  setCurrentReport
} = analyticsSlice.actions;

// Selectors
export const selectDashboardAnalytics = (state) => state.analytics.dashboard;
export const selectLinkAnalytics = (state) => state.analytics.linkAnalytics;
export const selectShareAnalytics = (state) => state.analytics.shareAnalytics;
export const selectUserAnalytics = (state) => state.analytics.userAnalytics;
export const selectPlatformAnalytics = (state) => state.analytics.platformAnalytics;
export const selectRealTimeAnalytics = (state) => state.analytics.realTime;
export const selectAnalyticsReports = (state) => state.analytics.reports;
export const selectAnalyticsFilters = (state) => state.analytics.filters;
export const selectAnalyticsLoading = (state) => state.analytics.loading;
export const selectAnalyticsError = (state) => state.analytics.error;
export const selectSelectedMetrics = (state) => state.analytics.selectedMetrics;
export const selectChartType = (state) => state.analytics.chartType;
export const selectComparisonMode = (state) => state.analytics.comparisonMode;
export const selectAutoRefresh = (state) => state.analytics.autoRefresh;
export const selectAnalyticsPagination = (state) => state.analytics.pagination;

// Complex selectors
export const selectTopPerformingLinks = (state) => {
  return state.analytics.dashboard.overview.topPerformingLinks || [];
};

export const selectTotalEngagement = (state) => {
  const { totalClicks, totalShares } = state.analytics.dashboard.overview;
  return totalClicks + totalShares;
};

export const selectPlatformPerformance = (state) => {
  const platforms = state.analytics.platformAnalytics;
  return Object.entries(platforms)
    .filter(([key]) => key !== 'other')
    .map(([platform, data]) => ({
      platform,
      engagement: data.engagement || 0,
      clicks: data.clicks || 0,
      reach: data.reach || data.impressions || 0
    }));
};

export const selectCurrentPeriodData = (state) => {
  const { dateRange } = state.analytics.filters;
  return {
    start: dateRange.start,
    end: dateRange.end,
    preset: dateRange.preset
  };
};

export const selectIsRealTimeActive = (state) => {
  return state.analytics.autoRefresh && state.analytics.refreshInterval > 0;
};

export default analyticsSlice.reducer;