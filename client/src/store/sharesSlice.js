import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as sharesAPI from '../services/sharesAPI';

// Initial state
const initialState = {
  shares: [],
  currentShare: null,
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  loading: false,
  error: null,
  filters: {
    status: 'all',
    platform: 'all',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    search: '',
    dateFrom: null,
    dateTo: null
  },
  statistics: {
    total: 0,
    pending: 0,
    verified: 0,
    rejected: 0,
    totalClicks: 0,
    totalRevenue: 0,
    conversionRate: 0
  },
  platforms: [],
  shareLoading: false,
  shareError: null,
  clickTracking: {
    loading: false,
    error: null
  }
};

// Async thunks
export const fetchShares = createAsyncThunk(
  'shares/fetchShares',
  async ({ page = 1, limit = 10, filters = {} }, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.getShares({ page, limit, ...filters });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch shares');
    }
  }
);

export const fetchShareById = createAsyncThunk(
  'shares/fetchShareById',
  async (shareId, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.getShareById(shareId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch share');
    }
  }
);

export const createShare = createAsyncThunk(
  'shares/createShare',
  async (shareData, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.createShare(shareData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create share');
    }
  }
);

export const updateShare = createAsyncThunk(
  'shares/updateShare',
  async ({ shareId, updateData }, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.updateShare(shareId, updateData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update share');
    }
  }
);

export const deleteShare = createAsyncThunk(
  'shares/deleteShare',
  async (shareId, { rejectWithValue }) => {
    try {
      await sharesAPI.deleteShare(shareId);
      return shareId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete share');
    }
  }
);

export const verifyShare = createAsyncThunk(
  'shares/verifyShare',
  async ({ shareId, verificationData }, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.verifyShare(shareId, verificationData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to verify share');
    }
  }
);

export const rejectShare = createAsyncThunk(
  'shares/rejectShare',
  async ({ shareId, rejectionData }, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.rejectShare(shareId, rejectionData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reject share');
    }
  }
);

export const fetchPendingShares = createAsyncThunk(
  'shares/fetchPendingShares',
  async ({ page = 1, limit = 10, filters = {} }, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.getPendingShares({ page, limit, ...filters });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch pending shares');
    }
  }
);

export const fetchShareStatistics = createAsyncThunk(
  'shares/fetchShareStatistics',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.getShareStatistics(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch share statistics');
    }
  }
);

export const trackClick = createAsyncThunk(
  'shares/trackClick',
  async ({ shareId, clickData }, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.trackClick(shareId, clickData);
      return { shareId, clickData: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to track click');
    }
  }
);

export const bulkVerifyShares = createAsyncThunk(
  'shares/bulkVerifyShares',
  async ({ shareIds, verificationData }, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.bulkVerifyShares(shareIds, verificationData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to bulk verify shares');
    }
  }
);

export const fetchShareAnalytics = createAsyncThunk(
  'shares/fetchShareAnalytics',
  async ({ shareId, params = {} }, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.getShareAnalytics(shareId, params);
      return { shareId, analytics: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch share analytics');
    }
  }
);

export const generateShareLink = createAsyncThunk(
  'shares/generateShareLink',
  async ({ linkId, platform, customParams = {} }, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.generateShareLink(linkId, platform, customParams);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate share link');
    }
  }
);

export const fetchPlatforms = createAsyncThunk(
  'shares/fetchPlatforms',
  async (_, { rejectWithValue }) => {
    try {
      const response = await sharesAPI.getPlatforms();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch platforms');
    }
  }
);

