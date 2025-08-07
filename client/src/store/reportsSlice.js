/**
 * Reports Redux Slice
 * Manages report-related state for the Facebook Link Share Platform
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as reportsAPI from '../services/reportsAPI';

// Initial state
const initialState = {
  // Reports data
  reports: [],
  currentReport: null,
  
  // Report templates
  templates: [],
  
  // Scheduled reports
  scheduledReports: [],
  
  // Report categories
  categories: [
    { id: 'performance', name: 'Performance Reports', icon: 'trending_up' },
    { id: 'analytics', name: 'Analytics Reports', icon: 'analytics' },
    { id: 'user', name: 'User Reports', icon: 'people' },
    { id: 'financial', name: 'Financial Reports', icon: 'account_balance' },
    { id: 'custom', name: 'Custom Reports', icon: 'build' }
  ],
  
  // Report types
  reportTypes: [
    { id: 'dashboard', name: 'Dashboard Summary', category: 'performance' },
    { id: 'link_performance', name: 'Link Performance', category: 'performance' },
    { id: 'share_analytics', name: 'Share Analytics', category: 'analytics' },
    { id: 'user_engagement', name: 'User Engagement', category: 'user' },
    { id: 'conversion_funnel', name: 'Conversion Funnel', category: 'analytics' },
    { id: 'revenue_analysis', name: 'Revenue Analysis', category: 'financial' },
    { id: 'subscription_metrics', name: 'Subscription Metrics', category: 'financial' },
    { id: 'platform_comparison', name: 'Platform Comparison', category: 'analytics' },
    { id: 'geographic_analysis', name: 'Geographic Analysis', category: 'analytics' },
    { id: 'device_analysis', name: 'Device Analysis', category: 'analytics' },
    { id: 'custom_query', name: 'Custom Query', category: 'custom' }
  ],
  
  // Export formats
  exportFormats: [
    { id: 'pdf', name: 'PDF', icon: 'picture_as_pdf', mimeType: 'application/pdf' },
    { id: 'excel', name: 'Excel', icon: 'table_chart', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    { id: 'csv', name: 'CSV', icon: 'description', mimeType: 'text/csv' },
    { id: 'json', name: 'JSON', icon: 'code', mimeType: 'application/json' }
  ],
  
  // Report generation status
  generation: {
    inProgress: [],
    completed: [],
    failed: []
  },
  
  // Filters
  filters: {
    category: 'all',
    type: 'all',
    status: 'all',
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
    itemsPerPage: 10
  },
  
  // Loading states
  loading: {
    reports: false,
    templates: false,
    scheduled: false,
    create: false,
    update: false,
    delete: false,
    generate: false,
    export: false,
    schedule: false
  },
  
  // Error states
  error: {
    reports: null,
    templates: null,
    scheduled: null,
    create: null,
    update: null,
    delete: null,
    generate: null,
    export: null,
    schedule: null
  },
  
  // UI state
  selectedReports: [],
  showCreateModal: false,
  showScheduleModal: false,
  showExportModal: false,
  showPreviewModal: false,
  
  // Report builder state
  builder: {
    currentStep: 1,
    totalSteps: 4,
    config: {
      name: '',
      description: '',
      type: '',
      category: '',
      metrics: [],
      dimensions: [],
      filters: {},
      dateRange: {
        type: 'relative',
        value: 'last_30_days',
        start: null,
        end: null
      },
      visualization: {
        charts: [],
        tables: [],
        layout: 'default'
      },
      schedule: {
        enabled: false,
        frequency: 'weekly',
        dayOfWeek: 1,
        dayOfMonth: 1,
        time: '09:00',
        timezone: 'UTC',
        recipients: []
      },
      format: {
        type: 'pdf',
        orientation: 'portrait',
        includeCharts: true,
        includeTables: true,
        includeRawData: false
      }
    },
    validation: {
      errors: {},
      isValid: false
    }
  }
};

// Async thunks

// Get reports
export const getReports = createAsyncThunk(
  'reports/getReports',
  async (params, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.getReports(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reports');
    }
  }
);

// Get report by ID
export const getReportById = createAsyncThunk(
  'reports/getReportById',
  async (reportId, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.getReportById(reportId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch report');
    }
  }
);

// Create report
export const createReport = createAsyncThunk(
  'reports/createReport',
  async (reportData, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.createReport(reportData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create report');
    }
  }
);

// Update report
export const updateReport = createAsyncThunk(
  'reports/updateReport',
  async ({ reportId, updateData }, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.updateReport(reportId, updateData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update report');
    }
  }
);

// Delete report
export const deleteReport = createAsyncThunk(
  'reports/deleteReport',
  async (reportId, { rejectWithValue }) => {
    try {
      await reportsAPI.deleteReport(reportId);
      return reportId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete report');
    }
  }
);

// Generate report
export const generateReport = createAsyncThunk(
  'reports/generateReport',
  async ({ reportId, params }, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.generateReport(reportId, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate report');
    }
  }
);

// Export report
export const exportReport = createAsyncThunk(
  'reports/exportReport',
  async ({ reportId, format, params }, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.exportReport(reportId, format, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to export report');
    }
  }
);

// Get report templates
export const getReportTemplates = createAsyncThunk(
  'reports/getReportTemplates',
  async (params, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.getReportTemplates(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch report templates');
    }
  }
);

// Create report template
export const createReportTemplate = createAsyncThunk(
  'reports/createReportTemplate',
  async (templateData, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.createReportTemplate(templateData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create report template');
    }
  }
);

// Get scheduled reports
export const getScheduledReports = createAsyncThunk(
  'reports/getScheduledReports',
  async (params, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.getScheduledReports(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch scheduled reports');
    }
  }
);

// Schedule report
export const scheduleReport = createAsyncThunk(
  'reports/scheduleReport',
  async ({ reportId, scheduleData }, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.scheduleReport(reportId, scheduleData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to schedule report');
    }
  }
);

// Cancel scheduled report
export const cancelScheduledReport = createAsyncThunk(
  'reports/cancelScheduledReport',
  async (scheduleId, { rejectWithValue }) => {
    try {
      await reportsAPI.cancelScheduledReport(scheduleId);
      return scheduleId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel scheduled report');
    }
  }
);

// Duplicate report
export const duplicateReport = createAsyncThunk(
  'reports/duplicateReport',
  async ({ reportId, modifications }, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.duplicateReport(reportId, modifications);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to duplicate report');
    }
  }
);

// Create reports slice
const reportsSlice = createSlice({
  name: 'reports',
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
    
    // Clear all reports state
    clearReportsState: (state) => {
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
    
    // Set selected reports
    setSelectedReports: (state, action) => {
      state.selectedReports = action.payload;
    },
    
    // Toggle report selection
    toggleReportSelection: (state, action) => {
      const reportId = action.payload;
      const index = state.selectedReports.indexOf(reportId);
      if (index > -1) {
        state.selectedReports.splice(index, 1);
      } else {
        state.selectedReports.push(reportId);
      }
    },
    
    // Clear selected reports
    clearSelectedReports: (state) => {
      state.selectedReports = [];
    },
    
    // Toggle modals
    toggleCreateModal: (state, action) => {
      state.showCreateModal = action.payload ?? !state.showCreateModal;
    },
    
    toggleScheduleModal: (state, action) => {
      state.showScheduleModal = action.payload ?? !state.showScheduleModal;
    },
    
    toggleExportModal: (state, action) => {
      state.showExportModal = action.payload ?? !state.showExportModal;
    },
    
    togglePreviewModal: (state, action) => {
      state.showPreviewModal = action.payload ?? !state.showPreviewModal;
    },
    
    // Report builder actions
    setBuilderStep: (state, action) => {
      state.builder.currentStep = action.payload;
    },
    
    nextBuilderStep: (state) => {
      if (state.builder.currentStep < state.builder.totalSteps) {
        state.builder.currentStep += 1;
      }
    },
    
    previousBuilderStep: (state) => {
      if (state.builder.currentStep > 1) {
        state.builder.currentStep -= 1;
      }
    },
    
    updateBuilderConfig: (state, action) => {
      state.builder.config = { ...state.builder.config, ...action.payload };
    },
    
    resetBuilderConfig: (state) => {
      state.builder.config = initialState.builder.config;
      state.builder.currentStep = 1;
      state.builder.validation = initialState.builder.validation;
    },
    
    setBuilderValidation: (state, action) => {
      state.builder.validation = { ...state.builder.validation, ...action.payload };
    },
    
    // Set loading state
    setLoading: (state, action) => {
      const { type, loading } = action.payload;
      state.loading[type] = loading;
    },
    
    // Update generation status
    updateGenerationStatus: (state, action) => {
      const { reportId, status, progress } = action.payload;
      
      // Remove from other status arrays
      state.generation.inProgress = state.generation.inProgress.filter(item => item.reportId !== reportId);
      state.generation.completed = state.generation.completed.filter(item => item.reportId !== reportId);
      state.generation.failed = state.generation.failed.filter(item => item.reportId !== reportId);
      
      // Add to appropriate status array
      const statusItem = { reportId, progress, timestamp: new Date().toISOString() };
      
      switch (status) {
        case 'in_progress':
          state.generation.inProgress.push(statusItem);
          break;
        case 'completed':
          state.generation.completed.push(statusItem);
          break;
        case 'failed':
          state.generation.failed.push(statusItem);
          break;
      }
    },
    
    // Clear generation status
    clearGenerationStatus: (state, action) => {
      const reportId = action.payload;
      state.generation.inProgress = state.generation.inProgress.filter(item => item.reportId !== reportId);
      state.generation.completed = state.generation.completed.filter(item => item.reportId !== reportId);
      state.generation.failed = state.generation.failed.filter(item => item.reportId !== reportId);
    },
    
    // Set current report
    setCurrentReport: (state, action) => {
      state.currentReport = action.payload;
    }
  },
  
  extraReducers: (builder) => {
    // Get reports
    builder
      .addCase(getReports.pending, (state) => {
        state.loading.reports = true;
        state.error.reports = null;
      })
      .addCase(getReports.fulfilled, (state, action) => {
        state.loading.reports = false;
        state.reports = action.payload.reports;
        state.pagination = action.payload.pagination;
      })
      .addCase(getReports.rejected, (state, action) => {
        state.loading.reports = false;
        state.error.reports = action.payload;
      })
      
      // Get report by ID
      .addCase(getReportById.pending, (state) => {
        state.loading.reports = true;
        state.error.reports = null;
      })
      .addCase(getReportById.fulfilled, (state, action) => {
        state.loading.reports = false;
        state.currentReport = action.payload.report;
      })
      .addCase(getReportById.rejected, (state, action) => {
        state.loading.reports = false;
        state.error.reports = action.payload;
      })
      
      // Create report
      .addCase(createReport.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createReport.fulfilled, (state, action) => {
        state.loading.create = false;
        state.reports.unshift(action.payload.report);
        state.showCreateModal = false;
        state.builder = initialState.builder;
      })
      .addCase(createReport.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = action.payload;
      })
      
      // Update report
      .addCase(updateReport.pending, (state) => {
        state.loading.update = true;
        state.error.update = null;
      })
      .addCase(updateReport.fulfilled, (state, action) => {
        state.loading.update = false;
        const index = state.reports.findIndex(report => report.id === action.payload.report.id);
        if (index !== -1) {
          state.reports[index] = action.payload.report;
        }
        if (state.currentReport?.id === action.payload.report.id) {
          state.currentReport = action.payload.report;
        }
      })
      .addCase(updateReport.rejected, (state, action) => {
        state.loading.update = false;
        state.error.update = action.payload;
      })
      
      // Delete report
      .addCase(deleteReport.pending, (state) => {
        state.loading.delete = true;
        state.error.delete = null;
      })
      .addCase(deleteReport.fulfilled, (state, action) => {
        state.loading.delete = false;
        state.reports = state.reports.filter(report => report.id !== action.payload);
        state.selectedReports = state.selectedReports.filter(id => id !== action.payload);
        if (state.currentReport?.id === action.payload) {
          state.currentReport = null;
        }
      })
      .addCase(deleteReport.rejected, (state, action) => {
        state.loading.delete = false;
        state.error.delete = action.payload;
      })
      
      // Generate report
      .addCase(generateReport.pending, (state, action) => {
        state.loading.generate = true;
        state.error.generate = null;
        // Add to in-progress generation
        const reportId = action.meta.arg.reportId;
        state.generation.inProgress.push({
          reportId,
          progress: 0,
          timestamp: new Date().toISOString()
        });
      })
      .addCase(generateReport.fulfilled, (state, action) => {
        state.loading.generate = false;
        const reportId = action.meta.arg.reportId;
        // Move to completed
        state.generation.inProgress = state.generation.inProgress.filter(item => item.reportId !== reportId);
        state.generation.completed.push({
          reportId,
          progress: 100,
          timestamp: new Date().toISOString(),
          result: action.payload
        });
      })
      .addCase(generateReport.rejected, (state, action) => {
        state.loading.generate = false;
        state.error.generate = action.payload;
        const reportId = action.meta.arg.reportId;
        // Move to failed
        state.generation.inProgress = state.generation.inProgress.filter(item => item.reportId !== reportId);
        state.generation.failed.push({
          reportId,
          progress: 0,
          timestamp: new Date().toISOString(),
          error: action.payload
        });
      })
      
      // Export report
      .addCase(exportReport.pending, (state) => {
        state.loading.export = true;
        state.error.export = null;
      })
      .addCase(exportReport.fulfilled, (state) => {
        state.loading.export = false;
        state.showExportModal = false;
      })
      .addCase(exportReport.rejected, (state, action) => {
        state.loading.export = false;
        state.error.export = action.payload;
      })
      
      // Get report templates
      .addCase(getReportTemplates.pending, (state) => {
        state.loading.templates = true;
        state.error.templates = null;
      })
      .addCase(getReportTemplates.fulfilled, (state, action) => {
        state.loading.templates = false;
        state.templates = action.payload.templates;
      })
      .addCase(getReportTemplates.rejected, (state, action) => {
        state.loading.templates = false;
        state.error.templates = action.payload;
      })
      
      // Create report template
      .addCase(createReportTemplate.pending, (state) => {
        state.loading.templates = true;
        state.error.templates = null;
      })
      .addCase(createReportTemplate.fulfilled, (state, action) => {
        state.loading.templates = false;
        state.templates.unshift(action.payload.template);
      })
      .addCase(createReportTemplate.rejected, (state, action) => {
        state.loading.templates = false;
        state.error.templates = action.payload;
      })
      
      // Get scheduled reports
      .addCase(getScheduledReports.pending, (state) => {
        state.loading.scheduled = true;
        state.error.scheduled = null;
      })
      .addCase(getScheduledReports.fulfilled, (state, action) => {
        state.loading.scheduled = false;
        state.scheduledReports = action.payload.scheduledReports;
      })
      .addCase(getScheduledReports.rejected, (state, action) => {
        state.loading.scheduled = false;
        state.error.scheduled = action.payload;
      })
      
      // Schedule report
      .addCase(scheduleReport.pending, (state) => {
        state.loading.schedule = true;
        state.error.schedule = null;
      })
      .addCase(scheduleReport.fulfilled, (state, action) => {
        state.loading.schedule = false;
        state.scheduledReports.unshift(action.payload.scheduledReport);
        state.showScheduleModal = false;
      })
      .addCase(scheduleReport.rejected, (state, action) => {
        state.loading.schedule = false;
        state.error.schedule = action.payload;
      })
      
      // Cancel scheduled report
      .addCase(cancelScheduledReport.pending, (state) => {
        state.loading.scheduled = true;
        state.error.scheduled = null;
      })
      .addCase(cancelScheduledReport.fulfilled, (state, action) => {
        state.loading.scheduled = false;
        state.scheduledReports = state.scheduledReports.filter(report => report.id !== action.payload);
      })
      .addCase(cancelScheduledReport.rejected, (state, action) => {
        state.loading.scheduled = false;
        state.error.scheduled = action.payload;
      })
      
      // Duplicate report
      .addCase(duplicateReport.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(duplicateReport.fulfilled, (state, action) => {
        state.loading.create = false;
        state.reports.unshift(action.payload.report);
      })
      .addCase(duplicateReport.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = action.payload;
      });
  }
});

// Export actions
export const {
  clearError,
  clearReportsState,
  updateFilters,
  resetFilters,
  updatePagination,
  setSelectedReports,
  toggleReportSelection,
  clearSelectedReports,
  toggleCreateModal,
  toggleScheduleModal,
  toggleExportModal,
  togglePreviewModal,
  setBuilderStep,
  nextBuilderStep,
  previousBuilderStep,
  updateBuilderConfig,
  resetBuilderConfig,
  setBuilderValidation,
  setLoading,
  updateGenerationStatus,
  clearGenerationStatus,
  setCurrentReport
} = reportsSlice.actions;

// Selectors
export const selectReports = (state) => state.reports.reports;
export const selectCurrentReport = (state) => state.reports.currentReport;
export const selectReportTemplates = (state) => state.reports.templates;
export const selectScheduledReports = (state) => state.reports.scheduledReports;
export const selectReportCategories = (state) => state.reports.categories;
export const selectReportTypes = (state) => state.reports.reportTypes;
export const selectExportFormats = (state) => state.reports.exportFormats;
export const selectReportsLoading = (state) => state.reports.loading;
export const selectReportsError = (state) => state.reports.error;
export const selectSelectedReports = (state) => state.reports.selectedReports;
export const selectReportsFilters = (state) => state.reports.filters;
export const selectReportsPagination = (state) => state.reports.pagination;
export const selectReportBuilder = (state) => state.reports.builder;
export const selectGenerationStatus = (state) => state.reports.generation;
export const selectReportModals = (state) => ({
  showCreateModal: state.reports.showCreateModal,
  showScheduleModal: state.reports.showScheduleModal,
  showExportModal: state.reports.showExportModal,
  showPreviewModal: state.reports.showPreviewModal
});

// Complex selectors
export const selectFilteredReports = (state) => {
  const { reports, filters } = state.reports;
  let filtered = [...reports];
  
  if (filters.category !== 'all') {
    filtered = filtered.filter(report => report.category === filters.category);
  }
  
  if (filters.type !== 'all') {
    filtered = filtered.filter(report => report.type === filters.type);
  }
  
  if (filters.status !== 'all') {
    filtered = filtered.filter(report => report.status === filters.status);
  }
  
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(report => 
      report.name.toLowerCase().includes(searchLower) ||
      report.description?.toLowerCase().includes(searchLower)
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

export const selectReportsByCategory = (state) => {
  const reports = state.reports.reports;
  const categories = state.reports.categories;
  
  return categories.map(category => ({
    ...category,
    reports: reports.filter(report => report.category === category.id),
    count: reports.filter(report => report.category === category.id).length
  }));
};

export const selectRecentReports = (state) => {
  return state.reports.reports
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);
};

export const selectIsBuilderValid = (state) => {
  const { config, validation } = state.reports.builder;
  return config.name && config.type && config.metrics.length > 0 && validation.isValid;
};

export const selectActiveGenerations = (state) => {
  return state.reports.generation.inProgress.length;
};

export default reportsSlice.reducer;