// Slice
const sharesSlice = createSlice({
  name: 'shares',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.shareError = null;
      state.clickTracking.error = null;
    },
    clearCurrentShare: (state) => {
      state.currentShare = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    updateShareInList: (state, action) => {
      const { shareId, updateData } = action.payload;
      const shareIndex = state.shares.findIndex(share => share.id === shareId);
      if (shareIndex !== -1) {
        state.shares[shareIndex] = { ...state.shares[shareIndex], ...updateData };
      }
    },
    removeShareFromList: (state, action) => {
      const shareId = action.payload;
      state.shares = state.shares.filter(share => share.id !== shareId);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    addShareToList: (state, action) => {
      const newShare = action.payload;
      state.shares.unshift(newShare);
      state.totalCount += 1;
    },
    clearShares: (state) => {
      state.shares = [];
      state.totalCount = 0;
      state.currentPage = 1;
      state.totalPages = 1;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setShareLoading: (state, action) => {
      state.shareLoading = action.payload;
    },
    incrementShareClicks: (state, action) => {
      const shareId = action.payload;
      const shareIndex = state.shares.findIndex(share => share.id === shareId);
      if (shareIndex !== -1) {
        state.shares[shareIndex].clickCount = (state.shares[shareIndex].clickCount || 0) + 1;
      }
      if (state.currentShare && state.currentShare.id === shareId) {
        state.currentShare.clickCount = (state.currentShare.clickCount || 0) + 1;
      }
    },
    updateShareAnalytics: (state, action) => {
      const { shareId, analytics } = action.payload;
      const shareIndex = state.shares.findIndex(share => share.id === shareId);
      if (shareIndex !== -1) {
        state.shares[shareIndex].analytics = analytics;
      }
      if (state.currentShare && state.currentShare.id === shareId) {
        state.currentShare.analytics = analytics;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch shares
      .addCase(fetchShares.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchShares.fulfilled, (state, action) => {
        state.loading = false;
        state.shares = action.payload.shares;
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchShares.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch share by ID
      .addCase(fetchShareById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchShareById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentShare = action.payload;
      })
      .addCase(fetchShareById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Create share
      .addCase(createShare.pending, (state) => {
        state.shareLoading = true;
        state.shareError = null;
      })
      .addCase(createShare.fulfilled, (state, action) => {
        state.shareLoading = false;
        state.shares.unshift(action.payload);
        state.totalCount += 1;
        state.statistics.total += 1;
        state.statistics.pending += 1;
      })
      .addCase(createShare.rejected, (state, action) => {
        state.shareLoading = false;
        state.shareError = action.payload;
      })
      
      // Update share
      .addCase(updateShare.fulfilled, (state, action) => {
        const updatedShare = action.payload;
        const shareIndex = state.shares.findIndex(share => share.id === updatedShare.id);
        if (shareIndex !== -1) {
          state.shares[shareIndex] = updatedShare;
        }
        if (state.currentShare && state.currentShare.id === updatedShare.id) {
          state.currentShare = updatedShare;
        }
      })
      
      // Delete share
      .addCase(deleteShare.fulfilled, (state, action) => {
        const shareId = action.payload;
        state.shares = state.shares.filter(share => share.id !== shareId);
        state.totalCount = Math.max(0, state.totalCount - 1);
        state.statistics.total = Math.max(0, state.statistics.total - 1);
        if (state.currentShare && state.currentShare.id === shareId) {
          state.currentShare = null;
        }
      })
      
      // Verify share
      .addCase(verifyShare.fulfilled, (state, action) => {
        const verifiedShare = action.payload;
        const shareIndex = state.shares.findIndex(share => share.id === verifiedShare.id);
        if (shareIndex !== -1) {
          state.shares[shareIndex] = verifiedShare;
        }
        if (state.currentShare && state.currentShare.id === verifiedShare.id) {
          state.currentShare = verifiedShare;
        }
        // Update statistics
        if (verifiedShare.status === 'verified') {
          state.statistics.pending = Math.max(0, state.statistics.pending - 1);
          state.statistics.verified += 1;
        }
      })
      
      // Reject share
      .addCase(rejectShare.fulfilled, (state, action) => {
        const rejectedShare = action.payload;
        const shareIndex = state.shares.findIndex(share => share.id === rejectedShare.id);
        if (shareIndex !== -1) {
          state.shares[shareIndex] = rejectedShare;
        }
        if (state.currentShare && state.currentShare.id === rejectedShare.id) {
          state.currentShare = rejectedShare;
        }
        // Update statistics
        if (rejectedShare.status === 'rejected') {
          state.statistics.pending = Math.max(0, state.statistics.pending - 1);
          state.statistics.rejected += 1;
        }
      })
      
      // Fetch pending shares
      .addCase(fetchPendingShares.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPendingShares.fulfilled, (state, action) => {
        state.loading = false;
        state.shares = action.payload.shares;
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchPendingShares.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch share statistics
      .addCase(fetchShareStatistics.fulfilled, (state, action) => {
        state.statistics = action.payload;
      })
      
      // Track click
      .addCase(trackClick.pending, (state) => {
        state.clickTracking.loading = true;
        state.clickTracking.error = null;
      })
      .addCase(trackClick.fulfilled, (state, action) => {
        state.clickTracking.loading = false;
        const { shareId } = action.payload;
        
        // Increment click count for the share
        const shareIndex = state.shares.findIndex(share => share.id === shareId);
        if (shareIndex !== -1) {
          state.shares[shareIndex].clickCount = (state.shares[shareIndex].clickCount || 0) + 1;
        }
        if (state.currentShare && state.currentShare.id === shareId) {
          state.currentShare.clickCount = (state.currentShare.clickCount || 0) + 1;
        }
        
        // Update total clicks in statistics
        state.statistics.totalClicks += 1;
      })
      .addCase(trackClick.rejected, (state, action) => {
        state.clickTracking.loading = false;
        state.clickTracking.error = action.payload;
      })
      
      // Bulk verify shares
      .addCase(bulkVerifyShares.fulfilled, (state, action) => {
        const { verifiedShares, failedShares } = action.payload;
        
        // Update verified shares in the list
        verifiedShares.forEach(verifiedShare => {
          const shareIndex = state.shares.findIndex(share => share.id === verifiedShare.id);
          if (shareIndex !== -1) {
            state.shares[shareIndex] = verifiedShare;
          }
        });
        
        // Update statistics
        state.statistics.pending = Math.max(0, state.statistics.pending - verifiedShares.length);
        state.statistics.verified += verifiedShares.length;
      })
      
      // Fetch share analytics
      .addCase(fetchShareAnalytics.fulfilled, (state, action) => {
        const { shareId, analytics } = action.payload;
        const shareIndex = state.shares.findIndex(share => share.id === shareId);
        if (shareIndex !== -1) {
          state.shares[shareIndex].analytics = analytics;
        }
        if (state.currentShare && state.currentShare.id === shareId) {
          state.currentShare.analytics = analytics;
        }
      })
      
      // Generate share link
      .addCase(generateShareLink.pending, (state) => {
        state.shareLoading = true;
        state.shareError = null;
      })
      .addCase(generateShareLink.fulfilled, (state, action) => {
        state.shareLoading = false;
        // The generated share link is typically handled by the component
        // that called this action, so we don't need to store it in state
      })
      .addCase(generateShareLink.rejected, (state, action) => {
        state.shareLoading = false;
        state.shareError = action.payload;
      })
      
      // Fetch platforms
      .addCase(fetchPlatforms.fulfilled, (state, action) => {
        state.platforms = action.payload;
      });
  }
});

// Actions
export const {
  clearError,
  clearCurrentShare,
  setFilters,
  resetFilters,
  setCurrentPage,
  updateShareInList,
  removeShareFromList,
  addShareToList,
  clearShares,
  setLoading,
  setShareLoading,
  incrementShareClicks,
  updateShareAnalytics
} = sharesSlice.actions;

// Selectors
export const selectShares = (state) => state.shares.shares;
export const selectCurrentShare = (state) => state.shares.currentShare;
export const selectSharesLoading = (state) => state.shares.loading;
export const selectSharesError = (state) => state.shares.error;
export const selectShareLoading = (state) => state.shares.shareLoading;
export const selectShareError = (state) => state.shares.shareError;
export const selectTotalCount = (state) => state.shares.totalCount;
export const selectCurrentPage = (state) => state.shares.currentPage;
export const selectTotalPages = (state) => state.shares.totalPages;
export const selectFilters = (state) => state.shares.filters;
export const selectShareStatistics = (state) => state.shares.statistics;
export const selectPlatforms = (state) => state.shares.platforms;
export const selectClickTracking = (state) => state.shares.clickTracking;

// Complex selectors
export const selectFilteredShares = (state) => {
  const { shares, filters } = state.shares;
  let filteredShares = [...shares];
  
  // Apply status filter
  if (filters.status !== 'all') {
    filteredShares = filteredShares.filter(share => share.status === filters.status);
  }
  
  // Apply platform filter
  if (filters.platform !== 'all') {
    filteredShares = filteredShares.filter(share => share.platform === filters.platform);
  }
  
  // Apply search filter
  if (filters.search) {
    const searchTerm = filters.search.toLowerCase();
    filteredShares = filteredShares.filter(share => 
      share.link?.title?.toLowerCase().includes(searchTerm) ||
      share.link?.description?.toLowerCase().includes(searchTerm) ||
      share.platform?.toLowerCase().includes(searchTerm) ||
      share.shareUrl?.toLowerCase().includes(searchTerm)
    );
  }
  
  // Apply date filters
  if (filters.dateFrom) {
    const fromDate = new Date(filters.dateFrom);
    filteredShares = filteredShares.filter(share => new Date(share.createdAt) >= fromDate);
  }
  
  if (filters.dateTo) {
    const toDate = new Date(filters.dateTo);
    filteredShares = filteredShares.filter(share => new Date(share.createdAt) <= toDate);
  }
  
  return filteredShares;
};

export const selectShareById = (state, shareId) => {
  return state.shares.shares.find(share => share.id === shareId);
};

export const selectPendingSharesCount = (state) => {
  return state.shares.shares.filter(share => share.status === 'pending').length;
};

export const selectVerifiedSharesCount = (state) => {
  return state.shares.shares.filter(share => share.status === 'verified').length;
};

export const selectRejectedSharesCount = (state) => {
  return state.shares.shares.filter(share => share.status === 'rejected').length;
};

export const selectSharesByPlatform = (state, platform) => {
  return state.shares.shares.filter(share => share.platform === platform);
};

export const selectTopPerformingShares = (state, limit = 10) => {
  return [...state.shares.shares]
    .sort((a, b) => (b.clickCount || 0) - (a.clickCount || 0))
    .slice(0, limit);
};

export const selectRecentShares = (state, limit = 10) => {
  return [...state.shares.shares]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit);
};

export const selectHasNextPage = (state) => {
  return state.shares.currentPage < state.shares.totalPages;
};

export const selectHasPreviousPage = (state) => {
  return state.shares.currentPage > 1;
};

export const selectTotalRevenue = (state) => {
  return state.shares.statistics.totalRevenue || 0;
};

export const selectConversionRate = (state) => {
  const { totalClicks, totalRevenue } = state.shares.statistics;
  if (totalClicks === 0) return 0;
  return ((totalRevenue || 0) / totalClicks * 100).toFixed(2);
};

export default sharesSlice.reducer;